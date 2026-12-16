<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class OrderAdminController
{
  /**
   * Menampilkan seluruh pesanan dari semua customer untuk admin.
   */
  public function showAllOrders()
  {
    $orders = Order::with(['user', 'menus', 'payment'])->latest()->get();

    return response()->json([
      'success' => true,
      'message' => 'All orders retrieved successfully.',
      'data' => $orders
    ], 200);
  }

  /**
   * Mengupdate status pesanan.
   * Endpoint ini menangani semua perubahan status oleh admin,
   * termasuk menerima/menolak permintaan pembatalan.
   */
  public function updateStatus(Request $request, Order $order)
  {
    /**
     * Validasi: Pastikan status yang dikirim adalah salah satu
     * dari nilai yang diizinkan.
     */
    $validatedData = $request->validate([
      'status' => ['required', 'string', Rule::in([
        'Pending',
        'Processing',
        'Completed',
        'Cancelled'
      ])],
    ]);

    $newStatus = $validatedData['status'];
    $currentStatus = $order->status;
    $payment = $order->payment;
    if ($payment) {
      abort_unless($payment->status === 'paid', 422, 'Pesanan hanya dapat diproses setelah lunas.');
      $next = ['Pending' => 'Processing', 'Processing' => 'Completed'];
      abort_unless(($next[$currentStatus] ?? null) === $newStatus, 422, 'Perubahan status pesanan tidak tersedia.');
      $changed = Order::whereKey($order->id)->where('status', $currentStatus)->update(['status' => $newStatus]);
      abort_unless($changed, 409, 'Status pesanan telah berubah. Muat ulang halaman.');

      return response()->json(['success' => true, 'data' => $order->refresh()]);
    }

    /** Logika untuk Menangani Permintaan Pembatalan (Request Cancellation) */
    if ($currentStatus === 'Request Cancellation') {
      if (!in_array($newStatus, ['Cancelled', 'Pending'])) {
        return response()->json([
          'success' => false,
          'message' => "Invalid action. To handle a cancellation request, please set status to 'Cancelled' (to accept) or 'Pending' (to decline)."
        ], 422);
      }
    }

    /** Update status pesanan di database. */
    $order->update(['status' => $newStatus]);

    return response()->json([
      'success' => true,
      'message' => 'Order status updated successfully.',
      'data' => $order
    ], 200);
  }
}

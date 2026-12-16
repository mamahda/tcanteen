<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\Payments\Checkout;
use App\Services\Payments\PaymentStatus;
use App\Services\Payments\XenditGateway;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class OrderUserController
{
	/**
	 * FITUR GET
	 */
	public function showOrder()
	{
		/** Dapatkan user yang sedang terotentikasi. */
		$user = Auth::user();

		/**
		 * Ambil semua order milik user tersebut.
		 * with('menus') agar detail menu di setiap pesanan
		 * juga ikut diambil dalam satu query yang efisien.
		 * latest() untuk mengurutkan dari yang paling baru.
		 */
		$orders = $user->orders()->with(['menus', 'payment'])->latest()->get();

		return response()->json([
			'success' => true,
			'message' => 'User order history retrieved successfully',
			'data' => $orders
		], 200);
	}

	/**
	 * FITUR CREATE
	 * Membuat pesanan baru berdasarkan isi keranjang user yang sedang login.
	 */
	public function createOrder(Request $request, Checkout $checkout)
	{
		$order = $checkout->create($request->user());

		return response()->json(['success' => true, 'data' => $order], 201);
	}

	/**
	 * FITUR UPDATE
	 * Memungkinkan user untuk meminta pembatalan order.
	 */
	public function requestCancellation(Order $order, XenditGateway $gateway, PaymentStatus $payments)
	{
		/** Pengecekan Keamanan (Authorization) */
		if (Auth::id() !== $order->user_id) {
			return response()->json(['success' => false, 'message' => 'You do not own this order.'], 403);
		}

		if ($payment = $order->payment) {
			if ($payment->status === 'pending') {
				$payment = $payments->apply($payment, $gateway->cancelSession($payment));
			}
			abort_unless(in_array($payment->status, ['expired', 'cancelled'], true), 422,
				'Pesanan belum dapat dibatalkan. Periksa status pembayaran.');
			return response()->json(['success' => true, 'data' => $order->refresh()]);
		}

		/** Cek status */
		if ($order->status !== 'Pending') {
			return response()->json([
				'success' => false,
				'message' => 'Order cannot be cancelled because it is already being processed.'
			], 422);
		}

		/** Update status */
		$order->update(['status' => 'Request Cancellation']);

		/** Kembalikan response sukses */
		return response()->json([
			'success' => true,
			'message' => 'Cancellation request sent successfully. Please wait for seller approval.',
			'data' => $order
		], 200);
	}
}

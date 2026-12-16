<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Payment;
use App\Services\Payments\PaymentStatus;
use App\Services\Payments\XenditGateway;
use Illuminate\Http\Request;

class PaymentController
{
    public function webhook(Request $request, PaymentStatus $payments)
    {
        $token = config('services.xendit.webhook_token');
        abort_unless(filled($token) && hash_equals($token, (string) $request->header('x-callback-token')), 403);

        $status = match ($request->input('event')) {
            'payment_session.completed' => 'COMPLETED',
            'payment_session.expired' => 'EXPIRED',
            default => null,
        };
        if ($status) {
            $request->validate([
                'data.payment_session_id' => 'required|string', 'data.updated' => 'required|date',
            ]);
            $session = $request->input('data');
            abort_unless(($session['status'] ?? null) === $status, 422);
            $payment = Payment::where('session_id', $session['payment_session_id'])->firstOrFail();
            $payments->apply($payment, $session);
        }

        return response()->noContent();
    }

    public function refresh(Request $request, Order $order, XenditGateway $gateway, PaymentStatus $payments)
    {
        abort_unless($request->user()->role === 'admin' || $request->user()->id === $order->user_id, 403);
        $payment = $order->payment()->firstOrFail();
        if ($payment->status === 'pending') {
            $payment = $payments->apply($payment, $gateway->getSession($payment));
        }

        return response()->json(['data' => $payment]);
    }

    public function simulate(Request $request, Order $order, XenditGateway $gateway, PaymentStatus $payments)
    {
        abort_unless($request->user()->role === 'admin' || $request->user()->id === $order->user_id, 403);
        abort_unless(str_starts_with((string) config('services.xendit.secret_key'), 'xnd_development_'), 403,
            'Simulasi hanya tersedia dengan development key Xendit.');

        $payment = $order->payment()->firstOrFail();
        if ($payment->status === 'pending') {
            $payment = $payments->apply($payment, $gateway->getSession($payment));
            if ($payment->status === 'pending') {
                $gateway->simulatePayment($payment);
                $payment = $payments->apply($payment, $gateway->getSession($payment));
            }
        }

        return response()->json([
            'data' => $payment,
            'message' => $payment->status === 'pending'
                ? 'Simulasi sedang diproses Xendit. Status pembayaran akan diperbarui otomatis.'
                : 'Status pembayaran sudah diperbarui.',
        ]);
    }

    public function invoice(Request $request, Order $order)
    {
        abort_unless($request->user()->role === 'admin' || $request->user()->id === $order->user_id, 403);
        $payment = $order->payment()->where('status', 'paid')->firstOrFail();

        return response()->view('sales.invoice', compact('payment'))->header('Cache-Control', 'private, no-store');
    }
}

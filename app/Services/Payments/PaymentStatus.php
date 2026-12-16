<?php

namespace App\Services\Payments;

use App\Models\Menu;
use App\Models\Payment;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

class PaymentStatus
{
    public function apply(Payment $payment, array $session): Payment
    {
        abort_unless(($session['payment_session_id'] ?? null) === $payment->session_id
            && ($session['reference_id'] ?? null) === $payment->reference
            && ($session['session_type'] ?? null) === 'PAY'
            && ($session['currency'] ?? null) === 'IDR'
            && is_numeric($session['amount'] ?? null)
            && (float) $session['amount'] === (float) $payment->amount,
            422, 'Referensi atau nilai pembayaran tidak cocok.');

        return DB::transaction(function () use ($payment, $session) {
            $payment = Payment::lockForUpdate()->findOrFail($payment->id);
            if ($payment->status !== 'pending') {
                return $payment;
            }
            switch ($session['status'] ?? null) {
                case 'COMPLETED':
                    $payment->update([
                        'status' => 'paid',
                        'paid_at' => CarbonImmutable::parse($session['updated'])->utc(),
                    ]);
                    break;
                case 'EXPIRED':
                case 'CANCELED':
                    foreach ($payment->items as $item) {
                        Menu::whereKey($item['menu_id'])->increment('stock', $item['quantity']);
                    }
                    $payment->update(['status' => $session['status'] === 'CANCELED' ? 'cancelled' : 'expired']);
                    $payment->order()->update(['status' => 'Cancelled']);
                    break;
            }

            return $payment;
        }, 3);
    }
}

<?php

use App\Models\Payment;
use App\Services\Payments\PaymentStatus;
use App\Services\Payments\XenditGateway;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('payments:reconcile', function (XenditGateway $gateway, PaymentStatus $payments) {
    $errors = 0;
    foreach (Payment::where('status', 'pending')->where('expires_at', '<=', now())->lazyById(100) as $payment) {
        try {
            $payments->apply($payment, $gateway->getSession($payment));
        } catch (Throwable $error) {
            report($error);
            $errors++;
        }
    }

    return $errors ? 1 : 0;
})->purpose('Periksa sesi pembayaran yang melewati batas waktu di Xendit');

Schedule::command('payments:reconcile')->everyFiveMinutes()->withoutOverlapping();

Artisan::command('payments:simulate {order : Nomor pesanan yang akan dibayar di sandbox}', function (XenditGateway $gateway, PaymentStatus $payments) {
    $payment = Payment::where('order_id', $this->argument('order'))->first();
    if (!$payment) {
        $this->error('Pembayaran untuk pesanan tersebut tidak ditemukan.');
        return 1;
    }
    if ($payment->status !== 'pending') {
        $this->info('Status pembayaran saat ini: '.$payment->status);
        return 0;
    }

    try {
        $gateway->simulatePayment($payment);
        $payment = $payments->apply($payment, $gateway->getSession($payment));
        $this->info($payment->status === 'paid'
            ? 'Simulasi berhasil. Pembayaran lunas, invoice dan omzet sudah tercatat.'
            : 'Simulasi sedang diproses Xendit. Klik Cek pembayaran pada riwayat pesanan beberapa detik lagi.');
        return 0;
    } catch (Throwable $error) {
        $this->error($error->getMessage());
        return 1;
    }
})->purpose('Simulasikan pembayaran pesanan menggunakan development key Xendit');

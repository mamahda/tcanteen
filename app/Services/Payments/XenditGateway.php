<?php

namespace App\Services\Payments;

use App\Models\Payment;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class XenditGateway
{
    private function client(): PendingRequest
    {
        $key = config('services.xendit.secret_key');
        abort_unless(filled($key), 503, 'Pembayaran belum dikonfigurasi.');

        return Http::baseUrl('https://api.xendit.co')->withBasicAuth($key, '')
            ->withOptions(['verify' => config('services.xendit.ca_bundle') ?: true])
            ->acceptJson()->connectTimeout(3)->timeout(10);
    }

    public function createSession(string $reference, int $amount, int $orderId): array
    {
        $returnUrl = rtrim(config('app.url'), '/').'/order';
        $payload = [
            'reference_id' => $reference,
            'session_type' => 'PAY',
            'mode' => 'PAYMENT_LINK',
            'capture_method' => 'AUTOMATIC',
            'allow_save_payment_method' => 'DISABLED',
            'country' => 'ID',
            'currency' => 'IDR',
            'locale' => 'id',
            'amount' => $amount,
            'description' => "Pesanan TCanteen #{$orderId}",
        ];
        // Xendit requires HTTPS for return URLs. Local checkout can resume from order history.
        if (str_starts_with($returnUrl, 'https://')) {
            $payload['success_return_url'] = $returnUrl;
            $payload['cancel_return_url'] = $returnUrl;
        }

        try {
            $session = $this->readResponse($this->client()->post('/sessions', $payload));
        } catch (ConnectionException) {
            abort(503, 'Xendit belum dapat dihubungi. Silakan coba lagi.');
        }
        abort_unless(($session['reference_id'] ?? null) === $reference
            && filled($session['payment_session_id'] ?? null)
            && str_starts_with($session['payment_link_url'] ?? '', 'https://')
            && filled($session['expires_at'] ?? null), 502, 'Respons sesi pembayaran tidak lengkap.');

        return $session;
    }

    public function getSession(Payment $payment): array
    {
        try {
            return $this->readResponse($this->client()->get('/sessions/'.rawurlencode($payment->session_id)));
        } catch (ConnectionException) {
            abort(503, 'Status Xendit belum tersedia. Coba lagi sebentar.');
        }
    }

    public function simulatePayment(Payment $payment): void
    {
        abort_unless(str_starts_with((string) config('services.xendit.secret_key'), 'xnd_development_'),
            403, 'Simulasi memerlukan development key Xendit.');

        $session = $this->getSession($payment);
        abort_unless(($session['status'] ?? null) === 'ACTIVE', 422, 'Sesi sudah berakhir atau selesai.');
        $requestId = $session['latest_payment_request_id'] ?? $session['payment_request_id'] ?? null;
        abort_unless(filled($requestId), 422,
            'Buka halaman bayar Xendit dan pilih Virtual Account atau QRIS hingga nomor VA atau QR muncul, lalu coba simulasi kembali.');

        try {
            $this->readResponse($this->client()->withHeaders(['api-version' => '2024-11-11'])
                ->post('/v3/payment_requests/'.rawurlencode($requestId).'/simulate', ['amount' => $payment->amount]));
        } catch (ConnectionException) {
            abort(503, 'Respons simulasi belum diterima. Periksa pembayaran sebelum mencoba kembali.');
        }
    }

    public function cancelSession(Payment $payment): array
    {
        try {
            $response = $this->client()->post('/sessions/'.rawurlencode($payment->session_id).'/cancel');
            // Payment or expiry may have won the race with the cancel request.
            if ($response->clientError()) {
                return $this->getSession($payment);
            }
            return $this->readResponse($response);
        } catch (ConnectionException) {
            abort(503, 'Pembatalan belum terkonfirmasi. Periksa status pembayaran.');
        }
    }

    private function readResponse(Response $response): array
    {
        if (!$response->successful() || !is_array($response->json())) {
            Log::warning('Xendit session request failed', [
                'http_status' => $response->status(), 'error_code' => $response->json('error_code'),
            ]);
            abort(502, 'Xendit belum dapat memproses permintaan. Silakan coba lagi.');
        }

        return $response->json();
    }
}

<?php

namespace Tests\Feature;

use App\Models\Menu;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia;

class CanteenSalesTest extends TestCase
{
    use RefreshDatabase;

    private User $customer;
    private Menu $menu;

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'services.xendit.secret_key' => 'test-secret',
            'services.xendit.webhook_token' => 'test-callback',
            'app.key' => 'base64:'.base64_encode(random_bytes(32)),
        ]);
        Http::preventStrayRequests();
        $this->customer = User::factory()->create(['role' => 'customer']);
        $this->menu = Menu::factory()->create(['name' => 'Soto ayam', 'price' => 14000, 'stock' => 8]);
        $this->actingAs($this->customer);
        $this->patchJson('/api/carts', ['menu_id' => $this->menu->id, 'quantity' => 2])->assertOk();
    }

    private function checkout(): Payment
    {
        Http::fake(['https://api.xendit.co/sessions' => function (Request $request) {
            $this->assertSame(28000, $request['amount']);
            $this->assertSame('IDR', $request['currency']);
            $this->assertSame('PAY', $request['session_type']);
            return Http::response([
                'reference_id' => $request['reference_id'], 'payment_session_id' => 'ps-test',
                'payment_link_url' => 'https://checkout-staging.xendit.co/test', 'expires_at' => now()->addMinutes(30)->toIso8601String(),
            ], 201);
        }]);
        $this->postJson('/api/orders', ['amount' => 1])->assertCreated()
            ->assertJsonPath('data.payment.amount', 28000)->assertJsonPath('data.payment.status', 'pending');
        $this->postJson('/api/orders')->assertStatus(400);
        $this->assertSame(6, $this->menu->refresh()->stock);
        return Payment::sole();
    }

    private function sessionPayload(Payment $payment, string $status): array
    {
        return [
            'session_type' => 'PAY', 'payment_session_id' => $payment->session_id,
            'reference_id' => $payment->reference, 'amount' => 28000, 'currency' => 'IDR',
            'updated' => '2026-12-15T17:05:00Z', 'status' => $status,
        ];
    }

    private function notify(array $session, string $token = 'test-callback')
    {
        return $this->postJson('/api/payments/xendit/webhook', [
            'event' => 'payment_session.'.strtolower($session['status']), 'data' => $session,
        ], ['x-callback-token' => $token]);
    }

    public function test_verified_payment_produces_one_historical_invoice_and_one_wib_sale(): void
    {
        $payment = $this->checkout();
        $session = $this->sessionPayload($payment, 'COMPLETED');
        $this->get("/orders/{$payment->order_id}/invoice")->assertNotFound();
        $this->notify($session, 'wrong')->assertForbidden();
        $this->notify(array_replace($session, ['amount' => 2]))->assertUnprocessable();
        $this->assertSame('pending', $payment->refresh()->status);

        $this->notify($session)->assertNoContent();
        $this->notify($session)->assertNoContent();
        $this->notify($this->sessionPayload($payment, 'EXPIRED'))->assertNoContent();
        $this->assertSame(6, $this->menu->refresh()->stock);
        $this->menu->delete();
        $this->get("/orders/{$payment->order_id}/invoice")->assertOk()->assertSee('Soto ayam')->assertSee('28.000');
        $this->actingAs(User::factory()->create(['role' => 'customer']));
        $this->get("/orders/{$payment->order_id}/invoice")->assertForbidden();
        $this->postJson("/api/orders/{$payment->order_id}/payment/refresh")->assertForbidden();
        $this->getJson('/dashboard/sales')->assertForbidden();

        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $this->get('/dashboard/sales?from=2026-12-16&to=2026-12-16')
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Sales', false)
                ->where('summary.revenue', 28000)->where('summary.transactions', 1)
                ->where('summary.units', 2)->where('summary.average', 28000)
                ->where('summary.products.0.name', 'Soto ayam')->where('sales.total', 1));
        $this->get('/dashboard/sales/report?from=2026-12-16&to=2026-12-16')
            ->assertOk()->assertSee($payment->refresh()->invoiceNumber())->assertSee('28.000');
        $this->get('/dashboard/sales/report?from=2026-12-15&to=2026-12-15')
            ->assertOk()->assertSee('Belum ada pembayaran');
    }

    public function test_expiry_releases_inventory_once_and_prevents_fulfillment(): void
    {
        $payment = $this->checkout();
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $this->patchJson("/api/admin/orders/{$payment->order_id}", ['status' => 'Processing'])->assertUnprocessable();
        $this->notify($this->sessionPayload($payment, 'EXPIRED'))->assertNoContent();
        $this->notify($this->sessionPayload($payment, 'EXPIRED'))->assertNoContent();
        $this->assertSame(8, $this->menu->refresh()->stock);
        $this->assertSame('Cancelled', $payment->order->status);
        $this->assertNull($payment->refresh()->paid_at);
    }

    public function test_customer_can_cancel_an_unpaid_session_without_releasing_stock_twice(): void
    {
        $payment = $this->checkout();
        Http::fake(['https://api.xendit.co/sessions/ps-test/cancel' => Http::response($this->sessionPayload($payment, 'CANCELED'))]);
        $this->patchJson("/api/orders/{$payment->order_id}")->assertOk()->assertJsonPath('data.status', 'Cancelled');
        $this->patchJson("/api/orders/{$payment->order_id}")->assertOk();
        $this->assertSame(8, $this->menu->refresh()->stock);
        $this->assertSame('cancelled', $payment->refresh()->status);
    }

    public function test_scheduler_recovers_expiry_without_a_callback(): void
    {
        $payment = $this->checkout();
        $payment->update(['expires_at' => now()->subMinute()]);
        Http::fake(['https://api.xendit.co/sessions/ps-test' => Http::response($this->sessionPayload($payment, 'EXPIRED'))]);
        $this->artisan('payments:reconcile')->assertSuccessful();
        $this->assertSame('expired', $payment->refresh()->status);
        $this->assertSame(8, $this->menu->refresh()->stock);
    }

    public function test_provider_failure_keeps_the_cart_and_inventory(): void
    {
        Http::fake(['https://api.xendit.co/sessions' => Http::response([], 503)]);
        $this->postJson('/api/orders')->assertStatus(502);
        $this->assertSame(8, $this->menu->refresh()->stock);
        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseHas('menu_cart', ['quantity' => 2]);
    }

    public function test_refresh_recovers_payment_when_webhook_is_delayed(): void
    {
        $payment = $this->checkout();
        Http::fake(['https://api.xendit.co/sessions/ps-test' => Http::response($this->sessionPayload($payment, 'COMPLETED'))]);
        $this->postJson("/api/orders/{$payment->order_id}/payment/refresh")->assertOk()->assertJsonPath('data.status', 'paid');
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $this->patchJson("/api/admin/orders/{$payment->order_id}", ['status' => 'Processing'])->assertOk();
        $this->patchJson("/api/admin/orders/{$payment->order_id}", ['status' => 'Completed'])->assertOk();
        $this->assertSame('paid', Payment::sole()->status);
    }
}

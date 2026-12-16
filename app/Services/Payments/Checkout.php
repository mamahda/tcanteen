<?php

namespace App\Services\Payments;

use App\Models\Order;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class Checkout
{
    public function __construct(private XenditGateway $gateway) {}

    public function create(User $user): Order
    {
        return DB::transaction(function () use ($user) {
            $cart = $user->cart()->lockForUpdate()->first();
            $menus = $cart?->menus()->orderBy('menus.id')->lockForUpdate()->get();
            abort_if(!$menus || $menus->isEmpty(), 400, 'Keranjang kosong. Periksa riwayat pesanan jika sudah checkout.');

            $items = [];
            $total = 0;
            foreach ($menus as $menu) {
                $quantity = (int) $menu->pivot->quantity;
                abort_if($menu->stock < $quantity, 422, "Stok {$menu->name} tidak mencukupi.");
                abort_if($menu->price != $menu->pivot->unit_price, 422, "Harga {$menu->name} berubah. Perbarui item di keranjang.");
                $subtotal = $menu->price * $quantity;
                $items[] = [
                    'menu_id' => $menu->id, 'name' => $menu->name, 'quantity' => $quantity,
                    'unit_price' => (int) $menu->price, 'subtotal_price' => $subtotal,
                ];
                $total += $subtotal;
            }
            abort_if($total <= 0, 422, 'Total pembayaran harus lebih dari nol.');

            $order = $user->orders()->create(['status' => 'Pending', 'total_price' => $total]);
            foreach ($items as $item) {
                $order->menus()->attach($item['menu_id'], [
                    'unit_price' => $item['unit_price'], 'quantity' => $item['quantity'],
                    'subtotal_price' => $item['subtotal_price'],
                ]);
                $menus->find($item['menu_id'])->decrement('stock', $item['quantity']);
            }

            // Keep the cart and stock intact if the provider rejects checkout.
            // The browser receives the hosted link only after this transaction commits.
            $reference = (string) Str::uuid();
            $session = $this->gateway->createSession($reference, $total, $order->id);
            $order->payment()->create([
                'reference' => $reference, 'session_id' => $session['payment_session_id'],
                'checkout_url' => $session['payment_link_url'], 'status' => 'pending',
                'customer_name' => $user->name, 'items' => $items, 'amount' => $total,
                'expires_at' => CarbonImmutable::parse($session['expires_at'])->utc(),
            ]);
            $cart->menus()->detach();
            $cart->update(['total_price' => 0]);

            return $order->load(['menus', 'payment']);
        });
    }
}

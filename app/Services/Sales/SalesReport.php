<?php

namespace App\Services\Sales;

use App\Models\Payment;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;

class SalesReport
{
    public const TIMEZONE = 'Asia/Jakarta';

    public function __construct(public CarbonImmutable $from, public CarbonImmutable $to) {}

    public function transactions(): Builder
    {
        return Payment::where('status', 'paid')
            ->where('paid_at', '>=', $this->from->utc())
            ->where('paid_at', '<', $this->to->addDay()->utc())
            ->orderByDesc('paid_at')->orderByDesc('id');
    }

    public function summary(): array
    {
        $days = [];
        for ($day = $this->from; $day <= $this->to; $day = $day->addDay()) {
            $days[$day->toDateString()] = 0;
        }

        $products = [];
        $count = 0;
        $units = 0;
        foreach ($this->transactions()->select('amount', 'paid_at', 'items')->cursor() as $payment) {
            $days[$payment->paid_at->setTimezone(self::TIMEZONE)->toDateString()] += $payment->amount;
            $count++;
            foreach ($payment->items as $item) {
                $id = $item['menu_id'];
                $products[$id] ??= ['id' => $id, 'name' => $item['name'], 'quantity' => 0, 'revenue' => 0];
                $products[$id]['quantity'] += $item['quantity'];
                $products[$id]['revenue'] += $item['subtotal_price'];
                $units += $item['quantity'];
            }
        }

        $revenue = array_sum($days);
        return [
            'revenue' => $revenue, 'transactions' => $count, 'units' => $units,
            'average' => $count ? round($revenue / $count) : 0,
            'days' => $days,
            'products' => collect($products)->sortByDesc('quantity')->take(5)->values(),
        ];
    }

    public static function row(Payment $payment): array
    {
        return [
            'orderId' => $payment->order_id, 'invoice' => $payment->invoiceNumber(),
            'customer' => $payment->customer_name, 'amount' => $payment->amount,
            'paidAt' => $payment->paid_at->setTimezone(self::TIMEZONE)->format('d/m/Y H:i'),
        ];
    }
}

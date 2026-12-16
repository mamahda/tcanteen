<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    protected $fillable = [
        'reference', 'session_id', 'amount', 'status', 'checkout_url',
        'customer_name', 'items', 'expires_at', 'paid_at',
    ];

    protected $hidden = ['reference', 'session_id', 'items'];

    protected function casts(): array
    {
        return ['items' => 'array', 'amount' => 'integer', 'paid_at' => 'immutable_datetime', 'expires_at' => 'immutable_datetime'];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function invoiceNumber(): string
    {
        return sprintf('INV-%s-%06d', $this->paid_at->setTimezone('Asia/Jakarta')->format('Ymd'), $this->order_id);
    }
}

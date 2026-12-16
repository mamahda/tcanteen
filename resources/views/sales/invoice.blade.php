@extends('sales.layout')
@section('title', $payment->invoiceNumber())
@php($isAdmin = auth()->user()?->role === 'admin')
@section('back_href', $isAdmin ? '/dashboard/sales' : '/order')
@section('back_label', $isAdmin ? 'Kembali ke Penjualan' : 'Kembali ke Pesanan saya')
@section('content')
    <h1>Invoice penjualan</h1>
    <p><strong>{{ $payment->invoiceNumber() }}</strong> · Lunas</p>
    <p>Pelanggan · {{ $payment->customer_name }}</p>
    <p>Pembayaran · {{ $payment->paid_at->setTimezone('Asia/Jakarta')->format('d/m/Y H:i') }} WIB · Xendit</p>
    <p>Pesanan #{{ $payment->order_id }}</p>
    <table>
        <thead><tr><th>Menu</th><th>Jumlah</th><th class="money">Harga satuan</th><th class="money">Subtotal</th></tr></thead>
        <tbody>
        @foreach ($payment->items as $item)
            <tr><td>{{ $item['name'] }}</td><td>{{ $item['quantity'] }}</td><td class="money">Rp {{ number_format($item['unit_price'], 0, ',', '.') }}</td><td class="money">Rp {{ number_format($item['subtotal_price'], 0, ',', '.') }}</td></tr>
        @endforeach
        </tbody>
    </table>
    <p class="total">Total dibayar · Rp {{ number_format($payment->amount, 0, ',', '.') }}</p>
@endsection

@extends('sales.layout')
@section('title', 'Laporan penjualan')
@section('back_href', '/dashboard/sales')
@section('back_label', 'Kembali ke Penjualan')
@section('content')
    <h1>Laporan penjualan</h1>
    <p>{{ $report->from->format('d/m/Y') }} – {{ $report->to->format('d/m/Y') }} · Waktu pembayaran (WIB)</p>
    @php($total = 0)
    @php($count = 0)
    <table>
        <thead><tr><th>Invoice</th><th>Waktu lunas</th><th>Pelanggan</th><th class="money">Jumlah</th></tr></thead>
        <tbody>
        @forelse ($transactions as $payment)
            @php($total += $payment->amount)
            @php($count++)
            <tr><td>{{ $payment->invoiceNumber() }}</td><td>{{ $payment->paid_at->setTimezone('Asia/Jakarta')->format('d/m/Y H:i') }}</td><td>{{ $payment->customer_name }}</td><td class="money">Rp {{ number_format($payment->amount, 0, ',', '.') }}</td></tr>
        @empty
            <tr><td colspan="4">Belum ada pembayaran lunas pada periode ini.</td></tr>
        @endforelse
        </tbody>
    </table>
    <p class="total">{{ $count }} transaksi · Rp {{ number_format($total, 0, ',', '.') }}</p>
@endsection

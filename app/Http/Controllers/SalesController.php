<?php

namespace App\Http\Controllers;

use App\Services\Sales\SalesReport;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class SalesController
{
    public function index(Request $request)
    {
        $report = $this->period($request);
        return Inertia::render('Sales', [
            'period' => ['from' => $report->from->toDateString(), 'to' => $report->to->toDateString()],
            'summary' => $report->summary(),
            'sales' => $report->transactions()->paginate(15)->withQueryString()->through(SalesReport::row(...)),
        ]);
    }

    public function report(Request $request)
    {
        $report = $this->period($request);
        return response()->view('sales.report', [
            'report' => $report, 'transactions' => $report->transactions()->cursor(),
        ])->header('Cache-Control', 'private, no-store');
    }

    private function period(Request $request): SalesReport
    {
        $dates = $request->validate([
            'from' => ['sometimes', 'required', 'date_format:Y-m-d'],
            'to' => ['sometimes', 'required', 'date_format:Y-m-d'],
        ]);
        $today = CarbonImmutable::today(SalesReport::TIMEZONE);
        $to = isset($dates['to']) ? CarbonImmutable::parse($dates['to'], SalesReport::TIMEZONE) : $today;
        $from = isset($dates['from']) ? CarbonImmutable::parse($dates['from'], SalesReport::TIMEZONE) : $to->subDays(6);
        if ($from > $to || $from->diffInDays($to) > 365) {
            throw ValidationException::withMessages(['from' => 'Pilih periode berurutan hingga 366 hari.']);
        }
        return new SalesReport($from, $to);
    }
}

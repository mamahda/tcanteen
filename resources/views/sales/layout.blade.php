<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title') · TCanteen</title>
    <style>
        * { box-sizing: border-box } body { margin: 0; background: #eef1f5; color: #17283d; font: 15px/1.55 system-ui, sans-serif }
        main { max-width: 840px; margin: 32px auto; background: white; padding: clamp(18px, 5vw, 54px) }
        header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; border-bottom: 2px solid #263f77; padding-bottom: 18px }
        header strong { color: #30468b; font-size: 22px } h1 { margin: 32px 0 4px; font-size: 28px }
        p { margin: 4px 0 } table { width: 100%; border-collapse: collapse; margin-top: 28px }
        td, th { padding: 11px 5px; text-align: left; border-bottom: 1px solid #dbe2eb; overflow-wrap: anywhere }
        th { color: #455571; font-size: 13px } .money { text-align: right; font-variant-numeric: tabular-nums }
        .total { text-align: right; font-size: 20px; margin: 20px 0; font-weight: bold }
        .back { display: inline-flex; align-items: center; min-height: 44px; margin-bottom: 8px; color: #30468b; font-weight: 600; text-decoration: none }
        .back:hover { text-decoration: underline }
        button { background: #28477e; color: white; border: 0; border-radius: 6px; padding: 10px 16px; cursor: pointer }
        @media print { @page { margin: 16mm } body { background: white } main { margin: 0; padding: 0; max-width: none } button, .back { display: none } tr { break-inside: avoid } }
    </style>
</head>
<body><main>
    <a class="back" href="@yield('back_href', '/')">← @yield('back_label', 'Kembali')</a>
    <header><strong>TCanteen</strong><button onclick="window.print()">Cetak / Simpan PDF</button></header>
    @yield('content')
</main></body>
</html>

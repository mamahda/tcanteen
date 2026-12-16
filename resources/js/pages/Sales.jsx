import React, { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { Alert, Box, Button, Paper, Stack, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, Typography } from "@mui/material";
import { ReceiptLongOutlined, Inventory2Outlined, PaymentsOutlined, AssessmentOutlined, PrintOutlined } from "@mui/icons-material";
import MainLayout from "../layout/MainLayoutAdmin";
import SalesTrend from "../components/sales/SalesTrend";

const currency = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const money = (amount) => currency.format(amount);
const panel = { p: { xs: 2, md: 3 }, borderRadius: 3, border: "1px solid #dce3ea" };

export default function Sales({ period, summary, sales }) {
  const [dates, setDates] = useState(period);
  const { errors } = usePage().props;
  const cards = [
    ["Omzet", money(summary.revenue), PaymentsOutlined],
    ["Transaksi lunas", summary.transactions, ReceiptLongOutlined],
    ["Porsi terjual", summary.units, Inventory2Outlined],
    ["Rata-rata transaksi", money(summary.average), AssessmentOutlined],
  ];
  function filter(event) {
    event.preventDefault();
    router.get("/dashboard/sales", dates, { preserveState: true });
  }
  return (
    <MainLayout>
      <Head title="Penjualan" />
      <Stack spacing={3} sx={{ color: "#1d3047", maxWidth: 1440, mx: "auto", mt: { xs: 6, md: 0 } }}>
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} gap={2}>
          <Typography component="h1" variant="h4" fontWeight={750}>Penjualan kantin</Typography>
          <Button startIcon={<PrintOutlined />} variant="outlined" target="_blank" rel="noopener"
            href={"/dashboard/sales/report?" + new URLSearchParams(period)}>Cetak laporan</Button>
        </Stack>
        <Stack component="form" onSubmit={filter} direction={{ xs: "column", sm: "row" }} gap={1.5}>
          {[["from", "Tanggal awal"], ["to", "Tanggal akhir"]].map(([key, label]) => (
            <TextField key={key} label={label} type="date" size="small" required value={dates[key]}
              slotProps={{ inputLabel: { shrink: true }, htmlInput: key === "to" ? { min: dates.from } : { max: dates.to } }}
              onChange={(e) => setDates({ ...dates, [key]: e.target.value })} />
          ))}
          <Button variant="contained" type="submit">Terapkan periode</Button>
        </Stack>
        {(errors?.from || errors?.to) && <Alert severity="error">{errors.from || errors.to}</Alert>}
        <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, 1fr)" } }}>
          {cards.map(([label, value, Icon], i) => (
            <Paper elevation={0} key={label} sx={{ ...panel, ...(i === 0 && { bgcolor: "#253f70", color: "white" }) }}>
              <Icon sx={{ fontSize: 22, opacity: 0.8 }} />
              <Typography variant="body2" mt={1}>{label}</Typography>
              <Typography fontWeight={750} sx={{ fontSize: "clamp(16px, 2.2vw, 30px)", overflowWrap: "anywhere" }}>{value}</Typography>
            </Paper>
          ))}
        </Box>
        <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 3fr) minmax(0, 2fr)" } }}>
          <Paper elevation={0} sx={{ ...panel, minWidth: 0 }}><SalesTrend days={summary.days} money={money} /></Paper>
          <Paper elevation={0} sx={panel}>
            <Typography variant="h6" fontWeight={700} mb={1}>Menu terlaris</Typography>
            {summary.products.map((item) => (
              <Stack key={item.id} direction="row" justifyContent="space-between" gap={2} py={0.75}>
                <Typography>{item.name}</Typography><Typography whiteSpace="nowrap">{item.quantity} porsi</Typography>
              </Stack>
            ))}
            {!summary.products.length && <Typography color="text.secondary">Belum ada menu terjual pada periode ini.</Typography>}
          </Paper>
        </Box>
        <Paper elevation={0} sx={{ ...panel, minWidth: 0 }}>
          <Typography variant="h6" fontWeight={700} mb={1}>Transaksi penjualan</Typography>
          <TableContainer><Table size="small">
            <TableHead><TableRow>{["Invoice", "Pelanggan", "Lunas (WIB)", "Total dibayar"].map((label, i) =>
              <TableCell key={label} align={i === 3 ? "right" : "left"}>{label}</TableCell>)}</TableRow></TableHead>
            <TableBody>{sales.data.map((sale) => (
              <TableRow key={sale.orderId}>
                <TableCell><a href={`/orders/${sale.orderId}/invoice`} target="_blank" rel="noopener">{sale.invoice}</a></TableCell>
                <TableCell>{sale.customer}</TableCell><TableCell>{sale.paidAt}</TableCell><TableCell align="right">{money(sale.amount)}</TableCell>
              </TableRow>
            ))}</TableBody>
          </Table></TableContainer>
          {!sales.total && <Typography py={3} color="text.secondary">Belum ada transaksi lunas pada periode ini.</Typography>}
          {sales.last_page > 1 && <Stack direction="row" gap={2} alignItems="center" mt={2}>
            {sales.prev_page_url && <Link href={sales.prev_page_url}>Sebelumnya</Link>}
            <span>{sales.current_page} / {sales.last_page}</span>
            {sales.next_page_url && <Link href={sales.next_page_url}>Berikutnya</Link>}
          </Stack>}
        </Paper>
      </Stack>
    </MainLayout>
  );
}

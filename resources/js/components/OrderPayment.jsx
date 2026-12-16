import React, { useState } from "react";
import { Alert, Button, Chip, Stack } from "@mui/material";
import api from "../services/api";
import { usePage } from "@inertiajs/react";

export default function OrderPayment({ order, customer = false, onRefresh }) {
  const { paymentSandbox } = usePage().props;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const payment = order.payment;
  if (!payment) return null;

  const pending = payment.status === "pending";
  const paid = payment.status === "paid";
  const expiredLocally = Date.now() >= Date.parse(payment.expires_at);
  const expires = new Date(payment.expires_at).toLocaleTimeString("id-ID", {
    timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit",
  });

  async function refresh(action = "refresh") {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const { data } = await api.post(`/orders/${order.id}/payment/${action}`);
      onRefresh(data.data);
      setMessage(data.message || "");
    } catch (err) {
      setError(err.response?.data?.message || "Status pembayaran belum dapat diperiksa.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Stack spacing={1} mt={2}>
      <Stack direction="row" flexWrap="wrap" gap={1} alignItems="center">
        <Chip size="small" color={paid ? "success" : "default"}
          label={paid ? "Lunas · Xendit" : pending ? "Menunggu pembayaran" : "Pembayaran berakhir"} />
        {pending && customer && !expiredLocally && (
          <Button size="small" href={payment.checkout_url}>Bayar sebelum {expires} WIB</Button>
        )}
        {pending && <Button disabled={busy} size="small" onClick={() => refresh()}>{busy ? "Memeriksa…" : "Cek pembayaran"}</Button>}
        {pending && paymentSandbox && !expiredLocally && (
          <Button disabled={busy} size="small" variant="outlined" color="warning"
            onClick={() => refresh("simulate")}>Simulasikan pembayaran</Button>
        )}
        {paid && <Button size="small" href={`/orders/${order.id}/invoice`} target="_blank" rel="noopener">Lihat invoice</Button>}
      </Stack>
      {error && <Alert severity="error">{error}</Alert>}
      {message && <Alert severity="info">{message}</Alert>}
    </Stack>
  );
}

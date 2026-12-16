import React from "react";
import { Box, Tooltip, Typography } from "@mui/material";

export default function SalesTrend({ days, money }) {
  const points = Object.entries(days);
  const peak = Math.max(1, ...Object.values(days));
  const shortDate = (date) => new Date(date + "T12:00:00+07:00").toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta", day: "numeric", month: "short",
  });

  return (
    <section>
      <Typography variant="h6" fontWeight={700}>Omzet harian</Typography>
      <Typography variant="body2" color="text.secondary" mb={2}>Pembayaran lunas per hari (WIB)</Typography>
      <Box sx={{ overflowX: "auto" }}>
        <Box sx={{ display: "flex", minWidth: Math.max(160, points.length * 13), gap: "3px", height: 132,
          alignItems: "flex-end", borderBottom: "1px solid #cbd5e1", background: "repeating-linear-gradient(to top, #edf1f5 0 1px, transparent 1px 33px)" }}>
          {points.map(([day, amount]) => (
            <Tooltip key={day} title={shortDate(day) + " · " + money(amount)}>
              <Box tabIndex={0} aria-label={shortDate(day) + " · " + money(amount)}
                sx={{ flex: 1, maxWidth: 95, mx: "auto", borderRadius: "4px 4px 0 0",
                  height: Math.max(2, amount / peak * 128), bgcolor: amount ? "#317c88" : "#aab7c6" }} />
            </Tooltip>
          ))}
        </Box>
      </Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1, color: "text.secondary", fontSize: 12 }}>
        <span>{shortDate(points[0][0])}</span><span>{shortDate(points.at(-1)[0])}</span>
      </Box>
    </section>
  );
}

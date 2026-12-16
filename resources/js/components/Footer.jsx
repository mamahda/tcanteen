import React from "react";
import { Box, Container, Grid, Typography, Link, Divider, Stack } from "@mui/material";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { router, usePage } from "@inertiajs/react";
import logo from "../assets/logoTCanteenWhite.png";

// Only links to pages that exist. Add a link here when its page is built.
export default function Footer() {
  const { auth } = usePage().props;
  const user = auth?.user || null;
  const currentYear = new Date().getFullYear();

  const links = [
    { label: "Beranda", href: "/" },
    { label: "Menu", href: "/#menu" },
    ...(user?.role === "customer" ? [{ label: "Pesanan saya", href: "/order" }] : []),
    ...(!user
      ? [
          { label: "Masuk", href: "/login" },
          { label: "Daftar", href: "/register" },
        ]
      : []),
  ];

  const go = (e, href) => {
    e.preventDefault();
    if (href.startsWith("/#")) {
      const target = document.getElementById(href.slice(2));
      if (window.location.pathname === "/" && target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    router.visit(href);
  };

  const linkSx = {
    color: "white",
    opacity: 0.85,
    fontSize: "0.95rem",
    display: "inline-flex",
    alignItems: "center",
    minHeight: { xs: 44, sm: 32 },
    "&:hover": { opacity: 1, textDecoration: "underline" },
  };

  return (
    <Box component="footer" sx={{ background: "#30468b", color: "white", pt: 4.5, pb: 3, mt: "auto" }}>
      <Container maxWidth="xl">
        <Grid container spacing={6}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Link href="/" onClick={(e) => go(e, "/")} aria-label="TCanteen, ke beranda" sx={{ display: "inline-flex", mb: 2 }}>
              <Box component="img" src={logo} alt="TCanteen" sx={{ height: 25 }} />
            </Link>
            <Typography variant="body2" sx={{ opacity: 0.9, lineHeight: 1.7, maxWidth: 420 }}>
              Pesan makanan dan minuman kantin dari HP, bayar online, lalu ambil saat pesanan siap.
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Typography component="h2" sx={{ fontWeight: 700, mb: 1, fontSize: "1rem" }}>
              Navigasi
            </Typography>
            <Stack component="nav" aria-label="Navigasi footer" spacing={{ xs: 0, sm: 1 }}>
              {links.map((link) => (
                <Link key={link.href} href={link.href} onClick={(e) => go(e, link.href)} underline="none" sx={linkSx}>
                  {link.label}
                </Link>
              ))}
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography component="h2" sx={{ fontWeight: 700, mb: 2, fontSize: "1rem" }}>
              Lokasi
            </Typography>
            <Box sx={{ display: "flex", alignItems: "flex-start" }}>
              <LocationOnIcon sx={{ mr: 1, fontSize: 20, mt: 0.3 }} />
              <Typography variant="body2" sx={{ opacity: 0.9, lineHeight: 1.6 }}>
                Jl. Raya Kampus, Surabaya
                <br />
                Jawa Timur, Indonesia
              </Typography>
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ my: 4, borderColor: "rgba(255, 255, 255, 0.2)" }} />

        <Typography variant="body2" sx={{ opacity: 0.85, textAlign: { xs: "center", sm: "left" } }}>
          © {currentYear} TCanteen. Foto menu via Wikimedia Commons.
        </Typography>
      </Container>
    </Box>
  );
}

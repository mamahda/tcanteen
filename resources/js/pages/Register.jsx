import React, { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Container,
  Link,
  Paper,
  Alert,
  CircularProgress,
  Dialog,
  DialogContent,
} from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import { Head, router, Link as InertiaLink } from "@inertiajs/react";
import { CheckCircle } from "lucide-react";

const darkTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#0000",
      secondary: "#dbe2edff",
      gradient: "linear-gradient(45deg, #dde7f6ff , #bcd1f0ff)",
    },
    background: {
      default: "#dbe2edff",
      paper: "#dbe2edff",
      gradient: "linear-gradient(45deg, #dde7f6ff , #bcd1f0ff)",
    },
  },
  typography: {
    fontFamily: "Inter, sans-serif",
  },
});

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Kata sandi dan ulangannya belum sama.");
      return;
    }

    setLoading(true);

    router.post(
      "/register",
      {
        name,
        email,
        password,
      },
      {
        onSuccess: () => {
          setLoading(false);
          setSuccess(true);
        },
        onError: (errors) => {
          setLoading(false);
          const firstError =
            errors.email ||
            errors.password ||
            errors.name ||
            "Register gagal. Periksa email/password.";
          setError(firstError);
        },
      }
    );
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <Head title="Daftar" />
      <Box
        sx={{
          minHeight: "100vh",
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "primary.secondary",
          boxShadow: 3,
        }}
      >
        <Container maxWidth="sm">
          <Paper
            elevation={0}
            sx={{
              p: 4,
              bgcolor: "white",
              borderRadius: 2,
            }}
          >
            <Button
              startIcon={<ArrowBack />}
              onClick={() => router.visit("/")}
              sx={{ mb: 2, ml: -1, textTransform: "none", fontWeight: 600, color: "#30468b" }}
            >
              Kembali ke beranda
            </Button>

            {/* Logo */}
            <Box sx={{ mb: 3 }}>
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}
              >
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Typography
                    sx={{
                      color: "white",
                      fontWeight: "bold",
                      fontFamily: "serif",
                    }}
                  >
                    <RestaurantIcon
                      sx={{ fontSize: 30, mr: 1, color: "black" }}
                    />
                  </Typography>
                </Box>
                <Typography
                  variant="h6"
                  sx={{ color: "black", fontWeight: 600 }}
                >
                  TCanteen
                </Typography>
              </Box>

              <Typography variant="h4" sx={{ fontWeight: 600, color: "black" }}>
                Daftar
              </Typography>
            </Box>

            {/* Form */}
            <Box component="form" onSubmit={handleSubmit}>
              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}

              <Box sx={{ mb: 2 }}>
                <Typography component="label" htmlFor="name" variant="body2" sx={{ mb: 1, color: "black", display: "block" }}>
                  Nama lengkap
                </Typography>
                <TextField
                  fullWidth
                  id="name"
                  autoComplete="name"
                  placeholder="Nama sesuai pesanan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      bgcolor: "white",
                      "& fieldset": {
                        borderColor: "black",
                      },
                      "&:hover fieldset": {
                        borderColor: "black",
                      },
                    },
                    "& input::placeholder": {
                      color: "gray",
                      opacity: 1,
                    },
                  }}
                />
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography component="label" htmlFor="email" variant="body2" sx={{ mb: 1, color: "black", display: "block" }}>
                  Email
                </Typography>
                <TextField
                  fullWidth
                  id="email"
                  autoComplete="email"
                  type="email"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      bgcolor: "white",
                      "& fieldset": {
                        borderColor: "black",
                      },
                      "&:hover fieldset": {
                        borderColor: "black",
                      },
                    },
                    "& input::placeholder": {
                      color: "gray",
                      opacity: 1,
                    },
                  }}
                />
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography component="label" htmlFor="password" variant="body2" sx={{ mb: 1, color: "black", display: "block" }}>
                  Kata sandi
                </Typography>
                <TextField
                  fullWidth
                  id="password"
                  autoComplete="new-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      bgcolor: "white",
                      "& fieldset": {
                        borderColor: "black",
                      },
                      "&:hover fieldset": {
                        borderColor: "black",
                      },
                    },
                    "& input::placeholder": {
                      color: "gray",
                      opacity: 1,
                    },
                  }}
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography component="label" htmlFor="password_confirmation" variant="body2" sx={{ mb: 1, color: "black", display: "block" }}>
                  Ulangi kata sandi
                </Typography>
                <TextField
                  fullWidth
                  id="password_confirmation"
                  autoComplete="new-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      bgcolor: "white",
                      "& fieldset": {
                        borderColor: "black",
                      },
                      "&:hover fieldset": {
                        borderColor: "black",
                      },
                    },
                    "& input::placeholder": {
                      color: "gray",
                      opacity: 1,
                    },
                  }}
                />
              </Box>

              <Button
                fullWidth
                variant="contained"
                type="submit"
                sx={{
                  py: 1.5,
                  mb: 2,
                  bgcolor: "#30468b",
                  color: "white",
                  fontWeight: 600,
                  "&:hover": {
                    bgcolor: "grey.800",
                  },
                }}
              >
                Daftar
              </Button>

              <Box
                sx={{
                  textAlign: "center",
                  mt: 3,
                  pt: 3,
                  borderTop: 1,
                  borderColor: "grey.800",
                }}
              >
                <Typography variant="body2" sx={{ color: "black" }}>
                  Sudah punya akun?{" "}
                  <Link
                    component={InertiaLink}
                    href="/login"
                    underline="hover"
                    sx={{
                      color: "black",
                      fontWeight: 500,
                    }}
                  >
                    Masuk
                  </Link>
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Container>

        {/* Loading Dialog */}
        <Dialog
          open={loading}
          PaperProps={{
            sx: {
              bgcolor: "white",
              borderRadius: 2,
              p: 3,
              minWidth: 300,
            },
          }}
        >
          <DialogContent>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
              }}
            >
              <CircularProgress size={50} sx={{ color: "black" }} />
              <Typography
                variant="body1"
                sx={{ color: "black", fontWeight: 500 }}
              >
                Mendaftarkan…
              </Typography>
            </Box>
          </DialogContent>
        </Dialog>

        {/* Success Dialog */}
        <Dialog
          open={success}
          PaperProps={{
            sx: {
              bgcolor: "white",
              borderRadius: 2,
              p: 3,
              minWidth: 300,
            },
          }}
        >
          <DialogContent>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Box
                sx={{
                  width: 60,
                  height: 60,
                  borderRadius: "50%",
                  bgcolor: "#4caf50",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <CheckCircle size={36} color="white" />
              </Box>
              <Typography variant="h6" sx={{ color: "black", fontWeight: 600 }}>
                Akun berhasil dibuat
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "grey.600", textAlign: "center" }}
              >
                Mengarahkan ke halaman masuk…
              </Typography>
            </Box>
          </DialogContent>
        </Dialog>
      </Box>
    </ThemeProvider>
  );
}

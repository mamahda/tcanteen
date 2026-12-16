import React, { useState, useContext } from "react";
import {
  Box,
  TextField,
  Button,
  Checkbox,
  FormControlLabel,
  Typography,
  Container,
  Link,
  Paper,
  Alert,
  CircularProgress,
  Dialog,
  DialogContent,
  InputAdornment,
  IconButton,
} from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { Head, router, Link as InertiaLink } from "@inertiajs/react";
import { UserContext } from "../components/UserContext";
import { CheckCircle } from "lucide-react";
import { Visibility, VisibilityOff } from "@mui/icons-material";

const lightTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#30468b",
    },
    background: {
      default: "#dbe2edff",
      paper: "#ffffffff",
    },
  },
  typography: {
    fontFamily: "Inter, sans-serif",
  },
});

export default function LoginPage() {
  const { setUser } = useContext(UserContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    router.post(
      "/login",
      {
        email,
        password,
        remember,
      },
      {
        onSuccess: (page) => {
          const loggedUser = page.props?.auth?.user || null;
          if (loggedUser) {
            setUser(loggedUser);
            localStorage.setItem("user", JSON.stringify(loggedUser));
          }
          setLoading(false);
          setSuccess(true);
        },
        onError: (errors) => {
          setLoading(false);
          const firstError =
            errors.email ||
            errors.password ||
            "Login gagal. Periksa email/password.";
          setError(firstError);
        },
      }
    );
  };

  return (
    <ThemeProvider theme={lightTheme}>
      <Head title="Masuk" />
      <Box
        sx={{
          minHeight: "100vh",
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "background.default",
          fontFamily: "Inter, sans-serif",
        }}
      >
        <Container maxWidth="sm">
          <Paper
            elevation={0}
            sx={{
              p: 4,
              bgcolor: "background.paper",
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
                    bgcolor: "primary.main",
                    borderRadius: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Typography sx={{ color: "black", fontWeight: "bold" }}>
                    🍴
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
                Masuk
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
                  autoComplete="current-password"
                  type={showPassword ? "text" : "password"}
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
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword((prev) => !prev)}
                          onMouseDown={(e) => e.preventDefault()}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              <FormControlLabel
                control={
                  <Checkbox
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    size="small"
                  />
                }
                label={
                  <Typography variant="body2" sx={{ color: "black" }}>
                    Ingat saya
                  </Typography>
                }
                sx={{ mb: 3 }}
              />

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
                Masuk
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
                  Belum punya akun?{" "}
                  <Link
                    component={InertiaLink}
                    href="/register"
                    underline="hover"
                    sx={{
                      color: "black",
                      fontWeight: 500,
                    }}
                  >
                    Daftar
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
                Sedang masuk…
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
              <Typography
                variant="h6"
                sx={{
                  color: "black",
                  fontWeight: 600,
                  fontFamily: "Inter, sans-serif",
                }}
              >
                Berhasil masuk
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "grey.600", textAlign: "center" }}
              >
                Membuka halaman…
              </Typography>
            </Box>
          </DialogContent>
        </Dialog>
      </Box>
    </ThemeProvider>
  );
}

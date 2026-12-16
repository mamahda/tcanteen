import React, { useState, useContext } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  TextField,
  InputAdornment,
  IconButton,
  Badge,
  Avatar,
  Button,
  Card,
  CardContent,
  Divider,
  Fade,
  ClickAwayListener,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonIcon from "@mui/icons-material/Person";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import CartPopup from "./Cart";
import { router, usePage } from "@inertiajs/react";
import { UserContext } from "./UserContext";
import logo from "../assets/logoTCanteen.png";

export default function Navbar({
  searchQuery,
  setSearchQuery,
  cartCount,
  setCartCount,
  openCart,
  setOpenCart,
  handleAuthNav,
  onSearch,
}) {
  const { auth } = usePage().props;
  const { user, setUser } = useContext(UserContext);
  const [showProfileCard, setShowProfileCard] = useState(false);

  const authUser = auth?.user || null;
  const isLoggedIn = Boolean(authUser);
  const displayUser = authUser || user || { name: "Guest", email: "Not logged in" };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setShowProfileCard(false);
    router.post("/logout");
  };

  const toggleProfileCard = () => {
    setShowProfileCard((prev) => !prev);
  };

  const handleSearchClick = () => {
    if (onSearch) {
      onSearch(searchQuery);
    }
  };

  const isCustomer = authUser?.role === "customer";

  const openCartOrLogin = () => {
    if (!isLoggedIn) {
      router.visit("/login");
      return;
    }
    setOpenCart(true);
  };

  const searchBox = onSearch ? (
    <Box
      component="form"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        handleSearchClick();
      }}
      sx={{
        display: "flex",
        alignItems: "center",
        order: { xs: 10, sm: 0 },
        width: { xs: "100%", sm: "auto" },
        mr: { xs: 0, sm: 3 },
        mb: { xs: 1, sm: 0 },
      }}
    >
      <TextField
        placeholder="Cari menu..."
        size="small"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        slotProps={{ htmlInput: { "aria-label": "Cari menu" } }}
        sx={{
          flex: 1,
          width: { sm: 220, md: 300 },
          "& .MuiOutlinedInput-root": {
            bgcolor: "#f5f5f5",
            borderRadius: "12px 0 0 12px",
            "& fieldset": { borderColor: "transparent" },
            "&:hover fieldset": { borderColor: "#ccc" },
            "&.Mui-focused fieldset": { borderColor: "primary.main" },
          },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: "grey.600" }} />
            </InputAdornment>
          ),
        }}
      />
      <Button
        type="submit"
        variant="contained"
        sx={{
          height: "40px",
          minWidth: "60px",
          borderRadius: "0 12px 12px 0",
          boxShadow: "none",
          "&:hover": { boxShadow: "none" },
        }}
      >
        Cari
      </Button>
    </Box>
  ) : null;

  return (
    <AppBar
      position="fixed"
      elevation={1}
      sx={{
        backgroundColor: "#ffffff",
        color: "black",
        boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
      }}
    >
      <Toolbar sx={{ py: 1, flexWrap: { xs: "wrap", sm: "nowrap" }, columnGap: 1 }}>
        <Box
          component="a"
          href="/"
          aria-label="TCanteen, kembali ke beranda"
          onClick={(e) => {
            e.preventDefault();
            router.visit("/");
          }}
          sx={{ display: "flex", alignItems: "center", minHeight: 44 }}
        >
          <Box component="img" src={logo} alt="TCanteen" sx={{ height: 25 }} />
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        {searchBox}

        {/* CART */}
        <IconButton
          aria-label={isLoggedIn ? `Buka keranjang (${cartCount || 0} item)` : "Masuk untuk membuka keranjang"}
          onClick={openCartOrLogin}
          sx={{ mr: { xs: 0, sm: 1 } }}
        >
          <Badge badgeContent={cartCount} color="primary">
            <ShoppingCartIcon />
          </Badge>
        </IconButton>
        {isLoggedIn && (
          <CartPopup
            open={openCart}
            onClose={() => setOpenCart(false)}
            setCartCount={setCartCount}
          />
        )}

        {isCustomer && (
          <Button
            startIcon={<ReceiptLongIcon />}
            onClick={() => router.visit("/order")}
            aria-label="Pesanan saya"
            sx={{
              textTransform: "none",
              fontWeight: 600,
              minWidth: 44,
              mr: 1,
              "& .MuiButton-startIcon": { mr: { xs: 0, md: 1 } },
            }}
          >
            <Box component="span" sx={{ display: { xs: "none", md: "inline" } }}>
              Pesanan saya
            </Box>
          </Button>
        )}

        {/* Auth Section */}
        {!isLoggedIn ? (
          <>
            <Button
              variant="outlined"
              size="small"
              sx={{
                mr: 1,
                minHeight: 40,
                borderRadius: "10px",
                "&:hover": { borderColor: "#30468b", color: "#30468b" },
              }}
              onClick={() => handleAuthNav("login")}
            >
              Login
            </Button>
            <Button
              variant="contained"
              size="small"
              sx={{ minHeight: 40, borderRadius: "10px" }}
              onClick={() => handleAuthNav("register")}
            >
              Register
            </Button>
          </>
        ) : (
          <ClickAwayListener onClickAway={() => setShowProfileCard(false)}>
            <Box sx={{ position: "relative" }}>
              <IconButton
                aria-label="Akun saya"
                aria-expanded={showProfileCard}
                onClick={toggleProfileCard}
              >
                <Avatar sx={{ bgcolor: "primary.main" }}>
                  <PersonIcon />
                </Avatar>
              </IconButton>

              {/* Profile Card */}
              <Fade in={showProfileCard} unmountOnExit>
                <Card
                  sx={{
                    position: "absolute",
                    top: "50px",
                    right: 0,
                    width: 250,
                    borderRadius: "16px",
                    boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
                    overflow: "hidden",
                    zIndex: 1000,
                  }}
                >
                  <CardContent sx={{ textAlign: "center", p: 2.5 }}>
                    <Avatar
                      sx={{ bgcolor: "primary.main", width: 56, height: 56, mx: "auto", mb: 1.5 }}
                    >
                      <PersonIcon fontSize="large" />
                    </Avatar>
                    <Typography fontWeight="bold">{displayUser.name}</Typography>
                    <Typography variant="body2" color="text.secondary" mb={2}>
                      {displayUser.email}
                    </Typography>

                    {isCustomer && (
                      <Button
                        fullWidth
                        variant="outlined"
                        onClick={() => router.visit("/order")}
                        sx={{ mb: 1, borderRadius: "10px", textTransform: "none" }}
                      >
                        Pesanan saya
                      </Button>
                    )}

                    <Divider sx={{ my: 1 }} />

                    <Button
                      fullWidth
                      variant="contained"
                      color="error"
                      startIcon={<LogoutIcon />}
                      onClick={handleLogout}
                      sx={{ borderRadius: "10px", textTransform: "none", fontWeight: "bold" }}
                    >
                      Logout
                    </Button>
                  </CardContent>
                </Card>
              </Fade>
            </Box>
          </ClickAwayListener>
        )}
      </Toolbar>
    </AppBar>
  );
}

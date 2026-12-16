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
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonIcon from "@mui/icons-material/Person";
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

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearchClick();
    }
  };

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
      <Toolbar sx={{ py: 1 }}>
        <Box
          component="img"
          src={logo}
          alt="TCanteen Logo"
          sx={{
            height: 25,
            cursor: "pointer",
          }}
          onClick={() => router.visit("/")}
        />

        <Box sx={{ flexGrow: 1 }} />

        {/* SEARCH */}
        <Box sx={{ display: "flex", alignItems: "center", mr: 3 }}>
          <TextField
            placeholder="Search menu..."
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyPress}
            sx={{
              width: 300,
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
            variant="contained"
            onClick={handleSearchClick}
            sx={{
              height: "40px",
              minWidth: "60px",
              borderRadius: "0 12px 12px 0",
              boxShadow: "none",
              "&:hover": {
                boxShadow: "none",
              },
            }}
          >
            Search
          </Button>
        </Box>

        {/* CART */}
        <IconButton onClick={() => setOpenCart(true)} sx={{ mr: 2 }}>
          <Badge badgeContent={cartCount} color="primary">
            <ShoppingCartIcon />
          </Badge>
        </IconButton>
        <CartPopup
          open={openCart}
          onClose={() => setOpenCart(false)}
          setCartCount={setCartCount}
        />

        {/* Auth Section */}
        {!isLoggedIn ? (
          <>
            <Button
              variant="outlined"
              sx={{
                mr: 1.5,
                borderRadius: "10px",
                "&:hover": {
                  borderColor: "#30468b",
                  color: "#30468b",
                },
              }}
              onClick={() => handleAuthNav("login")}
            >
              Login
            </Button>
            <Button
              variant="contained"
              sx={{ borderRadius: "10px" }}
              onClick={() => handleAuthNav("register")}
            >
              Register
            </Button>
          </>
        ) : (
          <Box sx={{ position: "relative" }}>
            <IconButton onClick={toggleProfileCard}>
              <Avatar sx={{ bgcolor: "primary.main" }}>
                <PersonIcon />
              </Avatar>
            </IconButton>

            {/* Profile Card */}
            <Fade in={showProfileCard}>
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
                    sx={{
                      bgcolor: "primary.main",
                      width: 56,
                      height: 56,
                      mx: "auto",
                      mb: 1.5,
                    }}
                  >
                    <PersonIcon fontSize="large" />
                  </Avatar>
                  <Typography fontWeight="bold">{displayUser.name}</Typography>
                  <Typography variant="body2" color="text.secondary" mb={2}>
                    {displayUser.email}
                  </Typography>

                  <Button
                    fullWidth
                    variant="outlined"
                    onClick={() => router.visit("/order")}
                    sx={{
                      mb: 1,
                      borderRadius: "10px",
                      textTransform: "none",
                    }}
                  >
                    View Order
                  </Button>

                  <Divider sx={{ my: 1 }} />

                  <Button
                    fullWidth
                    variant="contained"
                    color="error"
                    startIcon={<LogoutIcon />}
                    onClick={handleLogout}
                    sx={{
                      borderRadius: "10px",
                      textTransform: "none",
                      fontWeight: "bold",
                    }}
                  >
                    Logout
                  </Button>
                </CardContent>
              </Card>
            </Fade>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  IconButton,
  Chip,
  Paper,
  Button,
  CardMedia,
  Snackbar,
  Alert,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import CloseIcon from "@mui/icons-material/Close";
import api from "../services/api";
import { router, usePage } from "@inertiajs/react";

export default function OrderDetailDialog({
  open,
  onClose,
  item,
  setCartCount,
  cartItems,
  setCartItems,
  onAdded,
}) {
  const { auth } = usePage().props;
  const [quantity, setQuantity] = useState(1);
  const [errorNotif, setErrorNotif] = useState({
    open: false,
    message: "",
  });

  useEffect(() => {
    setQuantity(1);
  }, [item?.id, open]);

  const handleIncrement = () => setQuantity((q) => q + 1);
  const handleDecrement = () => quantity > 1 && setQuantity((q) => q - 1);
  const formatPrice = (price) => `Rp ${price.toLocaleString("id-ID")}`;

  const totalPrice = item.price * quantity;

  const handleAddToCart = async (item_id) => {
    if (!auth?.user) {
      router.visit("/login");
      return;
    }
    try {
      const currentQuantity = cartItems[item_id] || 0;
      const newQuantity = currentQuantity + quantity;

      const res = await api.patch("/carts", {
        menu_id: item_id,
        quantity: newQuantity,
      });

      setCartItems((prev) => ({
        ...prev,
        [item_id]: newQuantity,
      }));

      const updatedMenus = res.data?.data?.menus;
      if (setCartCount) {
        if (Array.isArray(updatedMenus)) {
          const total = updatedMenus.reduce(
            (sum, m) => sum + (m.pivot?.quantity || 0),
            0
          );
          setCartCount(total);
        } else {
          setCartCount((prev) => prev + quantity);
        }
      }
      onAdded?.(`${item.name} masuk keranjang (${newQuantity}x)`);
      onClose();
    } catch (err) {
      setErrorNotif({
        open: true,
        message: err.response?.data?.message || "Gagal menambahkan ke keranjang. Coba lagi.",
      });
      console.error("Error adding to cart:", err.response?.data || err);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      scroll="paper"
      PaperProps={{
        sx: { borderRadius: 1, overflow: "hidden" },
      }}
    >
      <DialogContent sx={{ p: 0, overflow: "hidden" }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            height: { md: 500 },
            overflow: "auto",
          }}
        >
          {/* LEFT SECTION – IMAGE */}
          <Box
            sx={{
              width: { xs: "100%", md: "45%" },
              backgroundColor: "grey.100",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              fontSize: "10rem",
            }}
          >
            <CardMedia
              component="img"
              image={item.image_url}
              alt={item.name}
              sx={{
                height: "100%",
                objectFit: "cover",
              }}
            />

            <IconButton
              onClick={onClose}
              sx={{
                position: "absolute",
                top: 12,
                left: 12,
                backgroundColor: "white",
                "&:hover": { backgroundColor: "grey.100" },
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          {/* RIGHT SECTION – DETAILS */}
          <Box
            sx={{
              flex: 1,
              p: 4,
              overflowY: "auto",
              scrollbarWidth: "none",
              "&::-webkit-scrollbar": {
                display: "none",
              },
            }}
          >
            {/* HEADER */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {item.name}
              </Typography>
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 1, mt: 1 }}
              >
                <Typography variant="body2" color="text.secondary">
                  🕐 Siap ±10–15 menit
                </Typography>
              </Box>
              <Chip
                label="Tersedia"
                color="success"
                size="small"
                sx={{ mt: 1, fontWeight: 600 }}
              />
            </Box>

            <Typography
              variant="h5"
              sx={{ fontWeight: 700, color: "primary.main", mb: 2 }}
            >
              {formatPrice(item.price)}
            </Typography>

            {item.description && item.description !== "No Description" && (
              <Typography
                variant="body1"
                color="text.secondary"
                sx={{ mb: 3, lineHeight: 1.6 }}
              >
                {item.description}
              </Typography>
            )}

            {/* QUANTITY */}
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
              Jumlah
            </Typography>
            <Paper
              variant="outlined"
              sx={{
                display: "flex",
                alignItems: "center",
                width: "fit-content",
                borderRadius: 2,
                mb: 3,
              }}
            >
              <IconButton onClick={handleDecrement} disabled={quantity <= 1}>
                <RemoveIcon />
              </IconButton>
              <Typography variant="h6" sx={{ px: 2 }}>
                {quantity}
              </Typography>
              <IconButton onClick={handleIncrement}>
                <AddIcon />
              </IconButton>
            </Paper>

            {/* TOTAL */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mt: 3,
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Total
              </Typography>
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, color: "primary.main" }}
              >
                {formatPrice(totalPrice)}
              </Typography>
            </Box>

            {/* BUTTON */}
            <Button
              variant="contained"
              fullWidth
              startIcon={<ShoppingCartIcon />}
              sx={{ mt: 3, py: 1.2, fontWeight: 600, fontSize: "1rem" }}
              onClick={() => handleAddToCart(item.id)}
            >
              Tambah ke keranjang
            </Button>
          </Box>
        </Box>
      </DialogContent>
      <Snackbar
        open={errorNotif.open}
        autoHideDuration={3000}
        onClose={() => setErrorNotif({ ...errorNotif, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          severity="error"
          variant="filled"
          onClose={() => setErrorNotif({ ...errorNotif, open: false })}
          sx={{ width: "100%" }}
        >
          {errorNotif.message}
        </Alert>
      </Snackbar>
    </Dialog>
  );
}

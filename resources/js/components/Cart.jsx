import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CircularProgress,
  Alert,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import api from "../services/api";
import { usePage } from "@inertiajs/react";

export default function CartPopup({ open, onClose, setCartCount }) {
  const { auth } = usePage().props;
  const [loading, setLoading] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const [menuItems, setMenuItems] = useState([]);
  const [error, setError] = useState("");

  const syncCartCount = (items) => {
    if (!setCartCount) return;
    const total = items.reduce((sum, item) => sum + (item.pivot?.quantity || 0), 0);
    setCartCount(total);
  };

  useEffect(() => {
    if (!open || !auth?.user) {
      if (!auth?.user) setMenuItems([]);
      return;
    }

    const fetchCart = async () => {
      setLoading(true);
      try {
        const res = await api.get("/carts");
        const cartData = res.data.data;
        const items = Array.isArray(cartData?.menus) ? cartData.menus : [];
        setMenuItems(items);
        syncCartCount(items);
      } catch (err) {
        setError(err.response?.data?.message || "Keranjang gagal dimuat. Tutup lalu buka lagi.");
      } finally {
        setLoading(false);
      }
    };

    setError("");
    fetchCart();
  }, [open, auth?.user]);

  const handleUpdateCart = async (item_id, newQuantity) => {
    setError("");
    try {
      const res = await api.patch("/carts", {
        menu_id: item_id,
        quantity: newQuantity,
      });

      const updatedMenus = res.data?.data?.menus;
      if (Array.isArray(updatedMenus)) {
        setMenuItems(updatedMenus);
        syncCartCount(updatedMenus);
      } else {
        setMenuItems((prev) => {
          const next = prev.map((item) =>
            item.id === item_id
              ? {
                  ...item,
                  pivot: {
                    ...item.pivot,
                    quantity: newQuantity,
                    subtotal_price: newQuantity * item.price,
                  },
                }
              : item
          );
          syncCartCount(next);
          return next;
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || "Jumlah gagal diubah. Coba lagi.");
    }
  };

  const handleDeleteCart = async (item_id, newQuantity = 0) => {
    setError("");
    try {
      const res = await api.patch("/carts", {
        menu_id: item_id,
        quantity: newQuantity,
      });

      const updatedMenus = res.data?.data?.menus;
      if (Array.isArray(updatedMenus)) {
        setMenuItems(updatedMenus);
        syncCartCount(updatedMenus);
      } else {
        setMenuItems((prev) => {
          const next = prev.filter((item) => item.id !== item_id);
          syncCartCount(next);
          return next;
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || "Item gagal dihapus. Coba lagi.");
    }
  };

  const createOrder = async () => {
    if (ordering) return;
    setOrdering(true);
    setError("");
    try {
      const { data } = await api.post("/orders");
      setMenuItems([]);
      if (setCartCount) setCartCount(0);
      window.location.assign(data.data.payment.checkout_url);
    } catch (err) {
      setError(err.response?.data?.message || "Checkout belum berhasil. Periksa riwayat pesanan sebelum mencoba lagi.");
      setOrdering(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      sx={{
        "& .MuiPaper-root": {
          borderRadius: 1.5,
          overflow: "hidden",
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "linear-gradient(45deg, #050163ff, #2c96c1ff)",
          color: "white",
          minWidth: "200px",
          width: "100%",
        }}
      >
        <Typography variant="h5" fontWeight={700}>
          Keranjang
        </Typography>
        <IconButton aria-label="Tutup keranjang" onClick={onClose} sx={{ color: "white" }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent
        sx={{
          p: 3,
          bgcolor: "#fafafa",
          maxHeight: "70vh",
          overflowY: "auto",
          scrollbarWidth: "none",
          minWidth: { xs: "300px", sm: "500px" },
          maxWidth: "700px",
          "&::-webkit-scrollbar": {
            display: "none",
          },
          mt: 2,
        }}
      >
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {loading ? (
          <Typography>Memuat keranjang…</Typography>
        ) : menuItems.length === 0 ? (
          <Typography color="text.secondary">
            Keranjang masih kosong. Pilih menu lalu tekan tombol keranjang.
          </Typography>
        ) : (
          <Grid container spacing={2}>
            {menuItems.map((item) => (
              <Grid size={{ xs: 12 }} key={item.id}>
                <Card
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    borderRadius: 1,
                    width: { xs: "100%", md: "35vw" },
                    p: 1,
                    boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                  }}
                >
                  {item.image_url && (
                    <CardMedia
                      component="img"
                      image={item.image_url}
                      alt={item.name}
                      sx={{
                        width: 70,
                        height: 70,
                        borderRadius: 1,
                        objectFit: "cover",
                        mr: 2,
                      }}
                    />
                  )}
                  <CardContent sx={{ flexGrow: 1, p: 1 }}>
                    <Typography fontWeight="bold">{item.name}</Typography>
                    <Typography variant="body2" color="primary.main">
                      Rp {Number(item.pivot.subtotal_price).toLocaleString("id-ID")}
                    </Typography>

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        mt: 1,
                      }}
                    >
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => {
                          if (item.pivot.quantity - 1 === 0) {
                            handleDeleteCart(item.id, 0);
                          } else {
                            handleUpdateCart(item.id, item.pivot.quantity - 1);
                          }
                        }}
                        value="minus"
                        aria-label={`Kurangi ${item.name}`}
                      >
                        -
                      </Button>

                      <Typography variant="body1">
                        {item.pivot.quantity}
                      </Typography>

                      <Button
                        variant="outlined"
                        size="small"
                        value="plus"
                        aria-label={`Tambah ${item.name}`}
                        onClick={() =>
                          handleUpdateCart(item.id, item.pivot.quantity + 1)
                        }
                      >
                        +
                      </Button>

                      <Button
                        variant="text"
                        color="error"
                        size="small"
                        onClick={() => handleDeleteCart(item.id, 0)}
                        sx={{ ml: "auto" }}
                      >
                        Hapus
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {menuItems.length > 0 && (
          <Box sx={{ mt: 3, textAlign: "right" }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              {menuItems.reduce((n, item) => n + item.pivot.quantity, 0)} item · pembayaran dilanjutkan di halaman Xendit
            </Typography>
            <Button
              variant="contained"
              sx={{
                background: "linear-gradient(45deg, #050163ff, #2c96c1ff)",
              }}
              disabled={ordering}
              onClick={createOrder}
            >
              Bayar Rp {menuItems.reduce((total, item) => total + Number(item.pivot.subtotal_price), 0).toLocaleString("id-ID")} dengan Xendit
            </Button>
          </Box>
        )}
      </DialogContent>

      {/* Loading Dialog */}
      <Dialog
        open={ordering}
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
              Menyiapkan pembayaran…
            </Typography>
          </Box>
        </DialogContent>
      </Dialog>

    </Dialog>
  );
}

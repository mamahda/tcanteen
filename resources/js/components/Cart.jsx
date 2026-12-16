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
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import api from "../services/api";
import { CheckCircle } from "lucide-react";
import { router, usePage } from "@inertiajs/react";

export default function CartPopup({ open, onClose, setCartCount }) {
  const { auth } = usePage().props;
  const [loading, setLoading] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const [menuItems, setMenuItems] = useState([]);
  const [success, setSuccess] = useState(false);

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
        console.error("Error fetching cart:", err.response?.data || err);
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [open, auth?.user]);

  const handleUpdateCart = async (item_id, newQuantity) => {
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
      console.error("Error updating cart:", err.response?.data || err);
    }
  };

  const handleDeleteCart = async (item_id, newQuantity = 0) => {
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
      console.error("Error deleting from cart:", err.response?.data || err);
    }
  };

  const createOrder = async () => {
    setOrdering(true);
    try {
      await api.post("/orders", {});
      setOrdering(false);
      setSuccess(true);
      setMenuItems([]);
      if (setCartCount) setCartCount(0);

      setTimeout(() => {
        setSuccess(false);
        onClose();
        router.reload();
      }, 2000);
    } catch (error) {
      setOrdering(false);
      console.error(error.response?.data || error.message);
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
          Your Cart
        </Typography>
        <IconButton onClick={onClose} sx={{ color: "white" }}>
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
        {loading ? (
          <Typography>Loading cart...</Typography>
        ) : menuItems.length === 0 ? (
          <Typography color="text.secondary">
            No items found in cart.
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
                      Rp {item.pivot.subtotal_price.toLocaleString()}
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
                        Delete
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
            <Button
              variant="contained"
              sx={{
                background: "linear-gradient(45deg, #050163ff, #2c96c1ff)",
              }}
              onClick={createOrder}
            >
              Order Now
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
              Ordering...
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
              Order Successful!
            </Typography>
          </Box>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}

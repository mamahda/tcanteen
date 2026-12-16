import { useState, useEffect } from "react";
import {
  Typography,
  Button,
  Container,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Box,
  Tabs,
  Tab,
  IconButton,
  Chip,
  Snackbar,
  Alert,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import OrderDetailDialog from "./MenuDetails";
import api from "../services/api";
import { router, usePage } from "@inertiajs/react";

export default function MenuCard({
  searchQuery,
  searchTrigger,
  setCartCount,
  initialMenus = [],
}) {
  const { auth } = usePage().props;
  const [menuItems, setMenuItems] = useState(initialMenus);
  const [selectedTab, setSelectedTab] = useState(0);
  const [open, setOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [cartItems, setCartItems] = useState({});
  const [errorNotif, setErrorNotif] = useState({
    open: false,
    message: "",
    severity: "error",
  });

  useEffect(() => {
    const fetchMenus = async () => {
      try {
        const response = await api.get("/menus", {
          params: {
            name: searchQuery || undefined,
          },
        });
        setMenuItems(response.data.data || response.data);
      } catch (err) {
        console.error("Error fetching menus:", err);
      }
    };

    fetchMenus();

    const interval = setInterval(fetchMenus, 5000);
    return () => clearInterval(interval);
  }, [searchTrigger, searchQuery]);

  useEffect(() => {
    if (!auth?.user || auth.user.role !== "customer") return;

    const fetchCartItems = async () => {
      try {
        const res = await api.get("/carts");
        const items = res.data?.data?.menus || [];
        const map = {};
        let total = 0;
        items.forEach((m) => {
          const qty = m.pivot?.quantity || 0;
          map[m.id] = qty;
          total += qty;
        });
        setCartItems(map);
        if (setCartCount) setCartCount(total);
      } catch {
        // Ignore if cart cannot be loaded
      }
    };

    fetchCartItems();
  }, [auth?.user]);

  const categories = ["All Menu", "Snack", "Main Course", "Beverage"];
  const categoryLabel = { "All Menu": "Semua", Snack: "Camilan", "Main Course": "Makanan utama", Beverage: "Minuman" };

  const handleTabChange = (event, newValue) => {
    setSelectedTab(newValue);
  };

  const handleAddToCart = async (item_id) => {
    if (!auth?.user) {
      router.visit("/login");
      return;
    }
    try {
      const currentQuantity = cartItems[item_id] || 0;
      const newQuantity = currentQuantity + 1;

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
          setCartCount((prev) => prev + 1);
        }
      }
      const name = menuItems.find((m) => m.id === item_id)?.name || "Menu";
      setErrorNotif({
        open: true,
        message: `${name} masuk keranjang (${newQuantity}x)`,
        severity: "success",
      });
    } catch (err) {
      setErrorNotif({
        open: true,
        message: err.response?.data?.message || "Gagal menambahkan ke keranjang. Coba lagi.",
        severity: "error",
      });
      console.error("Error adding to cart:", err.response?.data || err);
    }
  };


  const filteredItems = menuItems.filter((item) => {
    const matchesCategory =
      selectedTab === 0 || item.type === categories[selectedTab];
    const matchesSearch =
      (item.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description || "").toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const formatPrice = (price) => {
    return `Rp ${price.toLocaleString("id-ID")}`;
  };

  return (
    <>
      <Container id="menu" maxWidth="xl" sx={{ mt: { xs: 3, sm: 8 }, mb: 8, scrollMarginTop: { xs: 120, sm: 80 } }}>
        <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 4 }}>
          <Tabs
            value={selectedTab}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{
              "& .MuiTabs-flexContainer": { justifyContent: { md: "center" } },
              "& .MuiTab-root": {
                textTransform: "none",
                fontSize: "1.2rem",
                fontWeight: 500,
                minWidth: { xs: "auto", sm: 150 },
                color: "text.secondary",
              },
              "& .Mui-selected": {
                color: "primary.main",
                fontWeight: 600,
              },
            }}
          >
            {categories.map((label, index) => (
              <Tab
                key={index}
                label={categoryLabel[label] || label}
                disableRipple
                sx={{
                  mx: 1,
                  "&:focus": { outline: "none" },
                  "&:active": { outline: "none" },
                }}
              />
            ))}
          </Tabs>
        </Box>

        <Grid
          container
          spacing={4}
          justifyContent="center"
          alignItems="stretch"
          sx={{
            overflowX: "hidden",
            flexWrap: "wrap",
            pt: 2,
            pb: 1,
          }}
        >
          {filteredItems.map((item, index) => {
            const isOutOfStock = item.stock === 0;

            return (
              <Grid key={item.id}>
                <Card
                  onClick={() => {
                    if (isOutOfStock) return;
                    setOpen(true);
                    setSelectedItem(item);
                  }}
                  elevation={3}
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    width: "clamp(310px, 23vw, 325px)",
                    borderRadius: 1,
                    transition: "all 0.3s ease",
                    cursor: isOutOfStock ? "not-allowed" : "pointer",
                    filter: isOutOfStock ? "grayscale(100%)" : "none",
                    opacity: isOutOfStock ? 0.6 : 1,
                    "&:hover": {
                      transform: isOutOfStock ? "none" : "translateY(-8px)",
                      boxShadow: isOutOfStock ? 3 : 6,
                    },
                  }}
                >
                  <Box sx={{ position: "relative" }}>
                    <CardMedia
                      component="img"
                      image={item.image_url}
                      loading={index < 3 ? "eager" : "lazy"}
                      decoding="async"
                      width={400}
                      height={200}
                      alt={item.name}
                      sx={{
                        height: 200,
                        objectFit: "cover",
                      }}
                    />
                    {isOutOfStock && (
                      <Chip
                        label="Habis"
                        color="default"
                        sx={{
                          position: "absolute",
                          top: 8,
                          left: 8,
                          backgroundColor: "rgba(0,0,0,0.7)",
                          color: "white",
                          fontWeight: 600,
                        }}
                      />
                    )}

                    <Chip
                      icon={<LocalOfferIcon />}
                      label={categoryLabel[item.type] || item.type}
                      size="small"
                      sx={{
                        position: "absolute",
                        bottom: 8,
                        left: 8,
                        backgroundColor: "rgba(255, 255, 255, 0.95)",
                        fontWeight: 600,
                      }}
                    />
                  </Box>

                  <CardContent
                    sx={{
                      flexGrow: 1,
                      display: "flex",
                      flexDirection: "column",
                      p: 2.5,
                    }}
                  >
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        alignItems: "flex-start",
                        mb: 1,
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 600,
                          fontSize: "1.1rem",
                          color: "text.primary",
                        }}
                      >
                        {item.name}
                      </Typography>
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 600,
                          fontSize: "1.1rem",
                          color: "primary.main",
                          textAlign: "right",
                          ml: 1,
                        }}
                      >
                        {formatPrice(item.price)}
                      </Typography>
                    </Box>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mb: 2,
                        flexGrow: 1,
                        lineHeight: 1.6,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {item.description && item.description !== "No Description" ? item.description : "\u00a0"}
                    </Typography>

                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 1,
                        width: "100%",
                      }}
                    >
                      <Button
                        variant="contained"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isOutOfStock) return;
                          setOpen(true);
                          setSelectedItem(item);
                        }}
                        sx={{
                          mt: "auto",
                          background: "#ffffffff",
                          color: "black",
                          border: 1,
                          "&:hover": {
                            borderColor: "#30468b",
                            color: "#30468b",
                          },
                        }}
                      >
                        Lihat detail
                      </Button>
                      <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        disabled={isOutOfStock}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(item.id);
                        }}
                        sx={{
                          mt: "auto",
                          background: "#30468b",
                        }}
                      >
                        Tambah
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        {selectedItem && (
          <OrderDetailDialog
            open={open}
            onClose={() => setOpen(false)}
            item={selectedItem}
            setCartCount={setCartCount}
            cartItems={cartItems}
            setCartItems={setCartItems}
            onAdded={(message) => setErrorNotif({ open: true, message, severity: "success" })}
          />
        )}

        {filteredItems.length === 0 && (
          <Box sx={{ textAlign: "center", py: 8 }}>
            <Typography variant="h6" color="text.secondary">
              Tidak ada item yang sesuai dengan pencarian Anda.
            </Typography>
          </Box>
        )}
      </Container>
      <Snackbar
        open={errorNotif.open}
        autoHideDuration={2500}
        onClose={() => setErrorNotif({ ...errorNotif, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={errorNotif.severity || "error"}
          variant="filled"
          onClose={() => setErrorNotif({ ...errorNotif, open: false })}
          sx={{ width: "100%" }}
        >
          {errorNotif.message}
        </Alert>
      </Snackbar>
    </>
  );
}

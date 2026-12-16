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
  Rating,
  Snackbar,
  Alert,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import OrderDetailDialog from "./MenuDetails";
import api from "../services/api";
import { usePage } from "@inertiajs/react";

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
  const [favorites, setFavorites] = useState({});
  const [cartItems, setCartItems] = useState({});
  const [errorNotif, setErrorNotif] = useState({
    open: false,
    message: "",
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

  const handleTabChange = (event, newValue) => {
    setSelectedTab(newValue);
  };

  const handleAddToCart = async (item_id) => {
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
    } catch (err) {
      setErrorNotif({
        open: true,
        message: `${err.response?.data?.message || err.message}`,
      });
      console.error("Error adding to cart:", err.response?.data || err);
    }
  };

  const handleToggleFavorite = (itemId, event) => {
    event.stopPropagation();
    setFavorites((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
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
      <Container maxWidth="xl" sx={{ mt: 8, mb: 8 }}>
        <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 4 }}>
          <Tabs
            value={selectedTab}
            onChange={handleTabChange}
            centered
            sx={{
              "& .MuiTab-root": {
                textTransform: "none",
                fontSize: "1.2rem",
                fontWeight: 500,
                minWidth: 150,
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
                label={label}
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
          {filteredItems.map((item) => {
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
                      alt={item.name}
                      sx={{
                        height: 200,
                        objectFit: "cover",
                      }}
                    />
                    {isOutOfStock && (
                      <Chip
                        label="Out of Stock"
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

                    <IconButton
                      onClick={(e) => handleToggleFavorite(item.id, e)}
                      sx={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                        backgroundColor: "rgba(255, 255, 255, 0.9)",
                        "&:hover": {
                          backgroundColor: "rgba(255, 255, 255, 1)",
                        },
                      }}
                    >
                      {favorites[item.id] ? (
                        <FavoriteIcon sx={{ color: "red" }} />
                      ) : (
                        <FavoriteBorderIcon />
                      )}
                    </IconButton>

                    <Chip
                      icon={<LocalOfferIcon />}
                      label={item.type}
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
                      {item.description}
                    </Typography>

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        mb: 2,
                      }}
                    >
                      <Rating
                        value={item.rating || 4.5}
                        precision={0.5}
                        readOnly
                        size="small"
                      />
                      <Typography
                        variant="body2"
                        sx={{ ml: 1, color: "text.secondary" }}
                      >
                        {item.rating || 4.5} ({item.total_reviews || 0})
                      </Typography>
                    </Box>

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
                        startIcon={<AddIcon />}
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
                        View Details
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
                        Add To Cart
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
    </>
  );
}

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
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import OrderDetailDialog from "./MenuDetailsAdmin";
import api from "../services/api";
import AddMenu from "./AddMenuDialog";

export default function MenuCardAdmin({ initialMenus = [] }) {
  const [menuItems, setMenuItems] = useState(initialMenus);
  const [selectedTab, setSelectedTab] = useState(0);
  const [searchQuery] = useState("");
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const fetchMenus = async () => {
    try {
      const response = await api.get("/menus");
      setMenuItems(response.data.data || response.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMenus();
    const interval = setInterval(fetchMenus, 5000);
    return () => clearInterval(interval);
  }, []);

  const categories = ["All Menu", "Snack", "Main Course", "Beverage"];
  const categoryLabel = { "All Menu": "Semua", Snack: "Camilan", "Main Course": "Makanan utama", Beverage: "Minuman" };

  const handleDeleteMenu = async (item_id) => {
    const name = menuItems.find((m) => m.id === item_id)?.name || "menu ini";
    if (!window.confirm(`Hapus ${name}? Menu yang dihapus tidak bisa dikembalikan.`)) return;
    try {
      await api.delete(`/admin/menus/${item_id}`);
      setMenuItems((prev) => prev.filter((item) => item.id !== item_id));
    } catch (error) {
      alert(error.response?.data?.message || "Gagal menghapus menu");
    }
  };

  const handleTabChange = (event, newValue) => {
    setSelectedTab(newValue);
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
    <Container maxWidth="xl" sx={{ mb: 8 }}>
      <AddMenu
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        onSaved={fetchMenus}
        onSuccess={fetchMenus}
      />

      {/* Header and Add Menu Button */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography
          variant="h5"
          sx={{ fontWeight: 700, fontFamily: "Inter, sans-serif" }}
        >
          Daftar Menu
        </Typography>

        <Button
          variant="contained"
          sx={{
            borderRadius: 2,
            px: 3,
            py: 1,
            fontWeight: 600,
            background: "linear-gradient(45deg, #050163ff, #2c96c1ff)",
          }}
          onClick={() => setOpenAdd(true)}
        >
          + Tambah menu
        </Button>
      </Box>

      {/* Category Tabs */}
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
              fontSize: "1rem",
              fontWeight: 500,
              minWidth: { xs: "auto", sm: 120 },
              color: "text.secondary",
            },
            "& .Mui-selected": {
              color: "primary.main",
              fontWeight: 600,
            },
          }}
        >
          {categories.map((label, index) => (
            <Tab key={index} label={categoryLabel[label] || label} />
          ))}
        </Tabs>
      </Box>

      {/* Menu Grid */}
      <Grid
        container
        spacing={4}
        justifyContent="center"
        alignItems="stretch"
        sx={{
          overflowX: "hidden",
          flexWrap: "wrap",
        }}
      >
        {filteredItems.map((item) => (
          <Grid key={item.id}>
            <Card
              onClick={() => {
                setSelectedItem(item);
                setOpenEdit(true);
              }}
              elevation={3}
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                width: "clamp(280px, 23vw, 300px)",
                borderRadius: 1,
                transition: "all 0.3s ease",
                cursor: "pointer",
                "&:hover": {
                  transform: "translateY(-8px)",
                  boxShadow: 6,
                },
              }}
            >
              <Box sx={{ position: "relative" }}>
                <CardMedia
                  component="img"
                  image={item.image_url}
                  loading="lazy"
                  decoding="async"
                  width={400}
                  height={200}
                  alt={item.name}
                  sx={{
                    height: 200,
                    objectFit: "cover",
                  }}
                />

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
                    display: "flex",
                    justifyContent: "space-between",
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
                      fontWeight: 700,
                      color: "primary.main",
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

                <Typography
                  variant="body2"
                  color="black"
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
                  Stok: {item.stock}
                </Typography>

                <Box sx={{ display: "flex", gap: 1 }}>
                  <Button
                    variant="outlined"
                    startIcon={<EditIcon />}
                    aria-label={`Ubah ${item.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedItem(item);
                      setOpenEdit(true);
                    }}
                    sx={{ mt: "auto", flex: 1 }}
                  >
                    Ubah
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<DeleteOutlineIcon />}
                    aria-label={`Hapus ${item.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteMenu(item.id);
                    }}
                    sx={{ mt: "auto", flex: 1 }}
                  >
                    Hapus
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {selectedItem && (
        <OrderDetailDialog
          open={openEdit}
          onClose={() => setOpenEdit(false)}
          item={selectedItem}
          onSaved={fetchMenus}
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
  );
}

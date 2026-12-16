import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  Collapse,
  Fade,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Divider,
  Stack,
  Avatar,
  Paper,
  alpha,
  Snackbar,
  Alert,
  ThemeProvider,
  createTheme,
  Button,
} from "@mui/material";
import {
  ExpandMore,
  MoreVert,
  Schedule,
  LocalShipping,
  CheckCircle,
  Person,
  CalendarToday,
  AccessTime,
  ShoppingBag,
  HighlightOff,
  ArrowBack,
} from "@mui/icons-material";
import api from "../services/api";
import OrderPayment from "../components/OrderPayment";
import Navbar from "../components/Navbar";
import { Head, router, usePage } from "@inertiajs/react";

const theme = createTheme({
  typography: {
    fontFamily: '"Inter", sans-serif',
  },
  palette: {
    mode: "light",
    primary: {
      main: "#30468b",
      light: "#041f6aff",
      dark: "#040c66ff",
    },
    background: {
      default: "#ecf0f7ff",
      paper: "#ffffff",
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
        },
      },
    },
  },
});

export default function DashboardOrders({
  initialOrders = [],
  initialCartCount = 0,
}) {
  const { auth } = usePage().props;
  const user = auth?.user || { name: "Guest" };

  const [orders, setOrders] = useState(initialOrders);
  const [expanded, setExpanded] = useState(null);
  const [tabValue, setTabValue] = useState("Pending");
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [errorNotif, setErrorNotif] = useState({
    open: false,
    message: "",
  });
  const [notif, setNotif] = useState({
    open: false,
    message: "",
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [cartCount, setCartCount] = useState(initialCartCount);
  const [openCart, setOpenCart] = useState(false);

  const prevStatusesRef = useRef(
    Object.fromEntries((initialOrders || []).map((o) => [o.id, o.status]))
  );

  useEffect(() => {
    if (user?.role === "admin") {
      router.visit("/dashboard/menu");
    }
  }, [user?.role]);

  const handleAuthNav = (type) => {
    if (type === "login") {
      router.visit("/login");
    } else if (type === "register") {
      router.visit("/register");
    }
  };

  useEffect(() => {
    let fetching = false;
    let lastFetch = 0;
    let paymentIndex = 0;
    let active = true;
    const fetchOrders = async () => {
      if (!active || fetching || document.hidden || Date.now() - lastFetch < 5000) return;
      fetching = true;
      lastFetch = Date.now();
      try {
        const res = await api.get("/orders");

        if (Array.isArray(res.data.data)) {
          const newOrders = res.data.data;
          const pendingOrders = newOrders.filter((order) => order.payment?.status === "pending");
          if (pendingOrders.length) {
            const order = pendingOrders[paymentIndex++ % pendingOrders.length];
            try {
              const { data } = await api.post(`/orders/${order.id}/payment/refresh`);
              order.payment = data.data;
              if (["expired", "cancelled"].includes(data.data.status)) {
                order.status = "Cancelled";
              }
            } catch (error) {
              console.warn("Status Xendit akan diperiksa lagi pada pembaruan berikutnya.", error);
            }
          }
          if (!active) return;

          newOrders.forEach((order) => {
            const oldStatus = prevStatusesRef.current[order.id];
            if (oldStatus && oldStatus !== order.status) {
              setNotif({
                open: true,
                message: `Order Status for ORD-${order.id} change to: ${order.status}`,
              });
            }
          });

          setOrders(newOrders);

          const updatedStatusMap = {};
          newOrders.forEach((o) => {
            updatedStatusMap[o.id] = o.status;
          });
          prevStatusesRef.current = updatedStatusMap;
        }
      } catch (err) {
        console.error("Gagal fetch orders:", err);
      } finally {
        fetching = false;
      }
    };

    fetchOrders();
    const interval = setInterval(fetchOrders, 10000);
    window.addEventListener("focus", fetchOrders);
    document.addEventListener("visibilitychange", fetchOrders);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("focus", fetchOrders);
      document.removeEventListener("visibilitychange", fetchOrders);
    };
  }, []);

  const handleExpand = (id) => {
    setExpanded(expanded === id ? null : id);
  };

  const handleStatusMenuOpen = (event, order) => {
    setAnchorEl(event.currentTarget);
    setSelectedOrder(order);
  };

  const handleStatusMenuClose = () => {
    setAnchorEl(null);
    setSelectedOrder(null);
  };

  const handleStatusChange = async () => {
    if (!selectedOrder) return;

    try {
      const res = await api.patch(`/orders/${selectedOrder.id}`, {});
      const updatedStatus =
        res.data?.data?.status || "Request Cancellation";

      setOrders((prev) =>
        prev.map((o) =>
          o.id === selectedOrder.id ? { ...o, ...res.data.data, status: updatedStatus } : o
        )
      );

      handleStatusMenuClose();
    } catch (error) {
      setErrorNotif({
        open: true,
        message: error.response?.data?.message || "Cannot Cancel Order!",
      });
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (
      tabValue === "Pending" &&
      order.status.toLowerCase() === "request cancellation"
    ) {
      return true;
    }
    return order.status.toLowerCase() === tabValue.toLowerCase();
  });

  const getStatusConfig = (status) => {
    const configs = {
      pending: {
        label: "Menunggu",
        color: "#ff9800",
        bgcolor: alpha("#ff9800", 0.1),
        icon: Schedule,
      },
      "request cancellation": {
        label: "Minta dibatalkan",
        color: "#f44336",
        bgcolor: alpha("#f44336", 0.1),
        icon: HighlightOff,
      },
      processing: {
        label: "Diproses",
        color: "#2196f3",
        bgcolor: alpha("#2196f3", 0.1),
        icon: LocalShipping,
      },
      completed: {
        label: "Selesai",
        color: "#4caf50",
        bgcolor: alpha("#4caf50", 0.1),
        icon: CheckCircle,
      },
      cancelled: {
        label: "Dibatalkan",
        color: "#ff0000ff",
        bgcolor: alpha("#cb0808ff", 0.1),
        icon: HighlightOff,
      },
    };
    return configs[status.toLowerCase()] || configs.pending;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(date);
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  return (
    <ThemeProvider theme={theme}>
      <Head title="Pesanan saya" />
      <Box
        sx={{
          p: { xs: 2, sm: 3 },
          width: "100%",
          boxSizing: "border-box",
          bgcolor: "#f8f9fa",
          minHeight: "100vh",
        }}
      >
        <Navbar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          cartCount={cartCount}
          setCartCount={setCartCount}
          openCart={openCart}
          setOpenCart={setOpenCart}
          handleAuthNav={handleAuthNav}
        />
        {/* Header */}
        <Box sx={{ mb: 4, mt: 10 }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => router.visit("/")}
            sx={{ mb: 2, ml: -1, textTransform: "none", fontWeight: 600 }}
          >
            Kembali ke menu
          </Button>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              mb: 1,
              fontFamily: "Inter, sans-serif",
              color: "#30468b",
              fontSize: { xs: "1.75rem", sm: "2.125rem" },
            }}
          >
            Pesanan saya
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontFamily: "Inter, sans-serif" }}
          >
            Pantau status dan pembayaran pesananmu di sini.
          </Typography>
        </Box>

        {/* Tabs */}
        <Paper
          elevation={0}
          sx={{
            mb: 3,
            borderRadius: 3,
            overflow: "hidden",
            border: "1px solid",
            borderColor: alpha("#000", 0.08),
          }}
        >
          <Tabs
            value={tabValue}
            onChange={(e, val) => setTabValue(val)}
            textColor="primary"
            indicatorColor="primary"
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{
              "& .MuiTab-root": {
                fontWeight: 600,
                fontFamily: "Inter, sans-serif",
                textTransform: "none",
                fontSize: "15px",
                minHeight: 56,
                transition: "all 0.3s ease",
                "&:hover": {
                  bgcolor: alpha("#2196f3", 0.04),
                },
              },
              "& .Mui-selected": {
                color: "#2196f3",
              },
              "& .MuiTabs-indicator": {
                height: 3,
                borderRadius: "3px 3px 0 0",
              },
            }}
          >
            <Tab
              icon={<Schedule sx={{ fontSize: 20, mb: 0.5 }} />}
              iconPosition="start"
              label="Menunggu"
              value="Pending"
            />
            <Tab
              icon={<LocalShipping sx={{ fontSize: 20, mb: 0.5 }} />}
              iconPosition="start"
              label="Diproses"
              value="Processing"
            />
            <Tab
              icon={<CheckCircle sx={{ fontSize: 20, mb: 0.5 }} />}
              iconPosition="start"
              label="Selesai"
              value="Completed"
            />
            <Tab
              icon={<HighlightOff sx={{ fontSize: 20, mb: 0.5 }} />}
              iconPosition="start"
              label="Dibatalkan"
              value="Cancelled"
            />
          </Tabs>
        </Paper>

        {/* Order List */}
        <Fade in timeout={400}>
          <Box>
            {filteredOrders.length === 0 ? (
              <Paper
                sx={{
                  p: 6,
                  textAlign: "center",
                  borderRadius: 3,
                  border: "1px dashed",
                  borderColor: alpha("#000", 0.12),
                }}
              >
                <ShoppingBag
                  sx={{ fontSize: 64, color: "text.disabled", mb: 2 }}
                />
                <Typography
                  variant="h6"
                  color="text.secondary"
                  sx={{ fontFamily: "Inter, sans-serif" }}
                >
                  Belum ada pesanan {({ Pending: "menunggu", Processing: "diproses", Completed: "selesai", Cancelled: "dibatalkan" })[tabValue] || ""}
                </Typography>
                <Button variant="contained" sx={{ mt: 3, textTransform: "none" }} onClick={() => router.visit("/")}>
                  Lihat menu
                </Button>
              </Paper>
            ) : (
              filteredOrders.map((order) => {
                const statusConfig = getStatusConfig(order.status);
                const StatusIcon = statusConfig.icon;

                return (
                  <Card
                    key={order.id}
                    sx={{
                      mb: 2,
                      borderRadius: 3,
                      border: "1px solid",
                      borderColor: alpha("#000", 0.08),
                      transition: "all 0.3s ease",
                      overflow: "hidden",
                      "&:hover": {
                        boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                        transform: "translateY(-2px)",
                        borderColor: alpha(statusConfig.color, 0.3),
                      },
                    }}
                  >
                    <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                      <Box
                        display="flex"
                        alignItems="center"
                        justifyContent="space-between"
                        sx={{ cursor: "pointer", flexWrap: "wrap", rowGap: 2, columnGap: 2 }}
                        onClick={() => handleExpand(order.id)}
                      >
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 2 }}
                        >
                          <Avatar
                            sx={{
                              bgcolor: statusConfig.bgcolor,
                              width: 48,
                              height: 48,
                            }}
                          >
                            <StatusIcon sx={{ color: statusConfig.color }} />
                          </Avatar>
                          <Box>
                            <Typography
                              variant="h6"
                              sx={{
                                fontWeight: 700,
                                fontFamily: "Inter, sans-serif",
                                mb: 0.5,
                              }}
                            >
                              Order #{order.id}
                            </Typography>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 2,
                                flexWrap: "wrap",
                              }}
                            >
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 0.5,
                                }}
                              >
                                <Person
                                  sx={{ fontSize: 16, color: "text.secondary" }}
                                />
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  sx={{ fontFamily: "Inter, sans-serif" }}
                                >
                                  {user.name || "Tanpa Nama"}
                                </Typography>
                              </Box>
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 0.5,
                                }}
                              >
                                <CalendarToday
                                  sx={{ fontSize: 14, color: "text.secondary" }}
                                />
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  sx={{ fontFamily: "Inter, sans-serif" }}
                                >
                                  {formatDate(order.created_at)}
                                </Typography>
                              </Box>
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 0.5,
                                }}
                              >
                                <AccessTime
                                  sx={{ fontSize: 14, color: "text.secondary" }}
                                />
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  sx={{ fontFamily: "Inter, sans-serif" }}
                                >
                                  {formatTime(order.created_at)}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                        </Box>

                        <Stack
                          direction="row"
                          spacing={1.5}
                          alignItems="center"
                          sx={{ ml: { xs: 0, sm: "auto" }, width: { xs: "100%", sm: "auto" }, justifyContent: { xs: "space-between", sm: "flex-end" } }}
                        >
                          <Box sx={{ textAlign: "right" }}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{ fontFamily: "Inter, sans-serif" }}
                            >
                              Total
                            </Typography>
                            <Typography
                              variant="h6"
                              sx={{
                                fontWeight: 700,
                                whiteSpace: "nowrap",
                                color: statusConfig.color,
                                fontFamily: "Inter, sans-serif",
                              }}
                            >
                              Rp {order.total_price.toLocaleString("id-ID")}
                            </Typography>
                          </Box>

                          <Chip
                            icon={<StatusIcon sx={{ fontSize: 18 }} />}
                            label={statusConfig.label}
                            sx={{
                              bgcolor: statusConfig.bgcolor,
                              color: statusConfig.color,
                              fontWeight: 600,
                              fontFamily: "Inter, sans-serif",
                              border: `1px solid ${alpha(
                                statusConfig.color,
                                0.3
                              )}`,
                              "& .MuiChip-icon": {
                                color: statusConfig.color,
                              },
                            }}
                          />

                          <IconButton
                            aria-label={`Batalkan order #${order.id}`}
                            disabled={(order.payment && order.payment.status !== "pending") || order.status !== "Pending"}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStatusMenuOpen(e, order);
                            }}
                            sx={{
                              bgcolor: alpha("#000", 0.04),
                              "&:hover": { bgcolor: alpha("#000", 0.08) },
                            }}
                          >
                            <MoreVert fontSize="small" />
                          </IconButton>

                          <IconButton
                            aria-label={expanded === order.id ? `Tutup detail order #${order.id}` : `Lihat detail order #${order.id}`}
                            aria-expanded={expanded === order.id}
                            sx={{
                              bgcolor: alpha("#000", 0.04),
                              transition: "all 0.3s ease",
                              "&:hover": { bgcolor: alpha("#000", 0.08) },
                            }}
                          >
                            <ExpandMore
                              sx={{
                                transform:
                                  expanded === order.id
                                    ? "rotate(180deg)"
                                    : "rotate(0deg)",
                                transition: "transform 0.3s ease",
                              }}
                            />
                          </IconButton>
                        </Stack>
                      </Box>

                      <OrderPayment order={order} customer onRefresh={(payment) =>
                        setOrders((prev) => prev.map((row) => row.id === order.id
                          ? { ...row, payment, status: ["expired", "cancelled"].includes(payment.status) ? "Cancelled" : row.status }
                          : row))}
                      />
                      <Collapse in={expanded === order.id} timeout="auto">
                        <Divider sx={{ my: 2.5 }} />

                        <Box
                          sx={{
                            bgcolor: alpha("#000", 0.02),
                            borderRadius: 2,
                            p: 2,
                          }}
                        >
                          <Typography
                            variant="subtitle2"
                            sx={{
                              mb: 2,
                              fontWeight: 600,
                              fontFamily: "Inter, sans-serif",
                              color: "text.secondary",
                            }}
                          >
                            Items Pesanan ({order.menus?.length || 0})
                          </Typography>

                          <Stack spacing={1.5}>
                            {order.menus?.map((menu, i) => (
                              <Box
                                key={i}
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 2,
                                  p: 1.5,
                                  bgcolor: "white",
                                  borderRadius: 2,
                                  transition: "all 0.2s ease",
                                  "&:hover": {
                                    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                                  },
                                }}
                              >
                                <Avatar
                                  src={menu.image_url}
                                  alt={menu.name}
                                  variant="rounded"
                                  sx={{
                                    width: 60,
                                    height: 60,
                                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                                  }}
                                />
                                <Box sx={{ flex: 1 }}>
                                  <Typography
                                    sx={{
                                      fontWeight: 600,
                                      fontFamily: "Inter, sans-serif",
                                      mb: 0.5,
                                    }}
                                  >
                                    {menu.name}
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ fontFamily: "Inter, sans-serif" }}
                                  >
                                    {menu.pivot?.quantity}x @ Rp{" "}
                                    {menu.pivot?.unit_price.toLocaleString(
                                      "id-ID"
                                    )}
                                  </Typography>
                                </Box>
                                <Typography
                                  sx={{
                                    fontWeight: 700,
                                    fontFamily: "Inter, sans-serif",
                                    color: statusConfig.color,
                                  }}
                                >
                                  Rp{" "}
                                  {menu.pivot?.subtotal_price.toLocaleString(
                                    "id-ID"
                                  )}
                                </Typography>
                              </Box>
                            ))}
                          </Stack>
                        </Box>
                      </Collapse>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </Box>
        </Fade>

        {/* Status Change Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleStatusMenuClose}
          PaperProps={{
            sx: {
              borderRadius: 2,
              mt: 1,
              minWidth: 180,
              boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
            },
          }}
        >
          <MenuItem
            onClick={handleStatusChange}
            sx={{
              fontFamily: "Inter, sans-serif",
              "&:hover": { bgcolor: alpha("#990404ff", 0.08) },
            }}
          >
            <Schedule sx={{ mr: 1.5, fontSize: 20, color: "#b00710ff" }} />
            Batalkan pesanan
          </MenuItem>
        </Menu>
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

        <Snackbar
          open={notif.open}
          autoHideDuration={4000}
          onClose={() => setNotif({ ...notif, open: false })}
          anchorOrigin={{ vertical: "top", horizontal: "center" }}
        >
          <Alert
            onClose={() => setNotif({ ...notif, open: false })}
            severity="info"
            variant="filled"
            sx={{ width: "100%" }}
          >
            {notif.message}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}

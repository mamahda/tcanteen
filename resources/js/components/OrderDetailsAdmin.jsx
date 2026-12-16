import React, { useState, useEffect } from "react";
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
} from "@mui/material";
import {
  ExpandMore,
  MoreVert,
  Schedule,
  FastfoodRounded,
  CheckCircle,
  Person,
  CalendarToday,
  AccessTime,
  ShoppingBag,
  CancelRounded,
} from "@mui/icons-material";
import api from "../services/api";
import OrderPayment from "./OrderPayment";

export default function DashboardOrders({ initialOrders = [] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [expanded, setExpanded] = useState(null);
  const [tabValue, setTabValue] = useState("Pending");
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const updateStatus = async (order_id, order_status) => {
    try {
      const { data } = await api.patch(`/admin/orders/${order_id}`, {
        status: order_status,
      });
      setOrders((prev) => prev.map((o) => o.id === order_id ? { ...o, status: data.data.status } : o));
    } catch (err) {
      alert(err.response?.data?.message || "Gagal mengupdate status pesanan");
    }
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get("/admin/orders");
        if (Array.isArray(res.data.data)) setOrders(res.data.data);
      } catch (err) {
        console.error("Gagal fetch orders:", err);
      }
    };
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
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

  const handleStatusChange = (newStatus) => {
    if (!selectedOrder) return;
    const orderId = selectedOrder.id;
    handleStatusMenuClose();
    updateStatus(orderId, newStatus);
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
        icon: CancelRounded,
      },
      processing: {
        label: "Diproses",
        color: "#2196f3",
        bgcolor: alpha("#2196f3", 0.1),
        icon: FastfoodRounded,
      },
      completed: {
        label: "Selesai",
        color: "#4caf50",
        bgcolor: alpha("#4caf50", 0.1),
        icon: CheckCircle,
      },
      cancelled: {
        label: "Dibatalkan",
        color: "#eb0606ff",
        bgcolor: alpha("#c20505ff", 0.1),
        icon: CancelRounded,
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
    <Box
      sx={{
        p: { xs: 0, sm: 1, md: 3 },
        width: "100%",
        maxWidth: "1175px",
        boxSizing: "border-box",
        bgcolor: "#f8f9fa",
        minHeight: "100vh",
      }}
    >
      {/* Header */}
      <Box sx={{ mb: 4 }}>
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
          Pesanan masuk
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ fontFamily: "Inter, sans-serif" }}
        >
          Ubah status pesanan pelanggan dari sini.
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
            icon={<FastfoodRounded sx={{ fontSize: 20, mb: 0.5 }} />}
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
            icon={<CancelRounded sx={{ fontSize: 20, mb: 0.5 }} />}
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
                                {order.user?.name || "Tanpa Nama"}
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

                      <Stack direction="row" spacing={1.5} alignItems="center"
                        sx={{ ml: { xs: 0, sm: "auto" }, width: { xs: "100%", sm: "auto" }, justifyContent: { xs: "space-between", sm: "flex-end" } }}>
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
                          aria-label={`Ubah status order #${order.id}`}
                          disabled={order.payment && (order.payment.status !== "paid" || order.status === "Completed")}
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

                    <OrderPayment order={order} onRefresh={(payment) =>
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
          disabled={Boolean(selectedOrder?.payment)}
          onClick={() => handleStatusChange("Pending")}
          sx={{
            fontFamily: "Inter, sans-serif",
            "&:hover": { bgcolor: alpha("#ff9800", 0.08) },
          }}
        >
          <Schedule sx={{ mr: 1.5, fontSize: 20, color: "#ff9800" }} />
          Pending
        </MenuItem>
        <MenuItem
          disabled={Boolean(selectedOrder?.payment) && selectedOrder.status !== "Pending"}
          onClick={() => handleStatusChange("Processing")}
          sx={{
            fontFamily: "Inter, sans-serif",
            "&:hover": { bgcolor: alpha("#2196f3", 0.08) },
          }}
        >
          <FastfoodRounded sx={{ mr: 1.5, fontSize: 20, color: "#2196f3" }} />
          Processing
        </MenuItem>
        <MenuItem
          disabled={Boolean(selectedOrder?.payment) && selectedOrder.status !== "Processing"}
          onClick={() => handleStatusChange("Completed")}
          sx={{
            fontFamily: "Inter, sans-serif",
            "&:hover": { bgcolor: alpha("#4caf50", 0.08) },
          }}
        >
          <CheckCircle sx={{ mr: 1.5, fontSize: 20, color: "#4caf50" }} />
          Completed
        </MenuItem>
        <MenuItem
          disabled={Boolean(selectedOrder?.payment)}
          onClick={() => handleStatusChange("Cancelled")}
          sx={{
            fontFamily: "Inter, sans-serif",
            "&:hover": { bgcolor: alpha("#eb0606ff", 0.08) },
          }}
        >
          <CancelRounded sx={{ mr: 1.5, fontSize: 20, color: "#eb0606ff" }} />
          Cancelled
        </MenuItem>
      </Menu>
    </Box>
  );
}

import React, { useState } from "react";
import { Box, IconButton, Typography, useTheme, useMediaQuery } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import Sidebar from "../components/Sidebar";

export default function MainLayout({ children }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [openSidebar, setOpenSidebar] = useState(false);

  const handleSidebarToggle = () => {
    setOpenSidebar(!openSidebar);
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", overflow: "hidden" }}>
      <Sidebar
        open={openSidebar}
        onClose={() => setOpenSidebar(false)}
        variant={isMobile ? "temporary" : "permanent"}
      />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          backgroundColor: "#f9f9f9",
          minHeight: "100vh",
          p: { xs: 2, sm: 3, md: 4 },
          position: "relative",
        }}
      >
        {isMobile && (
          <Box
            sx={{
              position: "sticky",
              top: 0,
              zIndex: 1100,
              display: "flex",
              alignItems: "center",
              gap: 1,
              mx: { xs: -2, sm: -3 },
              mt: { xs: -2, sm: -3 },
              mb: 2,
              px: 1,
              py: 1,
              bgcolor: "white",
              borderBottom: "1px solid rgba(0,0,0,0.08)",
            }}
          >
            <IconButton aria-label="Buka menu admin" onClick={handleSidebarToggle}>
              <MenuIcon />
            </IconButton>
            <Typography sx={{ fontWeight: 700, color: "#30468b" }}>TCanteen Admin</Typography>
          </Box>
        )}

        {children}
      </Box>
    </Box>
  );
}

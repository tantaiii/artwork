// src/Components/Admin/NavigationAd.jsx
import * as React from "react";
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Snackbar,
  Alert,
  Box,
  Typography,
  Avatar,
  Chip,
  IconButton,
  Tooltip,
  Divider,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import BarChartIcon from "@mui/icons-material/BarChart";
import LogoutIcon from "@mui/icons-material/Logout";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import CircularProgress from "@mui/material/CircularProgress";
import { Link, useLocation } from "react-router-dom";
import { generateAdminReport } from "./ExportPDF.tsx";
import { useAuth } from "../../secure/AuthContext.tsx";

const DRAWER_WIDTH = 260;

function AdminNavbar() {
  const { user, accessToken, isLoading, logout } = useAuth();
  const location = useLocation();
  const [exporting, setExporting] = React.useState(false);
  const [snackbar, setSnackbar] = React.useState({
    open: false,
    message: "",
    severity: "success",
  });

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const handleExport = async () => {
    if (isLoading) {
      setSnackbar({
        open: true,
        message: "Loading authentication...",
        severity: "warning",
      });
      return;
    }

    if (!accessToken) {
      setSnackbar({
        open: true,
        message: "Please login to export report",
        severity: "error",
      });
      return;
    }

    setExporting(true);
    try {
      await generateAdminReport(accessToken);
      setSnackbar({
        open: true,
        message: "Report generated successfully!",
        severity: "success",
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.message || "Failed to generate report",
        severity: "error",
      });
    } finally {
      setExporting(false);
    }
  };

  const navItems = [
    {
      title: "Dashboard",
      path: "/admin",
      icon: <DashboardIcon sx={{ fontSize: 22 }} />,
      exact: true,
    },
    {
      title: "Users Management",
      path: "/admin/listuser",
      icon: <PeopleIcon sx={{ fontSize: 22 }} />,
    },
    {
      title: "Reports",
      path: "/admin/report",
      icon: <ErrorOutlineIcon sx={{ fontSize: 22 }} />,
    },
    {
      title: "Withdrawals",
      path: "/admin/withdraw-management",
      icon: <AccountBalanceWalletIcon sx={{ fontSize: 22 }} />,
    },
    {
      title: "Activity & Logs",
      path: "/admin/activity",
      icon: <BarChartIcon sx={{ fontSize: 22 }} />,
    },
    {
      title: "Upgrade Requests",
      path: "/admin/request-upgrade",
      icon: <AutoAwesomeIcon sx={{ fontSize: 22 }} />,
    },
  ];

  const isCurrentActive = (item) => {
    if (item.exact) {
      return (
        location.pathname === "/admin" ||
        location.pathname === "/admin/"
      );
    }
    return location.pathname.startsWith(item.path);
  };

  return (
    <>
      <Drawer
        variant="permanent"
        anchor="left"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            boxSizing: "border-box",
            bgcolor: "#0f172a",
            color: "#f8fafc",
            borderRight: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            flexDirection: "column",
            overflowX: "hidden",
            boxShadow: "4px 0 24px rgba(0, 0, 0, 0.15)",
          },
        }}
      >
        {/* Brand Header */}
        <Box
          sx={{
            px: 2.5,
            py: 2.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid rgba(255, 255, 255, 0.07)",
          }}
        >
          <Box
            component="img"
            src="/sliderImages/icon_demo.png"
            alt="ArtHub Logo"
            sx={{
              height: 36,
              width: "auto",
              maxWidth: 130,
              objectFit: "contain",
            }}
          />
          <Chip
            label="ADMIN"
            size="small"
            sx={{
              height: 20,
              fontSize: "0.625rem",
              fontWeight: 700,
              bgcolor: "rgba(59, 130, 246, 0.2)",
              color: "#60a5fa",
              border: "1px solid rgba(59, 130, 246, 0.4)",
            }}
          />
        </Box>

        {/* Navigation Menu */}
        <Box sx={{ flexGrow: 1, py: 2, px: 1.5, overflowY: "auto" }}>
          <Typography
            variant="caption"
            sx={{
              px: 1.5,
              py: 1,
              display: "block",
              color: "#64748b",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              fontSize: "0.7rem",
            }}
          >
            Management
          </Typography>

          <List sx={{ p: 0 }}>
            {navItems.map((item) => {
              const active = isCurrentActive(item);
              return (
                <ListItemButton
                  key={item.title}
                  component={Link}
                  to={item.path}
                  sx={{
                    borderRadius: "10px",
                    mb: 0.8,
                    py: 1.2,
                    px: 1.8,
                    color: active ? "#ffffff" : "#94a3b8",
                    bgcolor: active
                      ? "rgba(59, 130, 246, 0.16)"
                      : "transparent",
                    borderLeft: active
                      ? "4px solid #3b82f6"
                      : "4px solid transparent",
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      bgcolor: active
                        ? "rgba(59, 130, 246, 0.25)"
                        : "rgba(255, 255, 255, 0.05)",
                      color: "#f8fafc",
                      transform: "translateX(3px)",
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 38,
                      color: active ? "#60a5fa" : "#64748b",
                      transition: "color 0.2s",
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.title}
                    primaryTypographyProps={{
                      fontSize: "0.9rem",
                      fontWeight: active ? 600 : 500,
                      letterSpacing: 0.2,
                    }}
                  />
                </ListItemButton>
              );
            })}
          </List>

          <Divider
            sx={{ my: 2, borderColor: "rgba(255, 255, 255, 0.06)" }}
          />

          <Typography
            variant="caption"
            sx={{
              px: 1.5,
              py: 0.5,
              display: "block",
              color: "#64748b",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              fontSize: "0.7rem",
            }}
          >
            Quick Actions
          </Typography>

          {/* Export Report Action */}
          <ListItemButton
            onClick={handleExport}
            disabled={exporting}
            sx={{
              borderRadius: "10px",
              py: 1.2,
              px: 1.8,
              color: "#cbd5e1",
              transition: "all 0.2s",
              "&:hover": {
                bgcolor: "rgba(59, 130, 246, 0.15)",
                color: "#93c5fd",
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 38, color: "#94a3b8" }}>
              {exporting ? (
                <CircularProgress size={20} sx={{ color: "#3b82f6" }} />
              ) : (
                <FileDownloadIcon sx={{ fontSize: 22 }} />
              )}
            </ListItemIcon>
            <ListItemText
              primary={exporting ? "Generating PDF..." : "Export Report"}
              primaryTypographyProps={{
                fontSize: "0.9rem",
                fontWeight: 500,
              }}
            />
          </ListItemButton>
        </Box>

        {/* User Admin Footer Card */}
        <Box
          sx={{
            p: 2,
            borderTop: "1px solid rgba(255, 255, 255, 0.07)",
            bgcolor: "rgba(15, 23, 42, 0.95)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
            <Avatar
              src={user?.profilePicture}
              alt={user?.username || "Admin"}
              sx={{
                width: 38,
                height: 38,
                bgcolor: "#2563eb",
                fontSize: "0.95rem",
                fontWeight: 700,
                border: "2px solid rgba(255, 255, 255, 0.1)",
              }}
            >
              {(user?.firstName?.[0] || user?.username?.[0] || "A").toUpperCase()}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="body2"
                noWrap
                sx={{
                  color: "#f8fafc",
                  fontWeight: 600,
                  fontSize: "0.85rem",
                }}
              >
                {user?.firstName ? `${user.firstName} ${user.lastName || ""}` : user?.username || "Admin"}
              </Typography>
              <Typography
                variant="caption"
                noWrap
                sx={{
                  color: "#64748b",
                  fontSize: "0.75rem",
                  display: "block",
                }}
              >
                Super Admin
              </Typography>
            </Box>
          </Box>

          <Tooltip title="Log out" arrow>
            <IconButton
              onClick={logout}
              size="small"
              sx={{
                color: "#94a3b8",
                p: 1,
                borderRadius: "8px",
                "&:hover": {
                  bgcolor: "rgba(239, 68, 68, 0.15)",
                  color: "#f87171",
                },
              }}
            >
              <LogoutIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Drawer>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ borderRadius: "10px", boxShadow: "0 8px 16px rgba(0,0,0,0.15)" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}

export default AdminNavbar;

import React from "react";
import { Route, Routes, Outlet, useLocation, Link as RouterLink } from "react-router-dom";
import { Box, Typography, Button, Breadcrumbs, Link } from "@mui/material";
import LaunchIcon from "@mui/icons-material/Launch";
import Admin from "./Admin.tsx";
import AdminNavbar from "./NavigationAd";
import ListUser from "./ListUser";
import Report from "./Report";
import ManageOrders from "./ManageOrders.tsx";
import Activity from "./Activity.tsx";
import RequestToUpgrade from "./RequestToUpgrade.tsx";
import WithdrawManagement from "./WithdrawManagement.tsx";
import { ExportPDF } from "./ExportPDF.tsx";

const getPageTitle = (pathname) => {
  if (pathname === "/admin" || pathname === "/admin/") return "Dashboard Overview";
  if (pathname.includes("listuser")) return "User Management";
  if (pathname.includes("report")) return "Reports Management";
  if (pathname.includes("withdraw-management")) return "Withdrawal Requests";
  if (pathname.includes("activity")) return "Activity & Transaction Logs";
  if (pathname.includes("request-upgrade")) return "Creator Upgrade Requests";
  if (pathname.includes("manageorders")) return "Orders Management";
  return "Admin Console";
};

export default function RouterAdmin() {
  const location = useLocation();
  const title = getPageTitle(location.pathname);

  // Format today's date
  const todayFormatted = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date());

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#f8fafc" }}>
      <ExportPDF />
      <AdminNavbar />

      {/* Main Content Area beside docked sidebar */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          bgcolor: "#f8fafc",
        }}
      >
        {/* Top Header Bar */}
        <Box
          sx={{
            py: 2,
            px: { xs: 2.5, md: 4 },
            bgcolor: "#ffffff",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.05)",
            position: "sticky",
            top: 0,
            zIndex: 10,
          }}
        >
          <Box>
            <Breadcrumbs
              aria-label="breadcrumb"
              sx={{ fontSize: "0.8rem", color: "#64748b", mb: 0.3 }}
            >
              <Link
                component={RouterLink}
                to="/admin"
                underline="hover"
                color="inherit"
              >
                Admin
              </Link>
              <Typography color="text.primary" sx={{ fontSize: "0.8rem", fontWeight: 600 }}>
                {title}
              </Typography>
            </Breadcrumbs>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                color: "#0f172a",
                letterSpacing: "-0.02em",
                fontSize: { xs: "1.2rem", md: "1.45rem" },
              }}
            >
              {title}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Typography
              variant="body2"
              sx={{
                display: { xs: "none", sm: "block" },
                color: "#64748b",
                fontWeight: 500,
                fontSize: "0.85rem",
              }}
            >
              📅 {todayFormatted}
            </Typography>

            <Button
              component={RouterLink}
              to="/"
              variant="outlined"
              size="small"
              endIcon={<LaunchIcon sx={{ fontSize: 16 }} />}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                borderRadius: "8px",
                borderColor: "#cbd5e1",
                color: "#334155",
                bgcolor: "#ffffff",
                boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                "&:hover": {
                  bgcolor: "#f1f5f9",
                  borderColor: "#94a3b8",
                },
              }}
            >
              View Main Site
            </Button>
          </Box>
        </Box>

        {/* Dynamic Page Content */}
        <Box sx={{ p: { xs: 2.5, md: 4 }, flexGrow: 1 }}>
          <Routes>
            <Route path={`/`} element={<Admin />} />
            <Route path={`listuser`} element={<ListUser />} />
            <Route path={`report`} element={<Report />} />
            <Route path={`request-upgrade`} element={<RequestToUpgrade />} />
            <Route path={`manageorders`} element={<ManageOrders />} />
            <Route path={`withdraw-management`} element={<WithdrawManagement />} />
            <Route path={`activity`} element={<Activity />} />
          </Routes>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}

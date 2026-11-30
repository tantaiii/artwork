import React, { useEffect, useState } from "react";
import {
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Paper,
  Avatar,
  CircularProgress,
  Chip,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Tooltip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import LockIcon from "@mui/icons-material/Lock";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import BlockIcon from "@mui/icons-material/Block";

import { UserGetAPI } from "../../API/UserAPI/GET.tsx";
import { AdminGetAPI } from "../../API/AdminAPI/GET.tsx";
import { AdminPutAPI } from "../../API/AdminAPI/PUT.tsx";

export default function TableListUser() {
  const { getUserByIdUrl } = UserGetAPI();
  const { getAllUsers } = AdminGetAPI();
  const { lockUserAccount: lockAccountUrl, unlockUserAccount: unlockAccountUrl } = AdminPutAPI();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  const fetchUsersWithInfo = async () => {
    setLoading(true);
    try {
      const rawList = await getAllUsers();
      let userList = Array.isArray(rawList)
        ? rawList
        : rawList?.data ?? rawList?.users ?? rawList?.items ?? [];
      if (!Array.isArray(userList)) {
        userList = [];
      }

      const usersWithInfo = await Promise.all(
        userList.map(async (user) => {
          try {
            const userId = user.userId ?? user._id ?? user.id ?? user.accountID;
            const raw = await getUserByIdUrl(userId);
            const userInfo = raw?.data ?? raw;

            return {
              ...user,
              userId: userId,
              firstName: userInfo?.firstName ?? user.firstName ?? "",
              lastName: userInfo?.lastName ?? user.lastName ?? "",
              profilePicture: userInfo?.profilePicture ?? user.profilePicture ?? "",
              lastLogin: userInfo?.lastLogin ?? user.lastLogin ?? "",
              isActive: typeof user.isActive !== "undefined" ? user.isActive : true,
            };
          } catch (error) {
            return {
              ...user,
              userId: user.userId ?? user._id ?? user.id ?? user.accountID,
              firstName: user.firstName ?? "",
              lastName: user.lastName ?? "",
              profilePicture: user.profilePicture ?? "",
              lastLogin: user.lastLogin ?? "",
              isActive: typeof user.isActive !== "undefined" ? user.isActive : true,
            };
          }
        })
      );

      setUsers(usersWithInfo);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsersWithInfo();
  }, []);

  const handleUserClick = (userId) => {
    const idToUse = userId ?? "";
    const url = `${window.location.origin}/characters/profile/${encodeURIComponent(idToUse)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const showConfirmDialog = (action, params) => {
    setConfirmAction({ action, params });
    setDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;

    try {
      if (confirmAction.action === "lock") {
        await lockAccountUrl(confirmAction.params.user);
      } else {
        await unlockAccountUrl(confirmAction.params.user);
      }
      await fetchUsersWithInfo();
    } catch (error) {
      console.error("Action error:", error);
    }
    setDialogOpen(false);
    setConfirmAction(null);
  };

  // Filtered users
  const filteredUsers = users.filter((user) => {
    const fullName = `${user.firstName ?? ""} ${user.lastName ?? ""}`.toLowerCase();
    const username = (user.userName || user.username || "").toLowerCase();
    const email = (user.email || "").toLowerCase();
    const phone = (user.phoneNumber || "").toLowerCase();
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      fullName.includes(search) ||
      username.includes(search) ||
      email.includes(search) ||
      phone.includes(search);

    if (!matchesSearch) return false;

    if (statusFilter === "active") return user.isActive === true;
    if (statusFilter === "locked") return user.isActive === false;
    return true;
  });

  const totalUsers = users.length;
  const activeCount = users.filter((u) => u.isActive).length;
  const lockedCount = users.filter((u) => !u.isActive).length;

  return (
    <Box sx={{ width: "100%", maxWidth: 1400, mx: "auto" }}>
      {/* Top Header & Metrics Bar */}
      <Box
        sx={{
          mb: 3,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: "#0f172a", mb: 0.5 }}>
            User Accounts Directory
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748b" }}>
            Search, filter, inspect details, and manage account statuses across the platform.
          </Typography>
        </Box>

        {/* Quick Filter Badges */}
        <Box sx={{ display: "flex", gap: 1 }}>
          <Chip
            icon={<PeopleAltIcon sx={{ fontSize: "16px !important" }} />}
            label={`All: ${totalUsers}`}
            onClick={() => setStatusFilter("all")}
            clickable
            sx={{
              fontWeight: 600,
              bgcolor: statusFilter === "all" ? "#0f172a" : "#ffffff",
              color: statusFilter === "all" ? "#ffffff" : "#475569",
              border: "1px solid #cbd5e1",
              "&:hover": { bgcolor: statusFilter === "all" ? "#1e293b" : "#f1f5f9" },
            }}
          />
          <Chip
            icon={<CheckCircleOutlineIcon sx={{ fontSize: "16px !important", color: statusFilter === "active" ? "#ffffff" : "#10b981" }} />}
            label={`Active: ${activeCount}`}
            onClick={() => setStatusFilter("active")}
            clickable
            sx={{
              fontWeight: 600,
              bgcolor: statusFilter === "active" ? "#10b981" : "#ffffff",
              color: statusFilter === "active" ? "#ffffff" : "#047857",
              border: "1px solid #a7f3d0",
              "&:hover": { bgcolor: statusFilter === "active" ? "#059669" : "#ecfdf5" },
            }}
          />
          <Chip
            icon={<BlockIcon sx={{ fontSize: "16px !important", color: statusFilter === "locked" ? "#ffffff" : "#ef4444" }} />}
            label={`Locked: ${lockedCount}`}
            onClick={() => setStatusFilter("locked")}
            clickable
            sx={{
              fontWeight: 600,
              bgcolor: statusFilter === "locked" ? "#ef4444" : "#ffffff",
              color: statusFilter === "locked" ? "#ffffff" : "#b91c1c",
              border: "1px solid #fecaca",
              "&:hover": { bgcolor: statusFilter === "locked" ? "#dc2626" : "#fef2f2" },
            }}
          />
        </Box>
      </Box>

      {/* Search and Filters Bar */}
      <Paper
        sx={{
          p: 2,
          mb: 3,
          borderRadius: "14px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
          display: "flex",
          gap: 2,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <TextField
          size="small"
          placeholder="Search by name, email, username or phone..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPage(0);
          }}
          sx={{
            flexGrow: 1,
            minWidth: 260,
            "& .MuiOutlinedInput-root": {
              borderRadius: "10px",
              bgcolor: "#f8fafc",
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: "#94a3b8" }} />
              </InputAdornment>
            ),
          }}
        />

        {searchTerm && (
          <Button
            size="small"
            onClick={() => setSearchTerm("")}
            sx={{ textTransform: "none", color: "#64748b" }}
          >
            Clear Search
          </Button>
        )}
      </Paper>

      {/* User Table Card */}
      <Paper
        sx={{
          borderRadius: "16px",
          overflow: "hidden",
          border: "1px solid #e2e8f0",
          boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
        }}
      >
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                <TableCell sx={{ fontWeight: 700, color: "#475569", width: 60 }}>#</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>User</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Email</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Phone</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Last Login</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }} align="center">Status</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                    <CircularProgress size={36} sx={{ color: "#3b82f6" }} />
                  </TableCell>
                </TableRow>
              ) : filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6, color: "#94a3b8" }}>
                    No users matching criteria.
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((user, index) => {
                    const userId = user.userId ?? user._id ?? user.id ?? user.accountID;
                    const rowNumber = page * rowsPerPage + index + 1;
                    const fullName = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();
                    const displayName = fullName || user.userName || user.username || "Anonymous";

                    return (
                      <TableRow
                        key={userId || index}
                        hover
                        sx={{
                          "&:last-child td, &:last-child th": { border: 0 },
                          transition: "background-color 0.15s",
                        }}
                      >
                        <TableCell sx={{ color: "#94a3b8", fontWeight: 600 }}>
                          {rowNumber}
                        </TableCell>
                        <TableCell>
                          <Box
                            onClick={() => handleUserClick(userId)}
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1.5,
                              cursor: "pointer",
                              "&:hover .user-name": { color: "#2563eb", textDecoration: "underline" },
                            }}
                          >
                            <Avatar
                              src={user.profilePicture}
                              alt={displayName}
                              sx={{
                                width: 40,
                                height: 40,
                                bgcolor: "#3b82f6",
                                fontWeight: 700,
                                fontSize: "0.95rem",
                              }}
                            >
                              {(displayName[0] || "U").toUpperCase()}
                            </Avatar>
                            <Box>
                              <Typography
                                className="user-name"
                                sx={{
                                  fontWeight: 600,
                                  color: "#0f172a",
                                  fontSize: "0.9rem",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 0.5,
                                }}
                              >
                                {displayName}
                                <OpenInNewIcon sx={{ fontSize: 13, color: "#94a3b8" }} />
                              </Typography>
                              {user.userName && user.userName !== displayName && (
                                <Typography variant="caption" sx={{ color: "#64748b" }}>
                                  @{user.userName}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ color: "#334155", fontSize: "0.875rem" }}>
                          {user.email || "—"}
                        </TableCell>
                        <TableCell sx={{ color: "#64748b", fontSize: "0.875rem" }}>
                          {user.phoneNumber || "—"}
                        </TableCell>
                        <TableCell sx={{ color: "#64748b", fontSize: "0.825rem" }}>
                          {user.lastLogin
                            ? new Intl.DateTimeFormat("en-US", {
                                dateStyle: "medium",
                                timeStyle: "short",
                              }).format(new Date(user.lastLogin))
                            : "Never"}
                        </TableCell>
                        <TableCell align="center">
                          {user.isActive ? (
                            <Chip
                              label="Active"
                              size="small"
                              sx={{
                                bgcolor: "#ecfdf5",
                                color: "#059669",
                                fontWeight: 700,
                                border: "1px solid #a7f3d0",
                              }}
                            />
                          ) : (
                            <Chip
                              label="Locked"
                              size="small"
                              sx={{
                                bgcolor: "#fef2f2",
                                color: "#dc2626",
                                fontWeight: 700,
                                border: "1px solid #fecaca",
                              }}
                            />
                          )}
                        </TableCell>
                        <TableCell align="right">
                          {user.isActive ? (
                            <Button
                              variant="outlined"
                              color="error"
                              size="small"
                              startIcon={<LockIcon sx={{ fontSize: 15 }} />}
                              onClick={() => showConfirmDialog("lock", { user: userId, name: displayName })}
                              sx={{
                                textTransform: "none",
                                borderRadius: "8px",
                                fontWeight: 600,
                                fontSize: "0.78rem",
                                borderColor: "#fecaca",
                                bgcolor: "#fff5f5",
                                "&:hover": { bgcolor: "#fee2e2", borderColor: "#f87171" },
                              }}
                            >
                              Lock
                            </Button>
                          ) : (
                            <Button
                              variant="outlined"
                              color="success"
                              size="small"
                              startIcon={<LockOpenIcon sx={{ fontSize: 15 }} />}
                              onClick={() => showConfirmDialog("unlock", { user: userId, name: displayName })}
                              sx={{
                                textTransform: "none",
                                borderRadius: "8px",
                                fontWeight: 600,
                                fontSize: "0.78rem",
                                borderColor: "#a7f3d0",
                                bgcolor: "#f0fdf4",
                                "&:hover": { bgcolor: "#dcfce7", borderColor: "#34d399" },
                              }}
                            >
                              Unlock
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        <TablePagination
          rowsPerPageOptions={[10, 20, 50]}
          component="div"
          count={filteredUsers.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          sx={{ borderTop: "1px solid #e2e8f0" }}
        />
      </Paper>

      {/* Confirmation Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        PaperProps={{ sx: { borderRadius: "16px", p: 1, maxWidth: 440 } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: "#0f172a", pb: 1 }}>
          {confirmAction?.action === "lock" ? "🔒 Lock Account Confirmation" : "🔓 Unlock Account Confirmation"}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: "#475569" }}>
            Are you sure you want to{" "}
            <strong>{confirmAction?.action === "lock" ? "lock" : "unlock"}</strong> account for user{" "}
            <strong>"{confirmAction?.params?.name || "this user"}"</strong>?
          </Typography>
          <Typography variant="caption" sx={{ color: "#94a3b8", display: "block", mt: 1.5 }}>
            {confirmAction?.action === "lock"
              ? "The user will be restricted from logging in and performing actions on ArtHub."
              : "The user will regain normal access to log in and interact on ArtHub."}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button
            onClick={() => setDialogOpen(false)}
            sx={{ textTransform: "none", color: "#64748b", fontWeight: 600 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmAction}
            variant="contained"
            color={confirmAction?.action === "lock" ? "error" : "success"}
            sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px", px: 2.5 }}
          >
            Confirm {confirmAction?.action === "lock" ? "Lock" : "Unlock"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

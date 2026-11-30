import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Menu,
  MenuItem,
  Typography,
  TextField,
  Chip,
  CircularProgress,
  IconButton,
  Tooltip,
} from "@mui/material";
import CurrencyExchangeIcon from "@mui/icons-material/CurrencyExchange";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { AdminGetAPI } from "../../API/AdminAPI/GET.tsx";
import { AdminPutAPI } from "../../API/AdminAPI/PUT.tsx";
import { format } from "date-fns";
import { WithdrawInterface } from "../../Interfaces/WithdrawInterface.ts";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`withdraw-tabpanel-${index}`}
      aria-labelledby={`withdraw-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 2.5 }}>{children}</Box>}
    </div>
  );
}

export default function WithdrawManagement() {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [selectedWithdraw, setSelectedWithdraw] = useState<WithdrawInterface | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [currencyMenuAnchor, setCurrencyMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<"USD" | "VND">("USD");
  const [withdraws, setWithdraws] = useState<WithdrawInterface[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [rejectMessage, setRejectMessage] = useState("");

  const { getAllWithdraws } = AdminGetAPI();
  const { updateStatusWithdraw } = AdminPutAPI();

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleUserClick = (accountId: string) => {
    window.open(`/characters/profile/${accountId}`, "_blank");
  };

  const handleConfirmOpen = (withdraw: WithdrawInterface) => {
    setSelectedWithdraw(withdraw);
    setShowRejectInput(false);
    setRejectMessage("");
    setConfirmDialogOpen(true);
  };

  const handleConfirmClose = () => {
    setConfirmDialogOpen(false);
    setShowRejectInput(false);
    setRejectMessage("");
    setSelectedWithdraw(null);
  };

  const handleAcceptWithdraw = async () => {
    if (!selectedWithdraw?.user?._id) {
      alert("User data not loaded. Please refresh.");
      handleConfirmClose();
      return;
    }

    setSubmitting(true);
    try {
      await updateStatusWithdraw(String(selectedWithdraw._id), "approved");
      await fetchWithdraws();
    } catch (error: any) {
      alert("Failed: " + (error.message || "Unknown error"));
    } finally {
      setSubmitting(false);
      handleConfirmClose();
    }
  };

  const handleRejectWithMessage = async () => {
    if (selectedWithdraw && rejectMessage.trim()) {
      setSubmitting(true);
      try {
        await updateStatusWithdraw(String(selectedWithdraw._id), "rejected", rejectMessage);
        await fetchWithdraws();
      } catch (error: any) {
        alert("Failed to reject: " + (error.message || "Unknown error"));
      } finally {
        setSubmitting(false);
      }
    }
    handleConfirmClose();
  };

  const handleCurrencyClick = (event: React.MouseEvent<HTMLElement>) => {
    setCurrencyMenuAnchor(event.currentTarget);
  };

  const handleCurrencySelect = (currency: "USD" | "VND") => {
    setSelectedCurrency(currency);
    setCurrencyMenuAnchor(null);
  };

  const calculateNeedPay = (coinWithdraw: number, currency: "USD" | "VND"): string => {
    if (currency === "VND") {
      return `${(coinWithdraw * 25000).toLocaleString("vi-VN")} VND`;
    }
    return `$${((coinWithdraw * 25000) / 26302).toFixed(2)}`;
  };

  const sortByDate = (a: WithdrawInterface, b: WithdrawInterface) => {
    const dateA = new Date(a.dateRequested).getTime();
    const dateB = new Date(b.dateRequested).getTime();
    return sortDirection === "asc" ? dateA - dateB : dateB - dateA;
  };

  const toggleSortDirection = () => {
    setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const fetchWithdraws = async () => {
    setLoading(true);
    try {
      const data = await getAllWithdraws();
      setWithdraws(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching withdraws:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatMoneyVnd = (amount: number): string => {
    return amount.toLocaleString("vi-VN", { style: "currency", currency: "VND" });
  };

  useEffect(() => {
    fetchWithdraws();
  }, []);

  const pendingWithdraws = withdraws.filter((w) => w.status === "pending");
  const finishedWithdraws = withdraws.filter((w) => w.status === "approved" || w.status === "rejected");

  const renderWithdrawTable = (items: WithdrawInterface[], tabIndex: number) => {
    if (loading) {
      return (
        <Box sx={{ p: 8, textAlign: "center" }}>
          <CircularProgress size={36} sx={{ color: "#3b82f6" }} />
        </Box>
      );
    }

    if (items.length === 0) {
      return (
        <Box sx={{ p: 6, textAlign: "center", bgcolor: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
          <HourglassEmptyIcon sx={{ fontSize: 44, color: "#94a3b8", mb: 1 }} />
          <Typography variant="body1" sx={{ color: "#64748b", fontWeight: 500 }}>
            {tabIndex === 0
              ? "No pending withdrawal requests awaiting review."
              : "No processed withdrawal records found."}
          </Typography>
        </Box>
      );
    }

    return (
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
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Request ID</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>User</TableCell>
                <TableCell
                  onClick={toggleSortDirection}
                  sx={{ fontWeight: 700, color: "#475569", cursor: "pointer", userSelect: "none" }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    Date Requested
                    {sortDirection === "asc" ? (
                      <ArrowUpwardIcon sx={{ fontSize: 15, color: "#2563eb" }} />
                    ) : (
                      <ArrowDownwardIcon sx={{ fontSize: 15, color: "#2563eb" }} />
                    )}
                  </Box>
                </TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Bank Name</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Account Number</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Coins</TableCell>
                <TableCell
                  onClick={handleCurrencyClick}
                  sx={{
                    fontWeight: 700,
                    color: "#2563eb",
                    cursor: "pointer",
                    userSelect: "none",
                  }}
                >
                  <Tooltip title="Click to toggle currency (USD/VND)" arrow>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      Need Pay ({selectedCurrency})
                      <CurrencyExchangeIcon sx={{ fontSize: 15 }} />
                    </Box>
                  </Tooltip>
                </TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }} align="center">Status</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Notes / Response</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {[...items].sort(sortByDate).map((withdraw) => {
                const u = withdraw.user;
                const userName = u
                  ? `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.username || "User"
                  : "Unknown";

                return (
                  <TableRow key={withdraw._id} hover sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                    <TableCell sx={{ fontFamily: "monospace", fontSize: "0.825rem", color: "#64748b" }}>
                      {withdraw._id}
                    </TableCell>
                    <TableCell>
                      <Box
                        onClick={() => u?._id && handleUserClick(withdraw.user._id.toString())}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          cursor: "pointer",
                          "&:hover": { color: "#2563eb", textDecoration: "underline" },
                        }}
                      >
                        <Avatar
                          src={u?.profilePicture}
                          sx={{ width: 32, height: 32, fontSize: "0.8rem", bgcolor: "#3b82f6" }}
                        >
                          {(userName[0] || "U").toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography sx={{ fontSize: "0.875rem", fontWeight: 600 }}>
                            {userName}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ color: "#64748b", fontSize: "0.825rem" }}>
                      {format(new Date(withdraw.dateRequested), "yyyy-MM-dd HH:mm")}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: "#334155" }}>
                      {withdraw.bankName || "—"}
                    </TableCell>
                    <TableCell sx={{ fontFamily: "monospace", color: "#334155" }}>
                      {withdraw.bankNumber || "—"}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>
                      🪙 {withdraw.amount}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, color: "#059669" }}>
                      {calculateNeedPay(withdraw.amount, selectedCurrency)}
                    </TableCell>
                    <TableCell align="center">
                      {withdraw.status === "pending" ? (
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => handleConfirmOpen(withdraw)}
                          sx={{
                            bgcolor: "#f59e0b",
                            color: "#ffffff",
                            fontWeight: 700,
                            fontSize: "0.78rem",
                            textTransform: "none",
                            borderRadius: "8px",
                            "&:hover": { bgcolor: "#d97706" },
                          }}
                        >
                          Review & Process
                        </Button>
                      ) : withdraw.status === "approved" ? (
                        <Chip
                          icon={<CheckCircleOutlineIcon sx={{ fontSize: "14px !important", color: "#059669 !important" }} />}
                          label="Approved"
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
                          icon={<HighlightOffIcon sx={{ fontSize: "14px !important", color: "#dc2626 !important" }} />}
                          label="Rejected"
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
                    <TableCell sx={{ color: "#64748b", fontSize: "0.825rem", maxWidth: 200 }}>
                      {withdraw.message || "—"}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    );
  };

  return (
    <Box sx={{ width: "100%", maxWidth: 1400, mx: "auto" }}>
      {/* Page Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: "#0f172a", mb: 0.5 }}>
          Withdrawal Requests Management
        </Typography>
        <Typography variant="body2" sx={{ color: "#64748b" }}>
          Verify user bank information, calculate payout values in VND/USD, and approve or reject creator withdrawal requests.
        </Typography>
      </Box>

      {/* Styled Tabs */}
      <Paper
        sx={{
          p: 0.8,
          mb: 3,
          borderRadius: "14px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
          bgcolor: "#ffffff",
          display: "inline-flex",
        }}
      >
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          TabIndicatorProps={{ style: { display: "none" } }}
          sx={{
            minHeight: "unset",
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.875rem",
              borderRadius: "10px",
              minHeight: 40,
              px: 2.5,
              py: 1,
              color: "#64748b",
              transition: "all 0.2s",
              "&.Mui-selected": {
                bgcolor: "#0f172a",
                color: "#ffffff",
              },
            },
          }}
        >
          <Tab
            label={
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                Pending Review
                {pendingWithdraws.length > 0 && (
                  <Chip
                    label={pendingWithdraws.length}
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      bgcolor: tabValue === 0 ? "#3b82f6" : "#fef3c7",
                      color: tabValue === 0 ? "#ffffff" : "#d97706",
                    }}
                  />
                )}
              </Box>
            }
          />
          <Tab
            label={
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                Finished History
                <Chip
                  label={finishedWithdraws.length}
                  size="small"
                  sx={{
                    height: 18,
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    bgcolor: tabValue === 1 ? "#3b82f6" : "#f1f5f9",
                    color: tabValue === 1 ? "#ffffff" : "#64748b",
                  }}
                />
              </Box>
            }
          />
        </Tabs>
      </Paper>

      <TabPanel value={tabValue} index={0}>
        {renderWithdrawTable(pendingWithdraws, 0)}
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        {renderWithdrawTable(finishedWithdraws, 1)}
      </TabPanel>

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmDialogOpen}
        onClose={handleConfirmClose}
        PaperProps={{ sx: { borderRadius: "16px", p: 1, maxWidth: 460 } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: "#0f172a" }}>
          Process Withdrawal Request
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: "#475569", mb: 2 }}>
            Confirm whether to approve payout or reject the withdrawal request submitted by creator.
          </Typography>

          <Paper
            sx={{
              p: 2,
              bgcolor: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
              mb: 2,
            }}
          >
            <Typography variant="body2" sx={{ color: "#334155", mb: 0.5 }}>
              Request ID: <strong style={{ fontFamily: "monospace" }}>{selectedWithdraw?._id}</strong>
            </Typography>
            <Typography variant="body2" sx={{ color: "#334155", mb: 0.5 }}>
              Coins to Withdraw: <strong>🪙 {selectedWithdraw?.amount}</strong>
            </Typography>
            <Typography variant="body2" sx={{ color: "#059669", fontWeight: 700 }}>
              Payout Amount (VND): {formatMoneyVnd(selectedWithdraw?.amount ? selectedWithdraw.amount * 25000 : 0)}
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", mt: 0.5 }}>
              Bank: <strong>{selectedWithdraw?.bankName}</strong> ({selectedWithdraw?.bankNumber})
            </Typography>
          </Paper>

          {showRejectInput && (
            <TextField
              autoFocus
              fullWidth
              label="Reason for rejection"
              value={rejectMessage}
              onChange={(e) => setRejectMessage(e.target.value)}
              multiline
              rows={2}
              variant="outlined"
              placeholder="e.g. Invalid bank account name, suspicious activity..."
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
            />
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2, pt: 0 }}>
          {showRejectInput ? (
            <>
              <Button onClick={() => setShowRejectInput(false)} sx={{ textTransform: "none", color: "#64748b" }}>
                Back
              </Button>
              <Button
                onClick={handleRejectWithMessage}
                variant="contained"
                color="error"
                disabled={!rejectMessage.trim() || submitting}
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px" }}
              >
                {submitting ? "Submitting..." : "Confirm Rejection"}
              </Button>
            </>
          ) : (
            <>
              <Button onClick={handleConfirmClose} sx={{ textTransform: "none", color: "#64748b" }}>
                Cancel
              </Button>
              <Button
                onClick={() => setShowRejectInput(true)}
                variant="outlined"
                color="error"
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px" }}
              >
                Reject Request
              </Button>
              <Button
                onClick={handleAcceptWithdraw}
                variant="contained"
                color="success"
                disabled={submitting}
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px" }}
              >
                {submitting ? "Processing..." : "Approve Payout"}
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* Currency Switch Menu */}
      <Menu
        anchorEl={currencyMenuAnchor}
        open={Boolean(currencyMenuAnchor)}
        onClose={() => setCurrencyMenuAnchor(null)}
        PaperProps={{ sx: { borderRadius: "10px", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" } }}
      >
        <MenuItem onClick={() => handleCurrencySelect("USD")}>Show in USD ($)</MenuItem>
        <MenuItem onClick={() => handleCurrencySelect("VND")}>Show in Vietnamese Dong (VND)</MenuItem>
      </Menu>
    </Box>
  );
}

import React, { useEffect, useState } from "react";
import {
  Chip,
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  CircularProgress,
  Avatar,
  Tab,
  Tabs,
} from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import moment from "moment";
import { User } from "../../Interfaces/UserInterface.ts";
import { Artwork } from "../../Interfaces/ArtworkInterfaces.ts";
import { GetPaymentAPI } from "../../API/PaymentAPI/GET.tsx";
import { GetTransactionApi } from "../../API/TransactionAPI/GET.tsx";
import { ApiResponse } from "../../Interfaces/app.common.ts";
import { InteractGetAPI } from "../../API/InteractAPI/GET.tsx";

interface ActivityItem {
  ownerName: string;
  activityName: string;
  userInteract: string;
  activityDate: string;
}

interface Transaction {
  _id: string;
  price: number;
  dateToBuy?: string;
  buyerID: User;
  sellerID: User;
  artworkID: Artwork;
}

interface Payment {
  orderCode: number;
  amount: number;
  description: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  buyerAddress: string;
  items: any[];
  paymentLinkId: string;
  status: boolean;
  dateCreated: string;
  userId: User;
}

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
      id={`activity-tabpanel-${index}`}
      aria-labelledby={`activity-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 2.5 }}>{children}</Box>}
    </div>
  );
}

export default function Activity() {
  const [value, setValue] = React.useState(0);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [activityTotal, setActivityTotal] = useState<number>(0);
  const [transactionTotal, setTransactionTotal] = useState<number>(0);
  const [paymentTotal, setPaymentTotal] = useState<number>(0);
  const [activityPage, setActivityPage] = useState<number>(0);
  const [transactionPage, setTransactionPage] = useState<number>(0);
  const [paymentPage, setPaymentPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [loading, setLoading] = useState<boolean>(true);

  const { getListInteractByAccountID } = InteractGetAPI();
  const { getTransaction } = GetTransactionApi();
  const { getAllPayments } = GetPaymentAPI();

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
    setRowsPerPage(10);
  };

  const handlePageChange = (type: number, newPage: number) => {
    switch (type) {
      case 0:
        setActivityPage(newPage);
        break;
      case 1:
        setTransactionPage(newPage);
        break;
      case 2:
        setPaymentPage(newPage);
        break;
      default:
        break;
    }
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setActivityPage(0);
    setTransactionPage(0);
    setPaymentPage(0);
  };

  const handleUserClick = (accountId: string) => {
    window.open(`/characters/profile/${accountId}`, "_blank");
  };

  const handleArtworkClick = (artworkId: string) => {
    window.open(`/characters/artwork/${artworkId}`, "_blank");
  };

  useEffect(() => {
    if (value !== 0) return;

    setLoading(true);
    const fetchActivities = async () => {
      try {
        const actualPage = activityPage + 1;
        const response = await getListInteractByAccountID(
          actualPage,
          rowsPerPage
        );
        const apiRes = response as ApiResponse;
        setActivities(apiRes.data?.activities || []);
        setActivityTotal(apiRes.data?.total || apiRes.data?.totalItems || 0);
      } catch (error) {
        console.error("Failed to fetch activities", error);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, [value, activityPage, rowsPerPage]);

  useEffect(() => {
    if (value !== 1) return;

    setLoading(true);
    const fetchTransactions = async () => {
      try {
        const actualPage = transactionPage + 1;
        const response = await getTransaction(actualPage, rowsPerPage);
        const apiRes = response as ApiResponse;
        setTransactions(apiRes.data?.transactions || []);
        setTransactionTotal(apiRes.data?.totalItems || 0);
      } catch (error) {
        console.error("Failed to fetch transactions", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, [value, transactionPage, rowsPerPage]);

  useEffect(() => {
    if (value !== 2) return;

    setLoading(true);
    const fetchPayments = async () => {
      try {
        const actualPage = paymentPage + 1;
        const response = await getAllPayments(actualPage, rowsPerPage);
        const apiRes = response as ApiResponse;
        setPayments(apiRes.data?.payments || []);
        setPaymentTotal(apiRes.data?.total || apiRes.data?.totalItems || 0);
      } catch (error) {
        console.error("Failed to fetch payments", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPayments();
  }, [value, paymentPage, rowsPerPage]);

  return (
    <Box sx={{ width: "100%", maxWidth: 1400, mx: "auto" }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: "#0f172a", mb: 0.5 }}>
          Activity & Transaction Records
        </Typography>
        <Typography variant="body2" sx={{ color: "#64748b" }}>
          Inspect user interaction trails, marketplace artwork transactions, and platform payment gateway logs.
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
          value={value}
          onChange={handleChange}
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
          <Tab label="Interactive Activities" />
          <Tab label="Artwork Purchases" />
          <Tab label="Payment Gateway Logs" />
        </Tabs>
      </Paper>

      {/* Tab 0: Activity */}
      <TabPanel value={value} index={0}>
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
                  <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Owner</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Activity Action</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#475569" }}>User Interacting</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#475569" }} align="right">Timestamp</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 8 }}>
                      <CircularProgress size={36} sx={{ color: "#3b82f6" }} />
                    </TableCell>
                  </TableRow>
                ) : activities.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 6, color: "#94a3b8" }}>
                      No activity logs recorded.
                    </TableCell>
                  </TableRow>
                ) : (
                  activities.map((activity, index) => (
                    <TableRow key={index} hover sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                      <TableCell sx={{ fontWeight: 600, color: "#0f172a" }}>
                        {activity.ownerName || "—"}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={activity.activityName || "Action"}
                          size="small"
                          sx={{
                            fontWeight: 600,
                            bgcolor: "#f1f5f9",
                            color: "#334155",
                            border: "1px solid #e2e8f0",
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ color: "#334155" }}>
                        {activity.userInteract || "—"}
                      </TableCell>
                      <TableCell align="right" sx={{ color: "#64748b", fontSize: "0.825rem" }}>
                        {moment(activity.activityDate).format("YYYY-MM-DD HH:mm:ss")}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 20, 50]}
            component="div"
            count={activityTotal}
            rowsPerPage={rowsPerPage}
            page={activityPage}
            onPageChange={(e, newPage) => handlePageChange(0, newPage)}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{ borderTop: "1px solid #e2e8f0" }}
          />
        </Paper>
      </TabPanel>

      {/* Tab 1: Transactions */}
      <TabPanel value={value} index={1}>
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
                  <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Transaction ID</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Seller</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Buyer</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Artwork</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Amount</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#475569" }} align="right">Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                      <CircularProgress size={36} sx={{ color: "#3b82f6" }} />
                    </TableCell>
                  </TableRow>
                ) : transactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6, color: "#94a3b8" }}>
                      No transactions recorded.
                    </TableCell>
                  </TableRow>
                ) : (
                  transactions.map((transaction) => {
                    const seller = transaction.sellerID;
                    const buyer = transaction.buyerID;
                    const artwork = transaction.artworkID;
                    const sellerName = typeof seller === "object" ? `${seller.firstName || ""} ${seller.lastName || ""}`.trim() || seller.username || "Seller" : "Unknown";
                    const buyerName = typeof buyer === "object" ? `${buyer.firstName || ""} ${buyer.lastName || ""}`.trim() || buyer.username || "Buyer" : "Unknown";
                    const artworkId = typeof artwork === "object" ? artwork._id : artwork;
                    const artworkName = typeof artwork === "object" ? artwork.artworkName || artworkId : artworkId;

                    return (
                      <TableRow key={transaction._id} hover sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                        <TableCell sx={{ fontFamily: "monospace", fontSize: "0.825rem", color: "#64748b" }}>
                          {transaction._id}
                        </TableCell>
                        <TableCell>
                          <Box
                            onClick={() => typeof seller === "object" && seller?._id && handleUserClick(String(seller._id))}
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                              cursor: "pointer",
                              "&:hover": { color: "#2563eb", textDecoration: "underline" },
                            }}
                          >
                            <Avatar
                              src={typeof seller === "object" ? seller.profilePicture : undefined}
                              sx={{ width: 30, height: 30, fontSize: "0.75rem", bgcolor: "#3b82f6" }}
                            >
                              {(sellerName[0] || "S").toUpperCase()}
                            </Avatar>
                            <Typography sx={{ fontSize: "0.875rem", fontWeight: 600 }}>
                              {sellerName}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box
                            onClick={() => typeof buyer === "object" && buyer?._id && handleUserClick(String(buyer._id))}
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                              cursor: "pointer",
                              "&:hover": { color: "#2563eb", textDecoration: "underline" },
                            }}
                          >
                            <Avatar
                              src={typeof buyer === "object" ? buyer.profilePicture : undefined}
                              sx={{ width: 30, height: 30, fontSize: "0.75rem", bgcolor: "#10b981" }}
                            >
                              {(buyerName[0] || "B").toUpperCase()}
                            </Avatar>
                            <Typography sx={{ fontSize: "0.875rem", fontWeight: 600 }}>
                              {buyerName}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box
                            onClick={() => artworkId && handleArtworkClick(String(artworkId))}
                            sx={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 0.5,
                              cursor: "pointer",
                              color: "#2563eb",
                              fontWeight: 600,
                              fontSize: "0.875rem",
                              "&:hover": { textDecoration: "underline" },
                            }}
                          >
                            {artworkName}
                            <OpenInNewIcon sx={{ fontSize: 13 }} />
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={`$${Number(transaction.price || 0).toFixed(2)}`}
                            size="small"
                            sx={{
                              bgcolor: "#ecfdf5",
                              color: "#059669",
                              fontWeight: 700,
                              border: "1px solid #a7f3d0",
                            }}
                          />
                        </TableCell>
                        <TableCell align="right" sx={{ color: "#64748b", fontSize: "0.825rem" }}>
                          {moment(transaction.dateToBuy).format("YYYY-MM-DD HH:mm")}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 20, 50]}
            component="div"
            count={transactionTotal}
            rowsPerPage={rowsPerPage}
            page={transactionPage}
            onPageChange={(e, newPage) => handlePageChange(1, newPage)}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{ borderTop: "1px solid #e2e8f0" }}
          />
        </Paper>
      </TabPanel>

      {/* Tab 2: Payments */}
      <TabPanel value={value} index={2}>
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
                  <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Order Code</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#475569" }}>User Account</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Amount</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#475569" }} align="center">Status</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#475569" }} align="right">Created At</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                      <CircularProgress size={36} sx={{ color: "#3b82f6" }} />
                    </TableCell>
                  </TableRow>
                ) : payments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 6, color: "#94a3b8" }}>
                      No payment gateway records.
                    </TableCell>
                  </TableRow>
                ) : (
                  payments.map((payment, index) => {
                    const u = payment.userId;
                    const userName = u ? `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.username || "Customer" : "User";

                    return (
                      <TableRow key={payment.dateCreated || index} hover sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                        <TableCell sx={{ fontFamily: "monospace", fontWeight: 700, color: "#334155" }}>
                          #{payment.orderCode}
                        </TableCell>
                        <TableCell>
                          <Box
                            onClick={() => u?._id && handleUserClick(String(u._id))}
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
                              sx={{ width: 30, height: 30, fontSize: "0.75rem", bgcolor: "#6366f1" }}
                            >
                              {(userName[0] || "U").toUpperCase()}
                            </Avatar>
                            <Typography sx={{ fontSize: "0.875rem", fontWeight: 600 }}>
                              {userName}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>
                          ${payment.amount}
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={payment.status === true ? "Success" : "Failed"}
                            size="small"
                            sx={{
                              bgcolor: payment.status === true ? "#ecfdf5" : "#fef2f2",
                              color: payment.status === true ? "#059669" : "#dc2626",
                              fontWeight: 700,
                              border: "1px solid",
                              borderColor: payment.status === true ? "#a7f3d0" : "#fecaca",
                            }}
                          />
                        </TableCell>
                        <TableCell align="right" sx={{ color: "#64748b", fontSize: "0.825rem" }}>
                          {moment(payment.dateCreated).format("YYYY-MM-DD HH:mm:ss")}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 20, 50]}
            component="div"
            count={paymentTotal}
            rowsPerPage={rowsPerPage}
            page={paymentPage}
            onPageChange={(e, newPage) => handlePageChange(2, newPage)}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{ borderTop: "1px solid #e2e8f0" }}
          />
        </Paper>
      </TabPanel>
    </Box>
  );
}

import React, { useContext, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Paper,
  Tabs,
  Tab,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Backdrop,
  CircularProgress,
  Chip,
  Button,
  Stack,
  tableCellClasses,
  styled,
} from "@mui/material";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

import { ThemeContext } from "../Themes/ThemeProvider.tsx";
import { User } from "../../Interfaces/UserInterface.ts";
import { Artwork } from "../../Interfaces/ArtworkInterfaces.ts";
import { Payment } from "../../Interfaces/PaymentIntrerfaces.ts";
import { GetPaymentAPI } from "../../API/PaymentAPI/GET.tsx";
import { GetTransactionApi } from "../../API/TransactionAPI/GET.tsx";
import { ApiResponse } from "../../Interfaces/app.common.ts";
import { useAuth } from "../../secure/AuthContext.tsx";

interface Transaction {
  _id: string;
  price: number;
  dateToBuy?: string;
  buyerID: User;
  sellerID: User;
  artworkID: Artwork;
}

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: "rgba(0, 180, 219, 0.08)",
    color: theme.palette.text.primary,
    fontWeight: 700,
    fontSize: "0.875rem",
    borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: "0.875rem",
    borderBottom: "1px solid rgba(0, 0, 0, 0.04)",
  },
}));

const StyledTableRow = styled(TableRow)(() => ({
  transition: "background-color 0.2s ease",
  "&:hover": {
    backgroundColor: "rgba(0, 180, 219, 0.04)",
  },
  "&:last-child td, &:last-child th": {
    border: 0,
  },
}));

function CustomTabPanel(props: any) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`trans-tabpanel-${index}`}
      aria-labelledby={`trans-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

CustomTabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

export default function TransactionHistory() {
  const [value, setValue] = useState(0);
  const { user } = useAuth();
  const { theme } = useContext(ThemeContext);
  const navigate = useNavigate();

  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);

  const [buyerTransactions, setBuyerTransactions] = useState<Transaction[]>([]);
  const [sellerTransactions, setSellerTransactions] = useState<Transaction[]>([]);
  const [buyerTotal, setBuyerTotal] = useState(0);
  const [sellerTotal, setSellerTotal] = useState(0);

  const [payments, setPayments] = useState<Payment[]>([]);
  const [paymentsTotal, setPaymentsTotal] = useState(0);

  const { getPaymentByUserID } = GetPaymentAPI();
  const { getTransactionByBuyerId, getTransactionBySellerId } = GetTransactionApi();

  useEffect(() => {
    setCurrentPage(0);
  }, [value]);

  // Fetch initial summary counts for all tabs so badges are immediately accurate
  useEffect(() => {
    if (!user?._id) return;
    const fetchCounts = async () => {
      try {
        const [buyerRes, sellerRes, payRes] = await Promise.all([
          getTransactionByBuyerId(1, 1) as Promise<ApiResponse>,
          getTransactionBySellerId(1, 1) as Promise<ApiResponse>,
          getPaymentByUserID(1, 1) as Promise<ApiResponse>,
        ]);
        if (buyerRes?.data?.totalItems != null) setBuyerTotal(buyerRes.data.totalItems);
        if (sellerRes?.data?.totalItems != null) setSellerTotal(sellerRes.data.totalItems);
        if (payRes?.data) setPaymentsTotal(payRes.data?.totalItems || payRes.data?.total || 0);
      } catch (err) {
        console.error("Error fetching summary counts:", err);
      }
    };
    fetchCounts();
  }, [user?._id]);

  useEffect(() => {
    if (!user?._id) return;

    setLoading(true);
    const fetchCurrentTab = async () => {
      try {
        const actualPage = currentPage + 1;

        if (value === 0) {
          const res = (await getTransactionByBuyerId(actualPage, rowsPerPage)) as ApiResponse;
          setBuyerTransactions(res.data?.transactions || []);
          if (res.data?.totalItems != null) setBuyerTotal(res.data.totalItems);
        } else if (value === 1) {
          const res = (await getTransactionBySellerId(actualPage, rowsPerPage)) as ApiResponse;
          setSellerTransactions(res.data?.transactions || []);
          if (res.data?.totalItems != null) setSellerTotal(res.data.totalItems);
        } else if (value === 2) {
          const res = (await getPaymentByUserID(actualPage, rowsPerPage)) as ApiResponse;
          setPayments(res.data?.payments || []);
          if (res.data) setPaymentsTotal(res.data?.totalItems || res.data?.total || 0);
        }
      } catch (error) {
        console.error("Error fetching transaction data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentTab();
  }, [value, currentPage, rowsPerPage, user?._id]);

  const redirect = (artID: string) => navigate(`/characters/artwork/${artID}`);

  const formatPrice = (amount?: number) => {
    if (!amount) return "0 Coins";
    return `${Number(amount).toLocaleString("vi-VN")} Coins`;
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        py: { xs: 4, md: 6 },
        transition: theme.transition || "all 0.3s ease",
      }}
    >
      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 100 }}
        open={loading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>

      <Container maxWidth="xl" sx={{ px: { xs: 2, md: 4 } }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: "28px",
            backgroundColor: `rgba(${theme.rgbBackgroundColor || "255, 255, 255"}, 0.90)`,
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.4)",
            boxShadow: "0 20px 45px -15px rgba(0,0,0,0.08)",
          }}
        >
          {/* Header Title */}
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 4 }}>
            <Box
              sx={{
                p: 1.2,
                borderRadius: "14px",
                background: "linear-gradient(135deg, #00b4db, #0083b0)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 14px rgba(0, 180, 219, 0.3)",
              }}
            >
              <ReceiptLongIcon sx={{ fontSize: 26 }} />
            </Box>
            <Box>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  letterSpacing: "-0.5px",
                  fontSize: { xs: "1.5rem", sm: "2rem" },
                }}
              >
                Financial & Transaction History
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Track all your purchased artworks, sales revenues, and coin deposits
              </Typography>
            </Box>
          </Stack>

          {/* Modern Tabs */}
          <Tabs
            value={value}
            onChange={(_, val) => setValue(val)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
              "& .MuiTab-root": {
                fontWeight: 700,
                textTransform: "none",
                fontSize: "0.95rem",
                borderRadius: "12px 12px 0 0",
                minHeight: 48,
                px: 3,
              },
            }}
          >
            <Tab
              icon={<ShoppingBagOutlinedIcon fontSize="small" />}
              iconPosition="start"
              label={`Purchased Works (${buyerTotal})`}
            />
            <Tab
              icon={<SellOutlinedIcon fontSize="small" />}
              iconPosition="start"
              label={`Sold Works (${sellerTotal})`}
            />
            <Tab
              icon={<AccountBalanceWalletOutlinedIcon fontSize="small" />}
              iconPosition="start"
              label={`Deposit History (${paymentsTotal})`}
            />
          </Tabs>

          {/* TAB 0: PURCHASED ARTWORKS */}
          <CustomTabPanel value={value} index={0}>
            <TableContainer
              component={Paper}
              elevation={0}
              sx={{
                borderRadius: "16px",
                border: "1px solid rgba(0, 0, 0, 0.08)",
                overflow: "hidden",
              }}
            >
              <Table sx={{ minWidth: 650 }}>
                <TableHead>
                  <TableRow>
                    <StyledTableCell>Artwork Name</StyledTableCell>
                    <StyledTableCell>Artist (Seller)</StyledTableCell>
                    <StyledTableCell>Purchase Date</StyledTableCell>
                    <StyledTableCell>Price Paid</StyledTableCell>
                    <StyledTableCell align="right">Action</StyledTableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {buyerTransactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                        <Typography variant="body1" color="text.secondary">
                          You haven't purchased any artworks yet.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    buyerTransactions.map((tx: any) => {
                      const artwork = tx.artworkID || tx.artwork;
                      const seller = tx.sellerID || tx.seller;
                      const artworkId = artwork?._id || tx.artworkId;
                      const sellerName = `${seller?.firstName ?? ""} ${seller?.lastName ?? ""}`.trim() || "Artist";
                      return (
                        <StyledTableRow key={tx._id}>
                          <StyledTableCell sx={{ fontWeight: 600 }}>
                            {artwork?.artworkName || "Artwork"}
                          </StyledTableCell>
                          <StyledTableCell>
                            {sellerName}
                          </StyledTableCell>
                          <StyledTableCell>
                            {tx.dateToBuy ? new Date(tx.dateToBuy).toLocaleDateString("vi-VN") : "N/A"}
                          </StyledTableCell>
                          <StyledTableCell>
                            <Chip
                              label={formatPrice(tx.price)}
                              size="small"
                              sx={{
                                fontWeight: 700,
                                backgroundColor: "rgba(0, 180, 219, 0.1)",
                                color: "#0083b0",
                              }}
                            />
                          </StyledTableCell>
                          <StyledTableCell align="right">
                            <Button
                              variant="outlined"
                              size="small"
                              endIcon={<OpenInNewIcon fontSize="small" />}
                              onClick={() => redirect(artworkId)}
                              sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 600 }}
                            >
                              View
                            </Button>
                          </StyledTableCell>
                        </StyledTableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
              <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={buyerTotal}
                rowsPerPage={rowsPerPage}
                page={currentPage}
                onPageChange={(_, p) => setCurrentPage(p)}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(+e.target.value);
                  setCurrentPage(0);
                }}
              />
            </TableContainer>
          </CustomTabPanel>

          {/* TAB 1: SOLD ARTWORKS */}
          <CustomTabPanel value={value} index={1}>
            <TableContainer
              component={Paper}
              elevation={0}
              sx={{
                borderRadius: "16px",
                border: "1px solid rgba(0, 0, 0, 0.08)",
                overflow: "hidden",
              }}
            >
              <Table sx={{ minWidth: 650 }}>
                <TableHead>
                  <TableRow>
                    <StyledTableCell>Artwork Name</StyledTableCell>
                    <StyledTableCell>Buyer</StyledTableCell>
                    <StyledTableCell>Sale Date</StyledTableCell>
                    <StyledTableCell>Revenue</StyledTableCell>
                    <StyledTableCell align="right">Action</StyledTableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sellerTransactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                        <Typography variant="body1" color="text.secondary">
                          No sales recorded yet. Publish purchasable artworks to start earning!
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    sellerTransactions.map((tx: any) => {
                      const artwork = tx.artworkID || tx.artwork;
                      const buyer = tx.buyerID || tx.buyer;
                      const artworkId = artwork?._id || tx.artworkId;
                      const buyerName = `${buyer?.firstName ?? ""} ${buyer?.lastName ?? ""}`.trim() || "Buyer";
                      return (
                        <StyledTableRow key={tx._id}>
                          <StyledTableCell sx={{ fontWeight: 600 }}>
                            {artwork?.artworkName || "Artwork"}
                          </StyledTableCell>
                          <StyledTableCell>
                            {buyerName}
                          </StyledTableCell>
                          <StyledTableCell>
                            {tx.dateToBuy ? new Date(tx.dateToBuy).toLocaleDateString("vi-VN") : "N/A"}
                          </StyledTableCell>
                          <StyledTableCell>
                            <Chip
                              label={`+${formatPrice(tx.price)}`}
                              size="small"
                              sx={{
                                fontWeight: 700,
                                backgroundColor: "rgba(46, 125, 50, 0.12)",
                                color: "#2e7d32",
                              }}
                            />
                          </StyledTableCell>
                          <StyledTableCell align="right">
                            <Button
                              variant="outlined"
                              size="small"
                              endIcon={<OpenInNewIcon fontSize="small" />}
                              onClick={() => redirect(artworkId)}
                              sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 600 }}
                            >
                              View
                            </Button>
                          </StyledTableCell>
                        </StyledTableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
              <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={sellerTotal}
                rowsPerPage={rowsPerPage}
                page={currentPage}
                onPageChange={(_, p) => setCurrentPage(p)}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(+e.target.value);
                  setCurrentPage(0);
                }}
              />
            </TableContainer>
          </CustomTabPanel>

          {/* TAB 2: DEPOSIT COIN HISTORY */}
          <CustomTabPanel value={value} index={2}>
            <TableContainer
              component={Paper}
              elevation={0}
              sx={{
                borderRadius: "16px",
                border: "1px solid rgba(0, 0, 0, 0.08)",
                overflow: "hidden",
              }}
            >
              <Table sx={{ minWidth: 650 }}>
                <TableHead>
                  <TableRow>
                    <StyledTableCell>Transaction Code</StyledTableCell>
                    <StyledTableCell>Amount</StyledTableCell>
                    <StyledTableCell>Deposit Date</StyledTableCell>
                    <StyledTableCell align="right">Status</StyledTableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {payments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 6 }}>
                        <Typography variant="body1" color="text.secondary">
                          No deposit transactions recorded yet.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    payments.map((payment, idx) => (
                      <StyledTableRow key={idx}>
                        <StyledTableCell sx={{ fontWeight: 600, fontFamily: "monospace" }}>
                          #{payment.orderCode || "N/A"}
                        </StyledTableCell>
                        <StyledTableCell>
                          <Typography variant="body2" sx={{ fontWeight: 700, color: "#0083b0" }}>
                            +{Number(payment.amount || 0).toLocaleString("vi-VN")} Coins
                          </Typography>
                        </StyledTableCell>
                        <StyledTableCell>
                          {payment.dateCreated
                            ? new Date(payment.dateCreated).toLocaleDateString("vi-VN", {
                                year: "numeric",
                                month: "2-digit",
                                day: "2-digit",
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "N/A"}
                        </StyledTableCell>
                        <StyledTableCell align="right">
                          <Chip
                            label={payment.status === true ? "Success" : "Failed"}
                            color={payment.status === true ? "success" : "error"}
                            size="small"
                            sx={{ fontWeight: 700, borderRadius: "8px" }}
                          />
                        </StyledTableCell>
                      </StyledTableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={paymentsTotal}
                rowsPerPage={rowsPerPage}
                page={currentPage}
                onPageChange={(_, p) => setCurrentPage(p)}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(+e.target.value);
                  setCurrentPage(0);
                }}
              />
            </TableContainer>
          </CustomTabPanel>
        </Paper>
      </Container>
    </Box>
  );
}

import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Snackbar,
  Alert,
  Backdrop,
  CircularProgress,
  TablePagination,
  Chip,
} from "@mui/material";
import {
  OrderDetailsExtended,
  OrderHeader,
  OrderHeaderExtended,
} from "../../Interfaces/OrderInterfaces.ts";
import {
  GetOrderDetailListNoImageExtended,
  GetOrderHeader,
  GetOrderHeaderByID,
} from "../../API/OrderAPI/GET.tsx";
import { Payment } from "../../Interfaces/PaymentIntrerfaces.ts";
import { PutOrderHeader } from "../../API/OrderAPI/PUT.tsx";

export default function ManageOrders() {
  const [orderList, setOderList] = useState<OrderDetailsExtended[]>();
  const [orderHeader, setOrderHeader] = useState<OrderHeader[] | undefined>();
  const [payment, SetPayment] = useState<Payment>();
  const [bill, SetBill] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [sendCompleted, setSendCompleted] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [open, setOpen] = useState(false);
  const [open2, setOpen2] = useState(false);
  const [open3, setOpen3] = useState(false);
  const [selectedOrderID, setSelectedOrderID] = useState<any>(null);

  useEffect(() => {
    const getOrderList = async () => {
      setLoading(true);
      try {
        const list: OrderDetailsExtended[] | undefined =
          await GetOrderDetailListNoImageExtended();
        setOderList(list);
        const header: OrderHeader[] | undefined = await GetOrderHeader();
        setOrderHeader(header);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    getOrderList();
  }, [open3]);

  const handleConfirmations = async (id: string) => {
    setLoading(true);
    try {
      let header: OrderHeaderExtended = await GetOrderHeaderByID(id);
      const updateHeader: OrderHeader = {
        buyerID: header.buyerID,
        sellerID: header.sellerID,
        orderID: header.orderID,
        confirmation: true,
      };
      await PutOrderHeader(updateHeader, header.orderID);
      setSendCompleted(true);
      setOpen3(true);
    } catch (err) {
      console.error(err);
      setSendCompleted(false);
      setOpen3(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = (
    _event?: React.SyntheticEvent | Event,
    reason?: string
  ) => {
    if (reason === "clickaway") return;
    setOpen3(false);
  };

  const handleChangePage = (_event: any, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: any) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleClose = () => {
    setOpen(false);
    setOpen2(false);
  };

  const paginatedOrder = orderList?.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box sx={{ width: "100%", maxWidth: 1400, mx: "auto" }}>
      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 100 }}
        open={loading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>

      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: "#0f172a", mb: 0.5 }}>
          Customer Orders Management
        </Typography>
        <Typography variant="body2" sx={{ color: "#64748b" }}>
          Supervise placed marketplace orders and confirm creator payment disbursements.
        </Typography>
      </Box>

      <Paper
        sx={{
          borderRadius: "16px",
          overflow: "hidden",
          border: "1px solid #e2e8f0",
          boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
        }}
      >
        <TableContainer>
          <Table sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Order ID</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Buyer</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Seller</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Price</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Creator Payout (90%)</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Date</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }} align="center">Confirmation</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedOrder && paginatedOrder.length > 0 ? (
                paginatedOrder.map((order) => {
                  const header = orderHeader?.find(
                    (h) => h.orderID === order.orderID
                  );
                  const isConfirmed = header?.confirmation === true;

                  return (
                    <TableRow key={order.orderID} hover sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                      <TableCell sx={{ fontFamily: "monospace", fontSize: "0.825rem", color: "#64748b" }}>
                        {order.orderID}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, color: "#0f172a" }}>
                        {order.buyerName || "—"}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, color: "#0f172a" }}>
                        {order.sellerName || "—"}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>
                        ${order.price}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, color: "#059669" }}>
                        ${(Number(order.price || 0) * 0.9).toFixed(2)}
                      </TableCell>
                      <TableCell sx={{ color: "#64748b", fontSize: "0.825rem" }}>
                        {order.dateOfPurchase?.toString() || "—"}
                      </TableCell>
                      <TableCell align="center">
                        {isConfirmed ? (
                          <Chip
                            label="Completed"
                            size="small"
                            sx={{
                              bgcolor: "#ecfdf5",
                              color: "#059669",
                              fontWeight: 700,
                              border: "1px solid #a7f3d0",
                            }}
                          />
                        ) : (
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => handleConfirmations(order.orderID)}
                            sx={{
                              bgcolor: "#2563eb",
                              color: "#ffffff",
                              fontWeight: 700,
                              borderRadius: "8px",
                              textTransform: "none",
                              fontSize: "0.78rem",
                              "&:hover": { bgcolor: "#1d4ed8" },
                            }}
                          >
                            Confirm Payout
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6, color: "#94a3b8" }}>
                    No orders registered in system.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 20]}
          component="div"
          count={orderList?.length || 0}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{ borderTop: "1px solid #e2e8f0" }}
        />
      </Paper>

      <Snackbar open={open3} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert
          onClose={handleCloseSnackbar}
          severity={sendCompleted ? "success" : "error"}
          variant="filled"
          sx={{ borderRadius: "10px" }}
        >
          {sendCompleted ? "Order confirmation submitted successfully!" : "Order confirmation failed!"}
        </Alert>
      </Snackbar>
    </Box>
  );
}

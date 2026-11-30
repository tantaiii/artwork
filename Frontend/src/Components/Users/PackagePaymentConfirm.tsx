import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Stack,
  Divider,
  Backdrop,
  CircularProgress,
  Alert,
} from "@mui/material";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import WorkspacePremiumRoundedIcon from "@mui/icons-material/WorkspacePremiumRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { useNavigate } from "react-router-dom";

import { Package, CurrentPackage } from "../../Interfaces/Package";
import { useRankPostAPI } from "../../API/PackageAPI/POST.tsx";
import { UserGetAPI } from "../../API/UserAPI/GET.tsx";
import { useAuth } from "../../secure/AuthContext.tsx";
import { ApiResponse } from "../../Interfaces/app.common.ts";

interface PackagePaymentConfirmProps {
  open: boolean;
  item?: Package;
  handleClose: () => void;
  onPackagePurchased?: (newPackage: CurrentPackage) => void;
}

export default function PackagePaymentConfirm({
  open,
  item,
  handleClose,
  onPackagePurchased,
}: PackagePaymentConfirmProps) {
  const [loading, setLoading] = useState(false);
  const [userCoins, setUserCoins] = useState<number | null>(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  const { upgradeRank } = useRankPostAPI();
  const { getUserByIdUrl } = UserGetAPI();

  useEffect(() => {
    if (!item) {
      handleClose();
      return;
    }
    if (user?._id) {
      (async () => {
        try {
          const res = (await getUserByIdUrl(user._id)) as ApiResponse;
          if (res?.data?.coins != null) {
            setUserCoins(Number(res.data.coins));
          }
        } catch {
          // Fallback nếu không lấy được coins
        }
      })();
    }
  }, [item, user?._id, handleClose]);

  if (!item) return null;

  const price = Number(item.price || 0);
  const hasEnoughCoins = userCoins == null || userCoins >= price;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item || !user?._id) return;

    try {
      setLoading(true);
      const creator = (await getUserByIdUrl(user._id)) as ApiResponse;
      const currentCoins = Number(creator?.data?.coins || 0);

      if (currentCoins < price) {
        alert("Số dư Coins của bạn không đủ để thanh toán. Vui lòng nạp thêm!");
        navigate("/characters/depositecoin");
        return;
      }

      const remainingCoins = currentCoins - price;
      const response = await upgradeRank(item._id, remainingCoins);

      if (response && (response.status || (response as any).success)) {
        alert("Nâng cấp gói tài khoản thành công!");
        if (onPackagePurchased) {
          onPackagePurchased(response.data as CurrentPackage);
        }
        handleClose();
      } else {
        alert(
          (response as any)?.message ||
            "Không thể nâng cấp gói. Vui lòng kiểm tra lại!"
        );
      }
    } catch (error) {
      console.error(error);
      alert("Đã xảy ra lỗi trong quá trình nâng cấp. Vui lòng thử lại!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "24px",
          p: 1.5,
          background: "linear-gradient(135deg, #1e1e30, #141424)",
          color: "#fff",
          border: "1px solid rgba(255, 255, 255, 0.12)",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
        },
      }}
    >
      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 100 }}
        open={loading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>

      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ pb: 1, textAlign: "center" }}>
          <Box
            sx={{
              width: 56,
              height: 56,
              mx: "auto",
              mb: 1.5,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #f59e0b, #ef4444)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 8px 20px -4px rgba(245, 158, 11, 0.4)",
            }}
          >
            <WorkspacePremiumRoundedIcon sx={{ fontSize: 32, color: "#fff" }} />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            Xác Nhận Nâng Cấp Gói
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
            Kiểm tra thông tin chi phí trước khi kích hoạt
          </Typography>
        </DialogTitle>

        <DialogContent sx={{ py: 2 }}>
          <Stack spacing={2}>
            {/* Hộp thông tin gói */}
            <Box
              sx={{
                p: 2,
                borderRadius: "16px",
                backgroundColor: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  Gói dịch vụ
                </Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#38bdf8" }}>
                  {item.name}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  Chu kỳ gia hạn
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  30 Ngày
                </Typography>
              </Box>

              <Divider sx={{ my: 1.5, borderColor: "rgba(255, 255, 255, 0.1)" }} />

              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  Tổng chi phí
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 800, color: "#f59e0b" }}>
                  {price.toLocaleString("vi-VN")} Coins
                </Typography>
              </Box>
            </Box>

            {/* Thông tin số dư ví */}
            {userCoins != null && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  px: 1.5,
                  py: 1,
                  borderRadius: "12px",
                  backgroundColor: "rgba(255, 255, 255, 0.03)",
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <AccountBalanceWalletRoundedIcon sx={{ fontSize: 18, color: "#94a3b8" }} />
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    Số dư hiện có:
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 700, color: hasEnoughCoins ? "#10b981" : "#ef4444" }}>
                  {userCoins.toLocaleString("vi-VN")} Coins
                </Typography>
              </Box>
            )}

            {!hasEnoughCoins && (
              <Alert severity="warning" sx={{ borderRadius: "12px", fontSize: "0.85rem" }}>
                Số dư Coins hiện tại của bạn không đủ. Vui lòng nạp thêm Coins để hoàn tất giao dịch.
              </Alert>
            )}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2, pt: 1, gap: 1 }}>
          <Button
            onClick={handleClose}
            variant="outlined"
            fullWidth
            sx={{
              borderRadius: "12px",
              py: 1,
              color: "#94a3b8",
              borderColor: "rgba(255, 255, 255, 0.2)",
              textTransform: "none",
              fontWeight: 600,
            }}
          >
            Hủy Bỏ
          </Button>
          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading || !hasEnoughCoins}
            sx={{
              borderRadius: "12px",
              py: 1,
              background: "linear-gradient(135deg, #f59e0b, #ef4444)",
              color: "#fff",
              textTransform: "none",
              fontWeight: 700,
              boxShadow: "0 8px 16px -4px rgba(245, 158, 11, 0.4)",
            }}
          >
            {loading ? "Đang xử lý..." : "Xác Nhận Mua"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

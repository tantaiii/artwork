import React, { useContext, useEffect, useState } from "react";
import {
  Box,
  Card,
  Divider,
  Stack,
  Typography,
  Button,
  Grid,
  Chip,
  Container,
  Paper,
  Backdrop,
  CircularProgress,
  Alert,
} from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import WorkspacePremiumRoundedIcon from "@mui/icons-material/WorkspacePremiumRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import MilitaryTechRoundedIcon from "@mui/icons-material/MilitaryTechRounded";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import PaletteRoundedIcon from "@mui/icons-material/PaletteRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";

import "../../css/Package.css";
import { ThemeContext } from "../Themes/ThemeProvider.tsx";
import { CurrentPackage, Package } from "../../Interfaces/Package.ts";
import { useRankGetAPI } from "../../API/PackageAPI/GET.tsx";
import PackagePaymentConfirm from "./PackagePaymentConfirm.tsx";
import PackageFormPopup from "./PackageFormPopup.tsx";
import { ApiResponse } from "../../Interfaces/app.common.ts";
import { useAuth } from "../../secure/AuthContext.tsx";
import { useNavigate } from "react-router-dom";

// Cấu hình theme & đặc quyền trực quan cho từng bậc rank
interface TierConfig {
  badge?: string;
  subtitle: string;
  accentGradient: string;
  borderColor: string;
  cardGlow: string;
  icon: JSX.Element;
  illustration: string;
  benefits: string[];
}

const TIER_CONFIG: Record<string, TierConfig> = {
  free: {
    subtitle: "Trải nghiệm cơ bản & giao lưu cộng đồng",
    accentGradient: "linear-gradient(135deg, #64748b, #94a3b8)",
    borderColor: "rgba(148, 163, 184, 0.3)",
    cardGlow: "rgba(148, 163, 184, 0.15)",
    icon: <PersonOutlineRoundedIcon sx={{ fontSize: 26, color: "#94a3b8" }} />,
    illustration: "/images/RankElement1.png",
    benefits: [
      "Đăng tải tối đa 10 tác phẩm / tháng",
      "Tương tác, like & bình luận tranh",
      "Khám phá & mua tranh từ mọi nghệ sĩ",
      "Dung lượng lưu trữ cơ bản",
    ],
  },
  vip: {
    badge: "Ưa Chuộng",
    subtitle: "Dành cho họa sĩ nhiệt huyết & năng động",
    accentGradient: "linear-gradient(135deg, #0284c7, #06b6d4)",
    borderColor: "rgba(6, 182, 212, 0.4)",
    cardGlow: "rgba(6, 182, 212, 0.2)",
    icon: <WorkspacePremiumRoundedIcon sx={{ fontSize: 26, color: "#38bdf8" }} />,
    illustration: "/images/RankElement1.png",
    benefits: [
      "Đăng tải tới 50 tác phẩm / tháng",
      "Nhận 85% doanh thu từ bán tác phẩm",
      "Huy hiệu VIP / Artisan phát sáng",
      "Ưu tiên xuất hiện trên bảng tin khám phá",
      "Hỗ trợ tải ảnh gốc độ phân giải cao",
    ],
  },
  premium: {
    badge: "Phổ Biến Nhất ⭐",
    subtitle: "Tăng tốc quảng bá & bùng nổ thu nhập",
    accentGradient: "linear-gradient(135deg, #7c3aed, #ec4899)",
    borderColor: "rgba(236, 72, 153, 0.45)",
    cardGlow: "rgba(168, 85, 247, 0.25)",
    icon: <AutoAwesomeRoundedIcon sx={{ fontSize: 26, color: "#f472b6" }} />,
    illustration: "/images/RankElement2.png",
    benefits: [
      "Đăng tải tới 100 tác phẩm / tháng",
      "Nhận 90% doanh thu từ bán tác phẩm",
      "Huy hiệu Premium / Artovator rực rỡ",
      "Ưu tiên cao trên thanh tìm kiếm & đề xuất",
      "Bảo vệ bản quyền với watermark tùy biến",
      "Ưu tiên hỗ trợ kỹ thuật 24/7",
    ],
  },
  master: {
    badge: "Đẳng Cấp Tối Thượng 👑",
    subtitle: "Dành cho bậc thầy & nhà sáng tạo hàng đầu",
    accentGradient: "linear-gradient(135deg, #f59e0b, #ef4444)",
    borderColor: "rgba(245, 158, 11, 0.5)",
    cardGlow: "rgba(245, 158, 11, 0.3)",
    icon: <MilitaryTechRoundedIcon sx={{ fontSize: 26, color: "#fbbf24" }} />,
    illustration: "/images/RankElement3.png",
    benefits: [
      "Đăng tải không giới hạn tác phẩm",
      "Nhận tối đa 95% doanh thu từ bán tác phẩm",
      "Huy hiệu ArtMaster danh giá trên toàn nền tảng",
      "Ghim tác phẩm lên vị trí nổi bật trang chủ",
      "Đặc quyền tham gia sự kiện nghệ thuật độc quyền",
      "Quản lý bộ sưu tập & portfolio chuyên nghiệp",
    ],
  },
};

function getTierConfig(name: string): TierConfig {
  const lower = name.toLowerCase();
  if (lower.includes("free") || lower.includes("miễn phí")) return TIER_CONFIG.free;
  if (lower.includes("vip") || lower.includes("artisan")) return TIER_CONFIG.vip;
  if (lower.includes("premium") || lower.includes("artovator")) return TIER_CONFIG.premium;
  if (lower.includes("master")) return TIER_CONFIG.master;
  return TIER_CONFIG.vip;
}

export default function PackagePage({ onCurrentPackageChange }: { onCurrentPackageChange?: (pkg: any) => void }) {
  const { theme, dark } = useContext(ThemeContext);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [packageService, setPackageService] = useState<Package[]>([]);
  const [currentPackage, setCurrentPackage] = useState<CurrentPackage | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [openForm, setOpenForm] = useState(false);
  const [selectPackage, setSelectPackage] = useState<Package>();

  const { getAllRanks, getPackageByUserID } = useRankGetAPI();

  useEffect(() => {
    let isMounted = true;
    const fetchPackageData = async () => {
      setLoading(true);
      try {
        // 1. Tải danh sách tất cả các gói ranks
        const rankRes: any = await getAllRanks();
        let rankList: Package[] = [];
        if (Array.isArray(rankRes)) {
          rankList = rankRes;
        } else if (Array.isArray(rankRes?.data)) {
          rankList = rankRes.data;
        } else if (Array.isArray(rankRes?.data?.data)) {
          rankList = rankRes.data.data;
        }

        // Sắp xếp các gói theo giá tăng dần: Free -> VIP -> Premium -> Master
        rankList.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));

        if (isMounted) {
          setPackageService(rankList);
        }

        // 2. Tải gói hiện tại của user nếu đã đăng nhập
        if (user?._id) {
          const userPackageRes: any = await getPackageByUserID();
          const pkgData = userPackageRes?.data || userPackageRes;
          if (pkgData && isMounted) {
            setCurrentPackage(pkgData);
            if (onCurrentPackageChange) {
              onCurrentPackageChange(pkgData);
            }
          }
        }
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu gói:", err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchPackageData();
    return () => {
      isMounted = false;
    };
  }, [user?._id, onCurrentPackageChange]);

  const handleOpenPurchase = (pkg: Package) => {
    if (!user?._id) {
      alert("Vui lòng đăng nhập để nâng cấp gói tài khoản!");
      navigate("/login");
      return;
    }
    setSelectPackage(pkg);
    setOpen(true);
  };

  const handleOpenForm = () => {
    if (!user?._id) {
      alert("Vui lòng đăng nhập để gửi đơn đăng ký Artist!");
      navigate("/login");
      return;
    }
    setOpenForm(true);
  };

  const currentRankId =
    currentPackage?.rankID || (currentPackage as any)?.rankId || null;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        py: { xs: 4, md: 6 },
        px: { xs: 2, sm: 3, md: 5 },
        color: theme.color || "#fff",
        background: dark
          ? "radial-gradient(ellipse at top, #1e1e38 0%, #0d0d1a 100%)"
          : "radial-gradient(ellipse at top, #f1f5f9 0%, #e2e8f0 100%)",
        transition: theme.transition || "all 0.3s ease",
      }}
    >
      <Backdrop
        sx={{ color: "#fff", zIndex: (th) => th.zIndex.drawer + 100 }}
        open={loading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>

      <Container maxWidth="xl">
        {/* TIÊU ĐỀ TRANG & MÔ TẢ */}
        <Box sx={{ textAlign: "center", mb: { xs: 4, md: 6 } }}>
          <Chip
            icon={<BoltRoundedIcon sx={{ fontSize: "16px !important", color: "#fbbf24" }} />}
            label="ART HUB MEMBERSHIP TIERS"
            size="small"
            sx={{
              mb: 2,
              px: 1.5,
              py: 0.5,
              fontWeight: 700,
              fontSize: "0.75rem",
              letterSpacing: "1px",
              borderRadius: "20px",
              background: "rgba(251, 191, 36, 0.12)",
              color: "#fbbf24",
              border: "1px solid rgba(251, 191, 36, 0.3)",
            }}
          />
          <Typography
            variant="h3"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "2rem", sm: "2.6rem", md: "3.2rem" },
              mb: 1.5,
              background: "linear-gradient(135deg, #fff 30%, #94a3b8 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: dark ? "transparent" : theme.color,
            }}
          >
            Nâng Cấp Gói Tài Khoản
          </Typography>
          <Typography
            variant="body1"
            sx={{
              maxWidth: 720,
              mx: "auto",
              color: "text.secondary",
              fontSize: { xs: "0.95rem", sm: "1.1rem" },
              lineHeight: 1.6,
            }}
          >
            Mở rộng giới hạn tải lên, gia tăng tối đa phần trăm doanh thu bán tranh
            và khẳng định tên tuổi nghệ sĩ với những huy hiệu độc quyền từ ArtHub.
          </Typography>

          {/* Banner thông báo gói hiện tại nếu đã mua */}
          {currentPackage && (
            <Box sx={{ mt: 3, display: "flex", justifyContent: "center" }}>
              <Alert
                severity="info"
                icon={<VerifiedRoundedIcon fontSize="inherit" />}
                sx={{
                  borderRadius: "16px",
                  fontWeight: 600,
                  maxWidth: 500,
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(56, 189, 248, 0.3)",
                }}
              >
                Bạn đang hoạt động với gói đặc quyền hội viên. Tận hưởng toàn bộ
                lợi ích mở rộng!
              </Alert>
            </Box>
          )}
        </Box>

        {/* LƯỚI DANH SÁCH CÁC GÓI (PRICING CARDS) */}
        <Grid container spacing={3} justifyContent="center" alignItems="stretch">
          {packageService.map((pkg) => {
            const config = getTierConfig(pkg.name);
            const isFree = Number(pkg.price || 0) === 0;
            const isCurrent =
              currentRankId === pkg._id ||
              (!currentRankId && isFree);
            const isPopular = Boolean(config.badge);

            return (
              <Grid item xs={12} sm={6} md={6} lg={3} key={pkg._id}>
                <Paper
                  elevation={0}
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    borderRadius: "24px",
                    p: { xs: 2.5, sm: 3 },
                    position: "relative",
                    overflow: "hidden",
                    backgroundColor: dark
                      ? "rgba(22, 22, 38, 0.75)"
                      : "rgba(255, 255, 255, 0.88)",
                    backdropFilter: "blur(16px)",
                    border: isCurrent
                      ? "2px solid #38bdf8"
                      : `1px solid ${config.borderColor}`,
                    boxShadow: isCurrent
                      ? "0 0 30px rgba(56, 189, 248, 0.3)"
                      : `0 10px 30px -10px ${config.cardGlow}`,
                    transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
                    "&:hover": {
                      transform: "translateY(-8px)",
                      boxShadow: `0 20px 40px -10px ${config.cardGlow}`,
                      borderColor: config.borderColor,
                    },
                  }}
                >
                  {/* Badge Nổi Bật / Gói Hiện Tại */}
                  <Box
                    sx={{
                      position: "absolute",
                      top: 16,
                      right: 16,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      gap: 0.5,
                      zIndex: 2,
                    }}
                  >
                    {isCurrent && (
                      <Chip
                        label="Gói hiện tại"
                        size="small"
                        color="info"
                        sx={{
                          fontWeight: 700,
                          fontSize: "0.7rem",
                          borderRadius: "12px",
                        }}
                      />
                    )}
                    {config.badge && !isCurrent && (
                      <Chip
                        label={config.badge}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          fontSize: "0.7rem",
                          borderRadius: "12px",
                          background: config.accentGradient,
                          color: "#fff",
                        }}
                      />
                    )}
                  </Box>

                  {/* Phần Đầu Card: Icon + Tên Gói + Mô tả */}
                  <Box sx={{ mb: 2.5 }}>
                    <Box
                      sx={{
                        width: 52,
                        height: 52,
                        borderRadius: "16px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: config.accentGradient,
                        mb: 2,
                        boxShadow: `0 8px 16px -4px ${config.cardGlow}`,
                      }}
                    >
                      {React.cloneElement(config.icon, {
                        sx: { fontSize: 28, color: "#fff" },
                      })}
                    </Box>

                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 800,
                        letterSpacing: "-0.5px",
                        mb: 0.5,
                      }}
                    >
                      {pkg.name}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: "text.secondary",
                        fontSize: "0.85rem",
                        minHeight: 40,
                      }}
                    >
                      {config.subtitle}
                    </Typography>
                  </Box>

                  {/* Giá Gói */}
                  <Box
                    sx={{
                      py: 2,
                      px: 2,
                      borderRadius: "16px",
                      backgroundColor: dark
                        ? "rgba(255, 255, 255, 0.04)"
                        : "rgba(0, 0, 0, 0.03)",
                      mb: 3,
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "baseline", gap: 0.5 }}>
                      <Typography
                        variant="h4"
                        sx={{
                          fontWeight: 900,
                          letterSpacing: "-1px",
                          color: isFree ? "text.primary" : "#f59e0b",
                        }}
                      >
                        {isFree
                          ? "0"
                          : Number(pkg.price).toLocaleString("vi-VN")}
                      </Typography>
                      <Typography
                        variant="subtitle2"
                        sx={{ color: "text.secondary", fontWeight: 600 }}
                      >
                        Coins
                      </Typography>
                    </Box>
                    <Typography
                      variant="caption"
                      sx={{ color: "text.secondary", display: "block", mt: 0.3 }}
                    >
                      {isFree ? "Miễn phí vĩnh viễn" : "/ tháng (chu kỳ 30 ngày)"}
                    </Typography>
                  </Box>

                  {/* Danh Sách Đặc Quyền */}
                  <Box sx={{ flexGrow: 1, mb: 3 }}>
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 700,
                        letterSpacing: "0.5px",
                        textTransform: "uppercase",
                        color: "text.secondary",
                        display: "block",
                        mb: 1.5,
                      }}
                    >
                      Đặc quyền bao gồm:
                    </Typography>
                    <Stack spacing={1.2}>
                      {config.benefits.map((benefit, idx) => (
                        <Box
                          key={idx}
                          sx={{ display: "flex", alignItems: "flex-start", gap: 1.2 }}
                        >
                          <CheckCircleRoundedIcon
                            sx={{
                              fontSize: 18,
                              color: isPopular ? "#ec4899" : "#10b981",
                              mt: "2px",
                              flexShrink: 0,
                            }}
                          />
                          <Typography
                            variant="body2"
                            sx={{
                              fontSize: "0.85rem",
                              color: "text.primary",
                              lineHeight: 1.4,
                            }}
                          >
                            {benefit}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  </Box>

                  {/* Nút Hành Động */}
                  <Box sx={{ pt: 1 }}>
                    {isCurrent ? (
                      <Button
                        fullWidth
                        disabled
                        variant="outlined"
                        sx={{
                          borderRadius: "14px",
                          py: 1.2,
                          fontWeight: 700,
                          textTransform: "none",
                          fontSize: "0.9rem",
                          borderColor: "rgba(56, 189, 248, 0.4)",
                          color: "#38bdf8 !important",
                        }}
                      >
                        ✓ Đang sử dụng
                      </Button>
                    ) : isFree ? (
                      <Button
                        fullWidth
                        disabled
                        variant="outlined"
                        sx={{
                          borderRadius: "14px",
                          py: 1.2,
                          fontWeight: 600,
                          textTransform: "none",
                          fontSize: "0.9rem",
                        }}
                      >
                        Gói cơ bản mặc định
                      </Button>
                    ) : (
                      <Button
                        fullWidth
                        variant="contained"
                        onClick={() => handleOpenPurchase(pkg)}
                        sx={{
                          borderRadius: "14px",
                          py: 1.2,
                          fontWeight: 700,
                          textTransform: "none",
                          fontSize: "0.9rem",
                          background: config.accentGradient,
                          color: "#fff",
                          boxShadow: `0 8px 20px -6px ${config.cardGlow}`,
                          transition: "all 0.25s ease",
                          "&:hover": {
                            transform: "scale(1.02)",
                            boxShadow: `0 12px 24px -6px ${config.cardGlow}`,
                          },
                        }}
                      >
                        Nâng Cấp Ngay
                      </Button>
                    )}
                  </Box>
                </Paper>
              </Grid>
            );
          })}
        </Grid>

        {/* BANNER NGHỆ SĨ CHUYÊN NGHIỆP (ARTIST COMMISSION PROGRAM) */}
        <Box sx={{ mt: { xs: 5, md: 8 } }}>
          <Paper
            elevation={0}
            sx={{
              borderRadius: "28px",
              p: { xs: 3, sm: 4, md: 5 },
              position: "relative",
              overflow: "hidden",
              background: dark
                ? "linear-gradient(135deg, rgba(234, 88, 12, 0.15) 0%, rgba(219, 39, 119, 0.15) 50%, rgba(124, 58, 237, 0.15) 100%), #141424"
                : "linear-gradient(135deg, rgba(234, 88, 12, 0.08) 0%, rgba(219, 39, 119, 0.08) 50%, rgba(124, 58, 237, 0.08) 100%), #ffffff",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(249, 115, 22, 0.35)",
              boxShadow: "0 20px 40px -15px rgba(249, 115, 22, 0.15)",
            }}
          >
            <Grid container spacing={4} alignItems="center">
              {/* Cột Trái: Tranh Minh Họa */}
              <Grid
                item
                xs={12}
                md={4}
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Box
                  component="img"
                  src="/images/RankElement4.png"
                  alt="Artist Rank"
                  onError={(e: any) => {
                    e.currentTarget.src = "/images/RankElement3.png";
                  }}
                  sx={{
                    width: "100%",
                    maxWidth: 240,
                    height: "auto",
                    filter: "drop-shadow(0 15px 25px rgba(249, 115, 22, 0.35))",
                    animation: "floatSlow 4s ease-in-out infinite",
                    "@keyframes floatSlow": {
                      "0%, 100%": { transform: "translateY(0px)" },
                      "50%": { transform: "translateY(-10px)" },
                    },
                  }}
                />
              </Grid>

              {/* Cột Phải: Nội Dung Chương Trình Artist */}
              <Grid item xs={12} md={8}>
                <Chip
                  icon={<PaletteRoundedIcon sx={{ fontSize: "16px !important", color: "#f97316" }} />}
                  label="CHỨNG NHẬN TÁC GIẢ CHUYÊN NGHIỆP"
                  size="small"
                  sx={{
                    mb: 2,
                    fontWeight: 700,
                    borderRadius: "16px",
                    background: "rgba(249, 115, 22, 0.15)",
                    color: "#f97316",
                    border: "1px solid rgba(249, 115, 22, 0.3)",
                  }}
                />
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    fontSize: { xs: "1.6rem", sm: "2rem", md: "2.3rem" },
                    mb: 1.5,
                  }}
                >
                  Trở Thành Artist Chính Thức Tại ArtHub
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: "text.secondary",
                    fontSize: { xs: "0.95rem", sm: "1.05rem" },
                    lineHeight: 1.6,
                    mb: 3,
                  }}
                >
                  Tận hưởng toàn bộ đặc quyền tối thượng của ArtMaster cùng tính
                  năng <strong>Commission độc quyền</strong>: Nhận đơn đặt vẽ theo
                  yêu cầu từ người hâm mộ, thiết lập bảng giá tự do và kiến tạo
                  nguồn thu nhập bền vững từ nghệ thuật.
                </Typography>

                <Grid container spacing={2} sx={{ mb: 3.5 }}>
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <CheckCircleRoundedIcon sx={{ color: "#f97316", fontSize: 20 }} />
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Nhận yêu cầu vẽ tranh (Commission)
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <CheckCircleRoundedIcon sx={{ color: "#f97316", fontSize: 20 }} />
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Rút tiền doanh thu an toàn về tài khoản
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <CheckCircleRoundedIcon sx={{ color: "#f97316", fontSize: 20 }} />
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Huy hiệu Nghệ sĩ xác thực toàn sàn
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <CheckCircleRoundedIcon sx={{ color: "#f97316", fontSize: 20 }} />
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Tự do thiết lập tiến độ & thù lao sáng tác
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForwardRoundedIcon />}
                  onClick={handleOpenForm}
                  sx={{
                    borderRadius: "16px",
                    px: 3.5,
                    py: 1.4,
                    fontWeight: 700,
                    textTransform: "none",
                    fontSize: "1rem",
                    background: "linear-gradient(135deg, #f97316, #ec4899)",
                    color: "#fff",
                    boxShadow: "0 10px 25px -5px rgba(249, 115, 22, 0.4)",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      transform: "translateY(-2px)",
                      boxShadow: "0 15px 30px -5px rgba(249, 115, 22, 0.5)",
                    },
                  }}
                >
                  Gửi Đơn Đăng Ký Artist
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </Box>
      </Container>

      {/* POPUP XÁC NHẬN MUA GÓI */}
      <PackagePaymentConfirm
        open={open}
        handleClose={() => setOpen(false)}
        item={selectPackage}
        onPackagePurchased={(newPkg) => {
          setCurrentPackage(newPkg);
          if (onCurrentPackageChange) {
            onCurrentPackageChange(newPkg);
          }
        }}
      />

      {/* POPUP ĐĂNG KÝ ARTIST FORM */}
      <PackageFormPopup open={openForm} handleClose={() => setOpenForm(false)} />
    </Box>
  );
}

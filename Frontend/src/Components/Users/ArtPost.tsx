import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  Box,
  Container,
  Grid,
  Card,
  CardMedia,
  Typography,
  Avatar,
  Stack,
  Button,
  Chip,
  Divider,
  Paper,
  Snackbar,
  Dialog,
  Tooltip,
  IconButton,
} from "@mui/material";
import MuiAlert, { AlertColor } from "@mui/material/Alert";
import CommentIcon from "@mui/icons-material/Comment";
import DownloadIcon from "@mui/icons-material/Download";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditIcon from "@mui/icons-material/Edit";
import ReportProblemOutlinedIcon from "@mui/icons-material/ReportProblemOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import PaidOutlinedIcon from "@mui/icons-material/PaidOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import LockIcon from "@mui/icons-material/Lock";
import PublicIcon from "@mui/icons-material/Public";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import ShareIcon from "@mui/icons-material/Share";

import { ThemeContext } from "../Themes/ThemeProvider.tsx";
import { Artwork } from "../../Interfaces/ArtworkInterfaces.ts";
import { User } from "../../Interfaces/UserInterface.ts";
import { Tag } from "../../Interfaces/TagInterface.ts";
import { ApiResponse } from "../../Interfaces/app.common.ts";
import { useArtworkGetAPI } from "../../API/ArtworkAPI/GET.tsx";
import { useDeleteArtwork } from "../../API/ArtworkAPI/DELETE.tsx";
import { GetTransactionApi } from "../../API/TransactionAPI/GET.tsx";
import { UserGetAPI } from "../../API/UserAPI/GET.tsx";
import { useAuth } from "../../secure/AuthContext.tsx";

import LikeIcon from "../LikeIcon.jsx";
import FavouritesIcon from "../FavouritesIcon.jsx";
import Comments from "../Comments.jsx";
import ArtShopConfirm from "./ArtShopConfirm.jsx";
import ArtShopDialog from "./ArtShopDialog.jsx";
import ReportForm from "./UserForms/ReportForm.tsx";
import "../../css/ArtPost.css";

const TAG_PALETTE = [
  "linear-gradient(135deg, #4facfe, #00f2fe)",
  "linear-gradient(135deg, #43e97b, #38f9d7)",
  "linear-gradient(135deg, #fa709a, #fee140)",
  "linear-gradient(135deg, #667eea, #764ba2)",
  "linear-gradient(135deg, #f093fb, #f5576c)",
  "linear-gradient(135deg, #5ee7df, #b490ca)",
];

export default function PostWork() {
  const { theme } = useContext(ThemeContext);
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [artworkbyid, setArtworkById] = useState<Artwork>();
  const [creator, setCreator] = useState<User>();
  const [tags, setTags] = useState<Tag[]>([]);
  const [totalComments, setTotalComments] = useState<number>(0);
  const [status, setStatus] = useState<boolean>(false);

  const [openArtShopConfirm, setOpenArtShopConfirm] = useState(false);
  const [openReport, setOpenReport] = useState(false);
  const [openDownload, setOpenDownload] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<AlertColor>("success");

  const { getArtworkById, getTotalComments } = useArtworkGetAPI();
  const { deleteArtById } = useDeleteArtwork();
  const { getTransactionByArtworkId } = GetTransactionApi();

  useEffect(() => {
    if (!id) return;

    (async () => {
      try {
        const [artworkRes, transactionRes] = await Promise.all([
          getArtworkById(id),
          getTransactionByArtworkId(id),
        ]);

        const artworkData = (artworkRes as ApiResponse<Artwork>)?.data;
        if (artworkData) {
          setArtworkById(artworkData);
          setTags((artworkData.tagID as Tag[]) || []);
          setCreator(artworkData.userID as User);
        }

        const isActive = (transactionRes as ApiResponse)?.status === true;
        setStatus(isActive);
      } catch {
        setStatus(false);
      }
    })();
  }, [id]);

  useEffect(() => {
    if (!id) return;
    const fetchTotalComments = async () => {
      try {
        const comments = await getTotalComments(id);
        setTotalComments(Number(comments) || 0);
      } catch {
        setTotalComments(0);
      }
    };
    fetchTotalComments();
  }, [id]);

  const [isFollowingCreator, setIsFollowingCreator] = useState<boolean>(false);

  useEffect(() => {
    const creatorId = creator?._id;
    if (!creatorId || !user?._id || String(user._id) === String(creatorId)) return;
    (async () => {
      try {
        const following = await UserGetAPI().checkFollowing(String(creatorId));
        setIsFollowingCreator(Boolean(following));
      } catch {
        setIsFollowingCreator(false);
      }
    })();
  }, [creator?._id, user?._id]);

  const handleOpenArtShopConfirm = () => {
    setOpenArtShopConfirm((prev) => !prev);
  };

  const handleDownload = () => {
    if (!artworkbyid?._id) return;
    setOpenDownload(true);
  };

  const downloadImage = async () => {
    if (!artworkbyid) return;
    try {
      const imageUrl =
        artworkbyid.imageFile?.image ||
        artworkbyid.imageFile?.preview ||
        (artworkbyid as any).image_url ||
        (artworkbyid as any).preview_url;

      if (!imageUrl) return;

      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${artworkbyid.artworkName || "artwork"}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      setOpenDownload(false);
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  const handleDelete = async () => {
    if (!artworkbyid?._id) return;
    if (!window.confirm("Are you sure you want to delete this artwork?")) return;

    try {
      const deleteArtwork = await deleteArtById(artworkbyid._id);
      if (deleteArtwork.status === true) {
        setAlertMessage("Artwork deleted successfully");
        setAlertSeverity("success");
        setAlertOpen(true);
        setTimeout(() => {
          navigate(`/characters/`);
        }, 1500);
      } else {
        setAlertMessage("Failed to delete artwork");
        setAlertSeverity("error");
        setAlertOpen(true);
      }
    } catch {
      setAlertMessage("Error deleting artwork");
      setAlertSeverity("error");
      setAlertOpen(true);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: artworkbyid?.artworkName || "ArtHub Artwork",
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      setAlertMessage("Link copied to clipboard!");
      setAlertSeverity("info");
      setAlertOpen(true);
    }
  };

  function formatMoney(amount?: number | null): string {
    if (amount == null || isNaN(amount) || amount === 0) return "Free";
    return (
      amount.toLocaleString("vi-VN", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }) + " Coins"
    );
  }

  const isOwner = user?._id && creator?._id && String(user._id) === String(creator._id);
  const privacy = artworkbyid?.privacy || "public";
  const hasAccess =
    isOwner ||
    privacy === "public" ||
    (privacy === "followers" && isFollowingCreator);
  const isPurchased = status === true;
  const isPurchasable = Boolean(artworkbyid?.purchasable);
  const fallbackPlaceholder = "/placeholder.jpg";
  const displayImage =
    (isPurchasable
      ? artworkbyid?.imageFile?.preview || artworkbyid?.imageFile?.image || (artworkbyid as any)?.preview_url || (artworkbyid as any)?.image_url
      : artworkbyid?.imageFile?.image || (artworkbyid as any)?.image_url || artworkbyid?.imageFile?.preview) || fallbackPlaceholder;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        py: { xs: 3, md: 5 },
        px: { xs: 2, md: 4 },
        transition: theme.transition || "all 0.3s ease",
      }}
    >
      <Container maxWidth="xl">
        <Grid container spacing={4}>
          {/* CỘT BÊN TRÁI: KHUNG ẢNH CHÍNH & THANH TƯƠNG TÁC */}
          <Grid item xs={12} lg={8}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 1.5, sm: 2.5 },
                borderRadius: "24px",
                backgroundColor: `rgba(${theme.rgbBackgroundColor || "255, 255, 255"}, 0.88)`,
                backdropFilter: "blur(16px)",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                boxShadow: "0 20px 40px -15px rgba(0,0,0,0.12)",
                overflow: "hidden",
                position: "relative",
              }}
            >
              {/* Badge thông báo ảnh watermark nếu có bán */}
              {isPurchasable && !isPurchased && (
                <Chip
                  icon={<LockOutlinedIcon sx={{ fontSize: "16px !important", color: "#fff" }} />}
                  label="Watermarked Preview"
                  size="small"
                  sx={{
                    position: "absolute",
                    top: 20,
                    right: 20,
                    zIndex: 2,
                    backgroundColor: "rgba(0, 0, 0, 0.65)",
                    color: "#fff",
                    backdropFilter: "blur(8px)",
                    fontWeight: 600,
                  }}
                />
              )}

              {/* Khung Ảnh Lớn */}
              <Box
                sx={{
                  width: "100%",
                  minHeight: "360px",
                  maxHeight: "750px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "18px",
                  overflow: "hidden",
                  backgroundColor: "rgba(0, 0, 0, 0.03)",
                }}
              >
                {!hasAccess ? (
                  <Box sx={{ textAlign: "center", py: 10, px: 3 }}>
                    {privacy === "private" ? (
                      <>
                        <LockIcon sx={{ fontSize: 64, color: "#f44336", mb: 2 }} />
                        <Typography variant="h5" sx={{ fontWeight: 800, mb: 1, color: theme.color }}>
                          Bài viết ở chế độ Riêng tư (Private)
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 450, mx: "auto" }}>
                          Tác giả đã cài đặt bài viết này ở chế độ Chỉ mình tôi. Bạn không có quyền truy cập tác phẩm này.
                        </Typography>
                      </>
                    ) : (
                      <>
                        <PeopleAltOutlinedIcon sx={{ fontSize: 64, color: "#ff9800", mb: 2 }} />
                        <Typography variant="h5" sx={{ fontWeight: 800, mb: 1, color: theme.color }}>
                          Dành riêng cho Người theo dõi (Followers Only)
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 450, mx: "auto", mb: 2 }}>
                          Bài viết này chỉ hiển thị với những người theo dõi tác giả {creator?.firstName ?? ""} {creator?.lastName ?? ""}. Hãy theo dõi tác giả để xem tác phẩm này!
                        </Typography>
                      </>
                    )}
                  </Box>
                ) : (
                  <CardMedia
                    component="img"
                    image={displayImage}
                    alt={artworkbyid?.artworkName || "Artwork"}
                    onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                      const target = e.currentTarget;
                      if (
                        target.src !== window.location.origin + fallbackPlaceholder &&
                        !target.src.endsWith(fallbackPlaceholder)
                      ) {
                        target.src = fallbackPlaceholder;
                      }
                    }}
                    sx={{
                      width: "100%",
                      height: "auto",
                      maxHeight: "750px",
                      objectFit: "contain",
                      borderRadius: "16px",
                      pointerEvents: isPurchasable && !isPurchased ? "none" : "auto",
                      transition: "transform 0.3s ease",
                    }}
                  />
                )}
              </Box>

              {/* Thanh công cụ tương tác nhanh */}
              <Stack
                direction="row"
                spacing={2}
                alignItems="center"
                justifyContent="space-between"
                sx={{
                  mt: 3,
                  pt: 2,
                  px: 1,
                  borderTop: "1px solid rgba(0, 0, 0, 0.06)",
                }}
              >
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <LikeIcon artworkID={String(id ?? "")} />
                  <FavouritesIcon artworkID={String(id ?? "")} />
                  <Button
                    href="#comment-section"
                    startIcon={<CommentIcon />}
                    sx={{
                      borderRadius: "20px",
                      textTransform: "none",
                      fontWeight: 600,
                      color: theme.color,
                      px: 2,
                      backgroundColor: "rgba(0, 0, 0, 0.04)",
                      "&:hover": {
                        backgroundColor: "rgba(0, 180, 219, 0.1)",
                        color: "#00b4db",
                      },
                    }}
                  >
                    Comments ({totalComments})
                  </Button>
                </Stack>

                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Tooltip title="Share Artwork">
                    <IconButton
                      onClick={handleShare}
                      sx={{
                        backgroundColor: "rgba(0, 0, 0, 0.04)",
                        "&:hover": {
                          backgroundColor: "rgba(0, 180, 219, 0.15)",
                          color: "#00b4db",
                        },
                      }}
                    >
                      <ShareIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>

                  {/* Nút Tải về (Nếu miễn phí hoặc đã mua) */}
                  {(!isPurchasable || isPurchased) && (
                    <Button
                      variant="contained"
                      startIcon={<DownloadIcon />}
                      onClick={handleDownload}
                      sx={{
                        borderRadius: "20px",
                        px: 2.5,
                        textTransform: "none",
                        fontWeight: 600,
                        background: "linear-gradient(45deg, #00b4db, #0083b0)",
                        color: "#fff",
                        boxShadow: "0 4px 14px rgba(0, 180, 219, 0.3)",
                      }}
                    >
                      Download
                    </Button>
                  )}
                </Stack>
              </Stack>
            </Paper>

            {/* KHỐI BÌNH LUẬN (COMMENTS) */}
            <Box id="comment-section" sx={{ mt: 4 }}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, md: 4 },
                  borderRadius: "24px",
                  backgroundColor: `rgba(${theme.rgbBackgroundColor || "255, 255, 255"}, 0.88)`,
                  backdropFilter: "blur(16px)",
                  border: "1px solid rgba(255, 255, 255, 0.3)",
                  boxShadow: "0 20px 40px -15px rgba(0,0,0,0.08)",
                }}
              >
                <Comments />
              </Paper>
            </Box>
          </Grid>

          {/* CỘT BÊN PHẢI: THÔNG TIN TÁC PHẨM & NGHỆ SĨ */}
          <Grid item xs={12} lg={4}>
            <Stack spacing={3}>
              {/* Thẻ Nghệ Sĩ (Artist Card) */}
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: "24px",
                  backgroundColor: `rgba(${theme.rgbBackgroundColor || "255, 255, 255"}, 0.88)`,
                  backdropFilter: "blur(16px)",
                  border: "1px solid rgba(255, 255, 255, 0.3)",
                  boxShadow: "0 20px 40px -15px rgba(0,0,0,0.08)",
                }}
              >
                <Typography variant="overline" sx={{ color: "text.secondary", fontWeight: 700, letterSpacing: 1.2 }}>
                  CREATED BY ARTIST
                </Typography>

                <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 1.5, mb: 2 }}>
                  <Avatar
                    src={creator?.profilePicture}
                    sx={{
                      width: 64,
                      height: 64,
                      boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
                      border: "2px solid #00b4db",
                    }}
                  />
                  <Box sx={{ overflow: "hidden" }}>
                    <Link
                      to={`/characters/profile/${creator?._id}`}
                      style={{ textDecoration: "none", color: "inherit" }}
                    >
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 700,
                          lineHeight: 1.2,
                          "&:hover": { color: "#00b4db" },
                          transition: "color 0.2s ease",
                        }}
                      >
                        {`${creator?.firstName ?? ""} ${creator?.lastName ?? "Artist"}`.trim()}
                      </Typography>
                    </Link>
                    <Typography variant="body2" color="text.secondary">
                      @{creator?.username || creator?.email?.split("@")[0] || "creator"}
                    </Typography>
                  </Box>
                </Stack>

                <Stack direction="row" spacing={1.5}>
                  <Button
                    component={Link}
                    to={`/characters/profile/${creator?._id}`}
                    variant="outlined"
                    fullWidth
                    sx={{
                      borderRadius: "14px",
                      textTransform: "none",
                      fontWeight: 600,
                      borderColor: "rgba(0, 180, 219, 0.4)",
                      color: "#0083b0",
                      "&:hover": {
                        borderColor: "#00b4db",
                        backgroundColor: "rgba(0, 180, 219, 0.08)",
                      },
                    }}
                  >
                    View Profile
                  </Button>

                  {creator && !isOwner && (
                    <Button
                      component={Link}
                      to={`/characters/profile/${creator._id}/commission`}
                      variant="contained"
                      fullWidth
                      sx={{
                        borderRadius: "14px",
                        textTransform: "none",
                        fontWeight: 600,
                        background: "linear-gradient(45deg, #00b4db, #0083b0)",
                        color: "#fff",
                        boxShadow: "0 4px 12px rgba(0, 180, 219, 0.25)",
                      }}
                    >
                      Commission
                    </Button>
                  )}
                </Stack>
              </Paper>

              {/* Thẻ Chi Tiết Tác Phẩm */}
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: "24px",
                  backgroundColor: `rgba(${theme.rgbBackgroundColor || "255, 255, 255"}, 0.88)`,
                  backdropFilter: "blur(16px)",
                  border: "1px solid rgba(255, 255, 255, 0.3)",
                  boxShadow: "0 20px 40px -15px rgba(0,0,0,0.08)",
                }}
              >
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    fontSize: { xs: "1.5rem", md: "1.85rem" },
                    letterSpacing: "-0.5px",
                    color: theme.color,
                    mb: 1,
                  }}
                >
                  {artworkbyid?.artworkName || "Untitled Artwork"}
                </Typography>

                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2.5, color: "text.secondary", flexWrap: "wrap", gap: 1 }}>
                  <Stack direction="row" spacing={0.8} alignItems="center">
                    <CalendarTodayOutlinedIcon sx={{ fontSize: 16 }} />
                    <Typography variant="caption" sx={{ fontWeight: 500 }}>
                      {artworkbyid?.dateCreated
                        ? new Date(artworkbyid.dateCreated).toLocaleDateString("vi-VN", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })
                        : "Recently created"}
                    </Typography>
                  </Stack>

                  {/* Huy hiệu quyền riêng tư (Privacy Badge) */}
                  {privacy === "public" && (
                    <Chip
                      icon={<PublicIcon sx={{ fontSize: "14px !important", color: "#2e7d32" }} />}
                      label="Công khai"
                      size="small"
                      sx={{
                        fontWeight: 600,
                        fontSize: "0.75rem",
                        backgroundColor: "rgba(46, 125, 50, 0.1)",
                        color: "#2e7d32",
                        border: "1px solid rgba(46, 125, 50, 0.25)",
                        borderRadius: "8px",
                      }}
                    />
                  )}
                  {privacy === "followers" && (
                    <Chip
                      icon={<PeopleAltOutlinedIcon sx={{ fontSize: "14px !important", color: "#ed6c02" }} />}
                      label="Chỉ người theo dõi"
                      size="small"
                      sx={{
                        fontWeight: 600,
                        fontSize: "0.75rem",
                        backgroundColor: "rgba(237, 108, 2, 0.1)",
                        color: "#ed6c02",
                        border: "1px solid rgba(237, 108, 2, 0.25)",
                        borderRadius: "8px",
                      }}
                    />
                  )}
                  {privacy === "private" && (
                    <Chip
                      icon={<LockOutlinedIcon sx={{ fontSize: "14px !important", color: "#d32f2f" }} />}
                      label="Riêng tư (Chỉ mình tôi)"
                      size="small"
                      sx={{
                        fontWeight: 600,
                        fontSize: "0.75rem",
                        backgroundColor: "rgba(211, 47, 47, 0.1)",
                        color: "#d32f2f",
                        border: "1px solid rgba(211, 47, 47, 0.25)",
                        borderRadius: "8px",
                      }}
                    />
                  )}
                </Stack>

                {/* Khối Mua Tác Phẩm hoặc Tải về */}
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: "18px",
                    backgroundColor: "rgba(0, 180, 219, 0.05)",
                    border: "1px solid rgba(0, 180, 219, 0.15)",
                    mb: 3,
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        PRICE
                      </Typography>
                      <Typography
                        variant="h5"
                        sx={{
                          fontWeight: 800,
                          color: isPurchasable ? "#0083b0" : "#2e7d32",
                        }}
                      >
                        {formatMoney(artworkbyid?.price)}
                      </Typography>
                    </Box>

                    {isPurchasable && !isPurchased && !isOwner && (
                      <Button
                        variant="contained"
                        size="large"
                        startIcon={<PaidOutlinedIcon />}
                        onClick={handleOpenArtShopConfirm}
                        sx={{
                          borderRadius: "16px",
                          px: 3,
                          py: 1.2,
                          textTransform: "none",
                          fontWeight: 700,
                          background: "linear-gradient(45deg, #11998e, #38ef7d)",
                          color: "#fff",
                          boxShadow: "0 6px 20px rgba(17, 153, 142, 0.3)",
                          "&:hover": {
                            background: "linear-gradient(45deg, #0e8076, #32d66f)",
                          },
                        }}
                      >
                        Buy Now
                      </Button>
                    )}

                    {isPurchased && (
                      <Chip
                        label="✓ Purchased"
                        color="success"
                        variant="filled"
                        sx={{ fontWeight: 700, borderRadius: "10px" }}
                      />
                    )}
                  </Stack>
                </Box>

                {/* Các chỉ số thống kê */}
                <Grid container spacing={1.5} sx={{ mb: 3 }}>
                  <Grid item xs={4}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 1.5,
                        textAlign: "center",
                        borderRadius: "14px",
                        backgroundColor: "rgba(0, 0, 0, 0.03)",
                      }}
                    >
                      <VisibilityOutlinedIcon sx={{ fontSize: 20, color: "#00b4db" }} />
                      <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.5 }}>
                        {artworkbyid?.views || 0}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Views
                      </Typography>
                    </Paper>
                  </Grid>

                  <Grid item xs={4}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 1.5,
                        textAlign: "center",
                        borderRadius: "14px",
                        backgroundColor: "rgba(0, 0, 0, 0.03)",
                      }}
                    >
                      <FavoriteBorderIcon sx={{ fontSize: 20, color: "#f50057" }} />
                      <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.5 }}>
                        {artworkbyid?.likes || 0}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Likes
                      </Typography>
                    </Paper>
                  </Grid>

                  <Grid item xs={4}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 1.5,
                        textAlign: "center",
                        borderRadius: "14px",
                        backgroundColor: "rgba(0, 0, 0, 0.03)",
                      }}
                    >
                      <ChatBubbleOutlineIcon sx={{ fontSize: 20, color: "#795548" }} />
                      <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.5 }}>
                        {totalComments}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Comments
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>

                {/* Mô tả tác phẩm */}
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: "text.primary" }}>
                  Description
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    lineHeight: 1.7,
                    whiteSpace: "pre-line",
                    mb: 3,
                    backgroundColor: "rgba(0, 0, 0, 0.02)",
                    p: 2,
                    borderRadius: "12px",
                  }}
                >
                  {artworkbyid?.description || "No description provided for this artwork."}
                </Typography>

                {/* Danh sách Tags */}
                {tags.length > 0 && (
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: "text.primary" }}>
                      Tags
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      {tags.map((tag, idx) => (
                        <Chip
                          key={tag._id || idx}
                          label={`#${tag.tagName}`}
                          clickable
                          onClick={() => navigate(`/characters/SearchHome/Tags?TagID=${tag._id}&TagName=${tag.tagName}`)}
                          sx={{
                            borderRadius: "10px",
                            fontWeight: 600,
                            fontSize: "0.8rem",
                            background: TAG_PALETTE[idx % TAG_PALETTE.length],
                            color: "#fff",
                            boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                            transition: "transform 0.2s ease",
                            "&:hover": {
                              transform: "translateY(-2px)",
                            },
                          }}
                        />
                      ))}
                    </Stack>
                  </Box>
                )}

                <Divider sx={{ my: 2 }} />

                {/* Hành động Quản lý dành cho Tác giả hoặc Báo cáo vi phạm */}
                {isOwner ? (
                  <Stack direction="row" spacing={1.5}>
                    <Button
                      component={Link}
                      to={`/characters/artwork/update/${artworkbyid?._id}`}
                      variant="outlined"
                      startIcon={<EditIcon />}
                      fullWidth
                      sx={{
                        borderRadius: "14px",
                        textTransform: "none",
                        fontWeight: 600,
                      }}
                    >
                      Edit Artwork
                    </Button>
                    <Button
                      variant="contained"
                      color="error"
                      startIcon={<DeleteOutlineIcon />}
                      fullWidth
                      onClick={handleDelete}
                      sx={{
                        borderRadius: "14px",
                        textTransform: "none",
                        fontWeight: 600,
                      }}
                    >
                      Delete
                    </Button>
                  </Stack>
                ) : (
                  creator && (
                    <Button
                      startIcon={<ReportProblemOutlinedIcon />}
                      color="inherit"
                      size="small"
                      onClick={() => setOpenReport(true)}
                      sx={{
                        borderRadius: "10px",
                        textTransform: "none",
                        color: "text.secondary",
                        "&:hover": { color: "error.main" },
                      }}
                    >
                      Report this artwork
                    </Button>
                  )
                )}
              </Paper>
            </Stack>
          </Grid>
        </Grid>
      </Container>

      {/* MODALS VÀ POPUPS */}
      {openDownload && (
        <ArtShopDialog
          open={openDownload}
          handleClose={() => setOpenDownload(false)}
          handleYesClick={downloadImage}
        />
      )}

      {openArtShopConfirm && artworkbyid && (
        <ArtShopConfirm
          open={openArtShopConfirm}
          handleClose={handleOpenArtShopConfirm}
          item={artworkbyid}
        />
      )}

      {openReport && creator && (
        <Dialog
          open={openReport}
          onClose={() => setOpenReport(false)}
          PaperProps={{
            sx: { borderRadius: "20px", overflow: "hidden" },
          }}
        >
          <ReportForm
            reporterId={String(user?._id)}
            reportedId={String(creator?._id)}
            artworkId={String(artworkbyid?._id)}
            onClose={() => setOpenReport(false)}
          />
        </Dialog>
      )}

      <Snackbar
        open={alertOpen}
        autoHideDuration={3000}
        onClose={() => setAlertOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <MuiAlert
          onClose={() => setAlertOpen(false)}
          severity={alertSeverity}
          sx={{ width: "100%", borderRadius: "12px", fontWeight: 600 }}
          variant="filled"
        >
          {alertMessage}
        </MuiAlert>
      </Snackbar>
    </Box>
  );
}

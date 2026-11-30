import React, { useContext, useEffect, useState, useMemo } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { useFormik } from "formik";
import * as Yup from "yup";
import { parse } from "date-fns/parse";

import {
  Box,
  Typography,
  Tabs,
  Tab,
  Button,
  Avatar,
  IconButton,
  Grid,
  Dialog,
  Alert,
  Snackbar,
  Stack,
  Paper,
  Chip,
  Card,
  CardMedia,
  CardContent,
  Tooltip,
  Divider,
} from "@mui/material";
import { SnackbarCloseReason } from "@mui/material/Snackbar";

import {
  ShoppingBag as ShoppingBagIcon,
  Cake as CakeIcon,
  Phone as PhoneIcon,
  CameraAlt as CameraAltIcon,
  Info as InfoIcon,
  PeopleAlt as PeopleAltIcon,
  PaletteOutlined,
  ChatBubbleOutline,
  PersonAddOutlined,
  PersonRemoveOutlined,
  ReportProblemOutlined,
  CheckCircleOutline,
  StorefrontOutlined,
  FavoriteBorderOutlined,
  LockResetOutlined,
  EditOutlined,
  LocationOnOutlined,
  AccessTimeOutlined,
  MonetizationOnOutlined,
  VisibilityOutlined,
  FavoriteOutlined,
  FormatQuoteOutlined,
  LockOutlined,
  PeopleAltOutlined,
} from "@mui/icons-material";

import { ThemeContext } from "../Themes/ThemeProvider.tsx";
import { RankEffect } from "../StyledMUI/RankEffect.tsx";
import CustomizedTextField from "../StyledMUI/CustomizedTextField.tsx";
import ReportForm from "./UserForms/ReportForm.tsx";
import FavouritesArtwork from "./FavouritesArtwork.tsx";
import CommissionForm from "./CommissionForm.tsx";

import { UserGetAPI } from "../../API/UserAPI/GET.tsx";
import { UserPutAPI } from "../../API/UserAPI/PUT.tsx";
import { UserPostAPI } from "../../API/UserAPI/POST.tsx";
import { UserDeleteAPI } from "../../API/UserAPI/DELETE.tsx";
import { ArtworkGetAPI } from "../../API/ArtworkAPI/GET.tsx";
import { useChatPost } from "../../API/ChatAPT/POST.tsx";
import { useAuth } from "../../secure/AuthContext.tsx";

import { Artwork } from "../../Interfaces/ArtworkInterfaces.ts";
import { Irole } from "../../Interfaces/RoleInterfaces.ts";
import { ApiResponse } from "../../Interfaces/app.common.ts";
import { User } from "../../Interfaces/UserInterface.ts";

function CustomTabPanel(props: any) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`profile-tabpanel-${index}`}
      aria-labelledby={`profile-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3.5 }}>{children}</Box>}
    </div>
  );
}

CustomTabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

function a11yProps(index: any) {
  return {
    id: `profile-tab-${index}`,
    "aria-controls": `profile-tabpanel-${index}`,
  };
}

export default function ProfileUser() {
  const [showCommissionForm, setShowCommissionForm] = useState(false);
  const { createChat } = useChatPost();
  const [isFollowing, setIsFollowing] = useState(false);
  const [snackbarFollow, setSnackBarFollow] = useState(false);
  const [snackbarFollowError, setSnackbarFollowError] = useState<string | null>(null);

  // CURRENT SESSION USER
  let { user, setUser } = useAuth();
  const { getUserByIdUrl, checkFollowing } = UserGetAPI();
  const { changePassword, putProfile } = UserPutAPI();
  const { followUser } = UserPostAPI();
  const { unfollowUser } = UserDeleteAPI();

  // CURRENT QUERY BY PARAMS
  const [currentUser, setCurrentUser] = useState<User>(user!);

  const [snackbarChangePassword, setSnackbarChangePassword] = useState(false);
  const [snackbarChangePasswordError, setSnackbarChangePasswordError] = useState(false);

  const snackbarClose = (
    event?: React.SyntheticEvent | Event,
    reason?: SnackbarCloseReason
  ) => {
    if (reason === "clickaway") return;
    setSnackbarChangePassword(false);
    setSnackbarChangePasswordError(false);
    setSnackBarFollow(false);
    setSnackbarFollowError(null);
  };

  // CHANGE PASSWORD FORM
  const formik = useFormik({
    validateOnChange: false,
    validateOnBlur: false,
    initialValues: {
      oldPassword: "",
      password: "",
      confirmPassword: "",
    },
    validationSchema: Yup.object({
      oldPassword: Yup.string()
        .required("Vui lòng nhập mật khẩu hiện tại!")
        .min(5, "Tối thiểu 5 ký tự"),
      password: Yup.string()
        .required("Vui lòng nhập mật khẩu mới!")
        .min(5, "Tối thiểu 5 ký tự"),
      confirmPassword: Yup.string()
        .required("Vui lòng xác nhận lại mật khẩu mới!")
        .min(5, "Tối thiểu 5 ký tự"),
    }),
    onSubmit: (values) => {
      if (values.confirmPassword !== values.password) {
        alert("Mật khẩu mới và xác nhận mật khẩu không trùng khớp!");
      } else {
        let checkChangePassword: any;
        const ChangePass = async () => {
          try {
            checkChangePassword = await changePassword(
              values.oldPassword,
              values.password
            ).then((res: any) => res.data);
            if (String(checkChangePassword?.status) !== "error") {
              setSnackbarChangePassword(true);
              formik.resetForm();
            } else {
              setSnackbarChangePasswordError(true);
            }
          } catch (err) {
            setSnackbarChangePasswordError(true);
          }
        };
        ChangePass();
      }
    },
  });

  // FORMAT TIME AGO
  const timeAgo = (dateString?: string) => {
    if (!dateString) return "Chưa cập nhật";
    const now: any = new Date();
    const date: any = new Date(dateString);
    if (isNaN(date.getTime())) return "Chưa cập nhật";
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);

    if (diffSec < 60) return "Vừa xong";
    if (diffMin < 60) return `${diffMin} phút trước`;
    if (diffHr < 24) return `${diffHr} giờ trước`;
    if (diffDay === 1) return "Hôm qua";
    if (diffDay < 7) return `${diffDay} ngày trước`;
    if (diffDay < 30) return `${Math.floor(diffDay / 7)} tuần trước`;
    if (diffDay < 365) return `${Math.floor(diffDay / 30)} tháng trước`;
    return `${Math.floor(diffDay / 365)} năm trước`;
  };

  // EDIT PROFILE FORM
  const F4k = useFormik({
    enableReinitialize: true,
    validateOnChange: false,
    validateOnBlur: false,
    initialValues: {
      firstName: user?.firstName || "",
      biography: user?.biography || "",
      address: user?.address || "",
      lastName: user?.lastName || "",
      date: user?.dateOfBirth || "",
      phoneNumber: user?.phoneNumber || "",
    },
    validationSchema: Yup.object({
      firstName: Yup.string().max(255, "Tối đa 255 ký tự"),
      lastName: Yup.string().max(255, "Tối đa 255 ký tự"),
      date: Yup.date()
        .transform(function (value, originalValue) {
          if (this.isType(value)) return value;
          return parse(originalValue, "dd/MM/yyyy", new Date());
        })
        .typeError("Vui lòng nhập định dạng ngày hợp lệ")
        .max(new Date().getFullYear(), "Năm sinh không thể ở tương lai"),
      address: Yup.string().max(255, "Địa chỉ tối đa 255 ký tự"),
      biography: Yup.string().max(255, "Tiểu sử tối đa 255 ký tự"),
      phoneNumber: Yup.string()
        .min(8, "Số điện thoại từ 8-20 ký tự")
        .max(20, "Số điện thoại từ 8-20 ký tự")
        .matches(/^\d+$/, "Số điện thoại không đúng định dạng"),
    }),
    onSubmit: (values) => {
      let checkChangeProfile: any;
      const EditProfile = async () => {
        try {
          checkChangeProfile = await putProfile({
            firstName: values.firstName,
            lastName: values.lastName,
            address: values.address,
            biography: values.biography,
            dateOfBirth: values.date,
            phoneNumber: values.phoneNumber,
          });
          setUser(checkChangeProfile.data);
          setCurrentUser(checkChangeProfile.data);
          if (String(checkChangeProfile.status) === "success") {
            setSnackbarChangePassword(true);
          } else {
            setSnackbarChangePasswordError(true);
          }
        } catch (err) {
          setSnackbarChangePasswordError(true);
        }
      };
      EditProfile();
    },
  });

  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const { getArtworksByUserId } = ArtworkGetAPI();
  const { PutCreatorAvaterPicture, PutCreatorBackgroundPicture } = UserPutAPI();
  const [previewProfile, setPreviewProfile] = useState<string>("");
  const [previewBackground, setPreviewBackground] = useState<string>("");
  const [open, setOpen] = useState(false);
  const handleClickOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  let { id } = useParams();
  const { theme } = useContext(ThemeContext);
  const [value, setValue] = useState(0);
  const navigate = useNavigate();

  const isMyProfile = Boolean(
    user?._id &&
    id &&
    String(id).toLowerCase() === String(user._id).toLowerCase()
  );

  const handleChange = (event: any, newValue: any) => {
    setValue(newValue);
  };

  useEffect(() => {
    const targetUserId = id || user?._id;
    if (!targetUserId || targetUserId === "undefined") return;

    const fetchArtworks = async () => {
      try {
        const data = await getArtworksByUserId(targetUserId as string);
        setArtworks(Array.isArray(data) ? data : (data as any)?.data || []);
      } catch (error) {
        setArtworks([]);
      }
    };

    fetchArtworks();
  }, [id, user?._id]);

  useEffect(() => {
    if (!user) {
      navigate("/");
      return;
    }
    if (!id || id === "undefined") {
      navigate("/characters");
      return;
    }

    const isCurrentLoggedIn =
      String(id).toLowerCase() === String(user._id).toLowerCase();

    if (isCurrentLoggedIn) {
      setCurrentUser(user);
      return;
    }

    const getUserProfile = async () => {
      try {
        const res: any = await getUserByIdUrl(id ? id : "0");
        const userData = res?.data || res;
        if (userData && (userData._id || userData.user_id)) {
          setCurrentUser({
            ...userData,
            _id: userData._id || userData.user_id,
            firstName: userData.firstName || userData.first_name || "",
            lastName: userData.lastName || userData.last_name || "",
            profilePicture: userData.profilePicture || userData.profile_picture || "",
            backgroundPicture: userData.backgroundPicture || userData.background_picture || "",
            followerCount: userData.followerCount ?? userData.follower_count ?? 0,
            allowCommission: userData.allowCommission ?? userData.allow_commission ?? false,
            dateOfBirth: userData.dateOfBirth || userData.date_of_birth || "",
            address: userData.address || "",
            phoneNumber: userData.phoneNumber || userData.phone_number || "",
            biography: userData.biography || "",
          });
        }
      } catch (err) {
        console.error("Failed to load user profile:", err);
      }
    };

    getUserProfile();
  }, [id, user]);

  useEffect(() => {
    const checkFollowStatus = async () => {
      if (currentUser?._id && user?._id && String(user._id).toLowerCase() !== String(currentUser._id).toLowerCase()) {
        try {
          const isFollowingResult = await checkFollowing(currentUser?._id?.toString() || "");
          setIsFollowing((prev) => (prev !== isFollowingResult ? isFollowingResult : prev));
        } catch (err: any) {
          setSnackbarFollowError(err.error?.message || "Failed to check follow status");
        }
      } else {
        setIsFollowing(false);
      }
    };

    checkFollowStatus();
  }, [user?._id, currentUser?._id]);

  // IMAGE UTILS
  function blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  }

  async function postImageToDatabase(base64Data: string, imageType: string) {
    if (imageType === "profilePicture") {
      const res = (await PutCreatorAvaterPicture(base64Data)) as any;
      if (res?.data) setUser(res.data);
    } else if (imageType === "backgroundPicture") {
      const res = (await PutCreatorBackgroundPicture(base64Data)) as any;
      if (res?.data) setUser(res.data);
    }
  }

  function resizeImage(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event: ProgressEvent<FileReader>) => {
        if (!event.target || !event.target.result) {
          reject(new Error("FileReader không trả về kết quả."));
          return;
        }
        const result = event.target.result;
        if (typeof result !== "string") {
          reject(new Error("Kết quả của FileReader không phải là string."));
          return;
        }
        const img = new Image();
        img.onload = () => {
          const originalWidth = img.width;
          const originalHeight = img.height;
          const maxDimension = 1920;
          let scale = 1;
          if (originalWidth > maxDimension || originalHeight > maxDimension) {
            scale = Math.min(maxDimension / originalWidth, maxDimension / originalHeight);
          } else {
            resolve(result);
            return;
          }
          const newWidth = Math.floor(originalWidth * scale);
          const newHeight = Math.floor(originalHeight * scale);
          const canvas = document.createElement("canvas");
          canvas.width = newWidth;
          canvas.height = newHeight;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Không thể lấy context canvas."));
            return;
          }
          ctx.drawImage(img, 0, 0, newWidth, newHeight);
          const base64 = canvas.toDataURL(file.type);
          resolve(base64);
        };
        img.onerror = (err) => reject(err);
        img.src = result;
      };
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  }

  const handleImageChange = async (e: any) => {
    const { name, files } = e.target;
    if (name === "profilePicture" || name === "backgroundPicture") {
      const file = files?.[0];
      if (file) {
        try {
          let base64Image;
          if (file.size > 4 * 1024 * 1024) {
            base64Image = await resizeImage(file);
          } else {
            base64Image = await blobToBase64(file);
          }
          await postImageToDatabase(base64Image, name);
          if (name === "profilePicture") {
            setPreviewProfile(base64Image);
          } else {
            setPreviewBackground(base64Image);
          }
        } catch (error) {}
      }
    }
  };

  // FOLLOW / UNFOLLOW
  const handleClick = async () => {
    if (!currentUser?._id) {
      setSnackbarFollowError("Không tìm thấy thông tin người dùng");
      return;
    }
    try {
      if (isFollowing) {
        await unfollowUser(currentUser._id as string);
        setIsFollowing(false);
        setCurrentUser((prev) =>
          prev ? { ...prev, followerCount: Math.max(0, (prev.followerCount || 0) - 1) } : prev
        );
        setSnackBarFollow(true);
      } else {
        await followUser(currentUser._id as string);
        setIsFollowing(true);
        setCurrentUser((prev) =>
          prev ? { ...prev, followerCount: (prev.followerCount || 0) + 1 } : prev
        );
        setSnackBarFollow(true);
      }
    } catch (err: any) {
      setSnackbarFollowError(err.error?.message || "Cập nhật theo dõi thất bại");
    }
  };

  // CHAT
  const handleChatting = async () => {
    if (!currentUser?._id) return;
    try {
      await createChat({ user2Id: currentUser._id });
    } catch (err) {}
    window.dispatchEvent(
      new CustomEvent("openChatWithUser", {
        detail: { targetUser: currentUser },
      })
    );
  };

  // FREE ARTWORKS LIST
  const freeArtworks = useMemo(() => artworks.filter((work) => !work.purchasable), [artworks]);
  const costArtworks = useMemo(() => artworks.filter((work) => work.purchasable), [artworks]);

  return (
    <Box sx={{ width: "100%", pb: 8 }}>
      {/* 1. HERO COVER BANNER */}
      <Box
        sx={{
          maxWidth: 1440,
          mx: "auto",
          px: { xs: 2, sm: 3, md: 4 },
          pt: 2,
        }}
      >
        <Box
          sx={{
            width: "100%",
            height: { xs: 240, sm: 320, md: 380 },
            borderRadius: "28px",
            overflow: "hidden",
            position: "relative",
            backgroundImage: `url('${
              isMyProfile
                ? (previewBackground || currentUser?.backgroundPicture || "/images/defaultbgr.jpg")
                : (currentUser?.backgroundPicture || "/images/defaultbgr.jpg")
            }')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            boxShadow: "0 12px 35px rgba(0, 0, 0, 0.15)",
          }}
        >
          {/* Dark Vignette Overlay */}
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(15, 23, 42, 0.75) 100%)",
            }}
          />

          {/* Edit Cover Image Button */}
          {isMyProfile && (
            <>
              <input
                accept=".png,.jpeg,.jpg,.tif,.gif"
                style={{ display: "none" }}
                id="backgroundPicture"
                name="backgroundPicture"
                type="file"
                onChange={handleImageChange}
              />
              <label htmlFor="backgroundPicture">
                <Button
                  component="span"
                  startIcon={<CameraAltIcon />}
                  sx={{
                    position: "absolute",
                    bottom: 20,
                    right: 20,
                    backgroundColor: "rgba(18, 24, 38, 0.78)",
                    backdropFilter: "blur(12px)",
                    color: "#ffffff",
                    borderRadius: "14px",
                    border: "1px solid rgba(255, 255, 255, 0.25)",
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: "0.88rem",
                    px: 2,
                    py: 0.9,
                    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.35)",
                    transition: "all 0.25s ease",
                    "&:hover": {
                      backgroundColor: "rgba(18, 24, 38, 0.95)",
                      borderColor: "#00b4db",
                      transform: "translateY(-1px)",
                    },
                  }}
                >
                  Đổi ảnh bìa
                </Button>
              </label>
            </>
          )}
        </Box>

        {/* 2. CREATOR BIO & IDENTITY CARD (GLASSMORPHISM) */}
        <Paper
          elevation={12}
          sx={{
            mt: { xs: -8, md: -10 },
            mx: { xs: 1.5, sm: 3, md: 4 },
            borderRadius: "26px",
            backgroundColor: "rgba(255, 255, 255, 0.92)",
            backdropFilter: "blur(24px)",
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.12)",
            border: "1px solid rgba(255, 255, 255, 0.8)",
            p: { xs: 3, sm: 3.5, md: 4 },
            position: "relative",
            zIndex: 2,
          }}
        >
          <Grid container spacing={3} alignItems="center">
            {/* Avatar & Edit badge */}
            <Grid item xs={12} md="auto">
              <Box
                sx={{
                  position: "relative",
                  width: { xs: 110, sm: 140 },
                  height: { xs: 110, sm: 140 },
                  mx: { xs: "auto", md: 0 },
                }}
              >
                <Avatar
                  src={
                    isMyProfile
                      ? (previewProfile || currentUser?.profilePicture || "/images/ava.jpg")
                      : (currentUser?.profilePicture || "/images/ava.jpg")
                  }
                  alt={currentUser?.firstName}
                  sx={{
                    width: "100%",
                    height: "100%",
                    border: "4px solid #ffffff",
                    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.2)",
                  }}
                />
                {isMyProfile && (
                  <>
                    <input
                      style={{ display: "none" }}
                      accept=".png,.jpeg,.jpg,.tif,.gif"
                      id="profilePicture"
                      name="profilePicture"
                      type="file"
                      onChange={handleImageChange}
                    />
                    <label htmlFor="profilePicture">
                      <Tooltip title="Cập nhật ảnh đại diện">
                        <IconButton
                          component="span"
                          sx={{
                            position: "absolute",
                            bottom: 2,
                            right: 2,
                            width: 38,
                            height: 38,
                            background: "linear-gradient(135deg, #00b4db, #0083b0)",
                            color: "#ffffff",
                            border: "2px solid #ffffff",
                            boxShadow: "0 4px 14px rgba(0, 180, 219, 0.45)",
                            "&:hover": {
                              background: "linear-gradient(135deg, #0083b0, #00b4db)",
                              transform: "scale(1.08)",
                            },
                          }}
                        >
                          <CameraAltIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                    </label>
                  </>
                )}
              </Box>
            </Grid>

            {/* Name, Rank & Quick Stats */}
            <Grid item xs={12} md>
              <Box sx={{ textAlign: { xs: "center", md: "left" } }}>
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1.5}
                  justifyContent={{ xs: "center", md: "flex-start" }}
                  flexWrap="wrap"
                >
                  <Typography
                    variant="h4"
                    component="h1"
                    sx={{
                      fontWeight: 800,
                      fontSize: { xs: "1.75rem", sm: "2.1rem" },
                      letterSpacing: "-0.5px",
                      color: "#1e293b",
                    }}
                  >
                    {currentUser?.firstName} {currentUser?.lastName}
                  </Typography>

                  {(currentUser?.roleID as Irole)?._id &&
                    [2, 3, 4, 5].includes(Number((currentUser?.roleID as Irole)._id)) && (
                      <Box sx={{ position: "relative", width: 75, height: 26, display: "inline-block" }}>
                        <RankEffect
                          type={Number((currentUser?.roleID as Irole)._id) as 2 | 3 | 4 | 5}
                        />
                      </Box>
                    )}
                </Stack>

                {/* Badges / Metrics */}
                <Stack
                  direction="row"
                  spacing={1.2}
                  flexWrap="wrap"
                  justifyContent={{ xs: "center", md: "flex-start" }}
                  sx={{ mt: 1.5, gap: 1 }}
                >
                  <Chip
                    icon={<PeopleAltIcon sx={{ fontSize: 17 }} />}
                    label={`${currentUser?.followerCount ?? 0} người theo dõi`}
                    variant="outlined"
                    sx={{
                      borderRadius: "12px",
                      fontWeight: 600,
                      borderColor: "rgba(0, 0, 0, 0.12)",
                      backgroundColor: "rgba(0, 0, 0, 0.02)",
                    }}
                  />
                  <Chip
                    icon={<PaletteOutlined sx={{ fontSize: 17 }} />}
                    label={`${artworks.length} tác phẩm`}
                    variant="outlined"
                    sx={{
                      borderRadius: "12px",
                      fontWeight: 600,
                      borderColor: "rgba(0, 0, 0, 0.12)",
                      backgroundColor: "rgba(0, 0, 0, 0.02)",
                    }}
                  />
                  {currentUser?.allowCommission ? (
                    <Chip
                      icon={<CheckCircleOutline sx={{ fontSize: 17 }} />}
                      label="Đang nhận vẽ Custom"
                      color="success"
                      sx={{ borderRadius: "12px", fontWeight: 600 }}
                    />
                  ) : (
                    <Chip
                      label="Tạm ngưng nhận vẽ"
                      variant="outlined"
                      sx={{ borderRadius: "12px", fontWeight: 500, color: "text.secondary" }}
                    />
                  )}
                </Stack>
              </Box>
            </Grid>

            {/* Action Buttons: Follow, Chat, Commission, Report */}
            {!isMyProfile && user && (
              <Grid item xs={12} lg="auto">
                <Stack
                  direction="row"
                  spacing={1.5}
                  justifyContent={{ xs: "center", md: "flex-end" }}
                  flexWrap="wrap"
                  sx={{ gap: 1 }}
                >
                  <Button
                    variant={isFollowing ? "outlined" : "contained"}
                    onClick={handleClick}
                    startIcon={isFollowing ? <PersonRemoveOutlined /> : <PersonAddOutlined />}
                    sx={{
                      borderRadius: "14px",
                      px: 2.5,
                      py: 1.1,
                      fontWeight: 700,
                      textTransform: "none",
                      fontSize: "0.95rem",
                      background: isFollowing ? "transparent" : "linear-gradient(135deg, #00b4db, #0083b0)",
                      borderColor: isFollowing ? "rgba(0, 0, 0, 0.25)" : "transparent",
                      color: isFollowing ? "inherit" : "#ffffff",
                      boxShadow: isFollowing ? "none" : "0 6px 18px rgba(0, 180, 219, 0.35)",
                      transition: "all 0.25s ease",
                      "&:hover": {
                        background: isFollowing ? "rgba(0, 0, 0, 0.04)" : "linear-gradient(135deg, #0083b0, #00b4db)",
                        transform: "translateY(-1px)",
                      },
                    }}
                  >
                    {isFollowing ? "Đang theo dõi" : "Theo dõi"}
                  </Button>

                  <Button
                    variant="contained"
                    onClick={handleChatting}
                    startIcon={<ChatBubbleOutline />}
                    sx={{
                      borderRadius: "14px",
                      px: 2.5,
                      py: 1.1,
                      fontWeight: 700,
                      textTransform: "none",
                      fontSize: "0.95rem",
                      backgroundColor: "#2c3e50",
                      color: "#ffffff",
                      boxShadow: "0 6px 18px rgba(44, 62, 80, 0.25)",
                      transition: "all 0.25s ease",
                      "&:hover": {
                        backgroundColor: "#1a252f",
                        transform: "translateY(-1px)",
                      },
                    }}
                  >
                    Nhắn tin
                  </Button>

                  {currentUser?.allowCommission && (
                    <Button
                      variant="contained"
                      onClick={() => setShowCommissionForm(true)}
                      startIcon={<ShoppingBagIcon />}
                      sx={{
                        borderRadius: "14px",
                        px: 2.5,
                        py: 1.1,
                        fontWeight: 700,
                        textTransform: "none",
                        fontSize: "0.95rem",
                        background: "linear-gradient(135deg, #11998e, #38ef7d)",
                        color: "#ffffff",
                        boxShadow: "0 6px 18px rgba(17, 153, 142, 0.35)",
                        transition: "all 0.25s ease",
                        "&:hover": {
                          background: "linear-gradient(135deg, #0e8076, #2ecc71)",
                          transform: "translateY(-1px)",
                        },
                      }}
                    >
                      Đặt vẽ Custom
                    </Button>
                  )}

                  <Button
                    variant="outlined"
                    color="error"
                    onClick={handleClickOpen}
                    startIcon={<ReportProblemOutlined />}
                    sx={{
                      borderRadius: "14px",
                      px: 2,
                      py: 1.1,
                      fontWeight: 600,
                      textTransform: "none",
                      fontSize: "0.9rem",
                    }}
                  >
                    Báo cáo
                  </Button>
                </Stack>
              </Grid>
            )}
          </Grid>
        </Paper>

        {/* 3. TABS NAVIGATION */}
        <Box sx={{ mt: 4, mx: { xs: 1.5, sm: 3, md: 4 } }}>
          <Box
            sx={{
              borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Tabs
              value={value}
              onChange={handleChange}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                "& .MuiTab-root": {
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: "1rem",
                  minHeight: 52,
                  px: { xs: 2, sm: 3 },
                  color: "text.secondary",
                  transition: "all 0.2s ease",
                  "&.Mui-selected": {
                    color: "#0083b0",
                  },
                },
                "& .MuiTabs-indicator": {
                  height: 3,
                  borderRadius: "3px",
                  background: "linear-gradient(90deg, #00b4db, #0083b0)",
                },
              }}
            >
              <Tab
                icon={<PaletteOutlined sx={{ mr: 0.5 }} />}
                iconPosition="start"
                label={`Tác phẩm (${freeArtworks.length})`}
                {...a11yProps(0)}
              />
              <Tab
                icon={<StorefrontOutlined sx={{ mr: 0.5 }} />}
                iconPosition="start"
                label={`Cửa hàng (${costArtworks.length})`}
                {...a11yProps(1)}
              />
              <Tab
                icon={<FavoriteBorderOutlined sx={{ mr: 0.5 }} />}
                iconPosition="start"
                label="Yêu thích"
                {...a11yProps(2)}
              />
              {isMyProfile && (
                <Tab
                  icon={<LockResetOutlined sx={{ mr: 0.5 }} />}
                  iconPosition="start"
                  label="Đổi mật khẩu"
                  {...a11yProps(3)}
                />
              )}
              {isMyProfile && (
                <Tab
                  icon={<EditOutlined sx={{ mr: 0.5 }} />}
                  iconPosition="start"
                  label="Chỉnh sửa hồ sơ"
                  {...a11yProps(4)}
                />
              )}
            </Tabs>
          </Box>

          {/* TAB 0: TÁC PHẨM & GIỚI THIỆU */}
          <CustomTabPanel value={value} index={0}>
            <Grid container spacing={3.5}>
              {/* Left Column: About Me Card */}
              <Grid item xs={12} md={4} lg={3.5}>
                <Paper
                  elevation={4}
                  sx={{
                    borderRadius: "22px",
                    p: 3,
                    backgroundColor: "rgba(255, 255, 255, 0.9)",
                    backdropFilter: "blur(18px)",
                    border: "1px solid rgba(0, 0, 0, 0.06)",
                    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.05)",
                    position: { md: "sticky" },
                    top: 85,
                  }}
                >
                  <Typography
                    variant="h6"
                    fontWeight="800"
                    sx={{
                      mb: 2,
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      color: "#1e293b",
                    }}
                  >
                    <InfoIcon sx={{ color: "#00b4db" }} />
                    Giới thiệu nghệ sĩ
                  </Typography>

                  {/* Biography Quote Callout */}
                  <Box
                    sx={{
                      p: 2,
                      mb: 3,
                      borderRadius: "14px",
                      backgroundColor: "rgba(0, 180, 219, 0.06)",
                      borderLeft: "4px solid #00b4db",
                      position: "relative",
                    }}
                  >
                    <FormatQuoteOutlined
                      sx={{
                        color: "rgba(0, 180, 219, 0.3)",
                        position: "absolute",
                        top: 6,
                        right: 8,
                        fontSize: 28,
                      }}
                    />
                    <Typography
                      variant="body2"
                      sx={{
                        fontStyle: "italic",
                        color: "#334155",
                        lineHeight: 1.6,
                        fontSize: "0.92rem",
                      }}
                    >
                      {currentUser?.biography || "Nghệ sĩ chưa cập nhật phần tiểu sử bản thân."}
                    </Typography>
                  </Box>

                  <Divider sx={{ mb: 2.5 }} />

                  {/* Information List */}
                  <Stack spacing={2}>
                    <Box display="flex" alignItems="center" gap={1.5}>
                      <CakeIcon sx={{ color: "#00b4db", fontSize: 20 }} />
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Ngày sinh
                        </Typography>
                        <Typography variant="body2" fontWeight="600">
                          {currentUser?.dateOfBirth || "Chưa cập nhật"}
                        </Typography>
                      </Box>
                    </Box>

                    <Box display="flex" alignItems="center" gap={1.5}>
                      <LocationOnOutlined sx={{ color: "#00b4db", fontSize: 20 }} />
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Khu vực / Địa chỉ
                        </Typography>
                        <Typography variant="body2" fontWeight="600">
                          {currentUser?.address || "Chưa cập nhật"}
                        </Typography>
                      </Box>
                    </Box>

                    <Box display="flex" alignItems="center" gap={1.5}>
                      <AccessTimeOutlined sx={{ color: "#00b4db", fontSize: 20 }} />
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Lần đăng nhập cuối
                        </Typography>
                        <Typography variant="body2" fontWeight="600">
                          {timeAgo(currentUser?.lastLogin as string)}
                        </Typography>
                      </Box>
                    </Box>

                    <Box display="flex" alignItems="center" gap={1.5}>
                      <PhoneIcon sx={{ color: "#00b4db", fontSize: 20 }} />
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Số điện thoại
                        </Typography>
                        <Typography variant="body2" fontWeight="600">
                          {currentUser?.phoneNumber || "Chưa cập nhật"}
                        </Typography>
                      </Box>
                    </Box>
                  </Stack>
                </Paper>
              </Grid>

              {/* Right Column: Free Artworks Grid */}
              <Grid item xs={12} md={8} lg={8.5}>
                <Box mb={2.5} display="flex" alignItems="center" justifyContent="space-between">
                  <Typography variant="h6" fontWeight="800" color="#1e293b">
                    Tác phẩm nổi bật ({freeArtworks.length})
                  </Typography>
                </Box>

                {freeArtworks.length === 0 ? (
                  <Paper
                    elevation={0}
                    sx={{
                      p: 6,
                      textAlign: "center",
                      borderRadius: "22px",
                      backgroundColor: "rgba(255, 255, 255, 0.7)",
                      backdropFilter: "blur(14px)",
                      border: "1px dashed rgba(0, 0, 0, 0.15)",
                    }}
                  >
                    <PaletteOutlined sx={{ fontSize: 56, color: "text.secondary", mb: 1.5, opacity: 0.6 }} />
                    <Typography variant="h6" fontWeight="700" color="text.secondary">
                      Chưa có tác phẩm nào
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Nghệ sĩ chưa đăng tải tác phẩm miễn phí nào vào bộ sưu tập.
                    </Typography>
                  </Paper>
                ) : (
                  <Grid container spacing={2.5}>
                    {freeArtworks.map((work) => (
                      <Grid item xs={12} sm={6} md={4} key={work._id}>
                        <Card
                          component={Link}
                          to={`/characters/artwork/${work._id}`}
                          sx={{
                            borderRadius: "18px",
                            overflow: "hidden",
                            textDecoration: "none",
                            display: "block",
                            boxShadow: "0 8px 24px rgba(0, 0, 0, 0.08)",
                            transition: "all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)",
                            position: "relative",
                            "&:hover": {
                              transform: "translateY(-6px)",
                              boxShadow: "0 16px 36px rgba(0, 180, 219, 0.22)",
                              "& .artwork-img": {
                                transform: "scale(1.06)",
                              },
                              "& .artwork-overlay": {
                                opacity: 1,
                              },
                            },
                          }}
                        >
                          <Box sx={{ position: "relative", height: 240, overflow: "hidden" }}>
                            {work.privacy === "private" && (
                              <Chip
                                icon={<LockOutlined sx={{ fontSize: "12px !important", color: "#fff" }} />}
                                label="Riêng tư"
                                size="small"
                                sx={{
                                  position: "absolute",
                                  top: 10,
                                  left: 10,
                                  zIndex: 2,
                                  backgroundColor: "rgba(211, 47, 47, 0.85)",
                                  color: "#fff",
                                  fontSize: "0.7rem",
                                  height: 22,
                                  fontWeight: 700,
                                }}
                              />
                            )}
                            {work.privacy === "followers" && (
                              <Chip
                                icon={<PeopleAltOutlined sx={{ fontSize: "12px !important", color: "#fff" }} />}
                                label="Followers"
                                size="small"
                                sx={{
                                  position: "absolute",
                                  top: 10,
                                  left: 10,
                                  zIndex: 2,
                                  backgroundColor: "rgba(237, 108, 2, 0.85)",
                                  color: "#fff",
                                  fontSize: "0.7rem",
                                  height: 22,
                                  fontWeight: 700,
                                }}
                              />
                            )}
                            <CardMedia
                              component="img"
                              className="artwork-img"
                              image={work.imageFile?.preview || work.imageFile?.image}
                              alt={work.artworkName}
                              sx={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                transition: "transform 0.4s ease",
                              }}
                            />
                            {/* Gradient Overlay */}
                            <Box
                              className="artwork-overlay"
                              sx={{
                                position: "absolute",
                                inset: 0,
                                background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.1) 60%)",
                                opacity: 0.85,
                                transition: "opacity 0.3s ease",
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "flex-end",
                                p: 2,
                              }}
                            >
                              <Typography
                                variant="subtitle1"
                                fontWeight="700"
                                sx={{ color: "#ffffff", lineHeight: 1.3 }}
                                noWrap
                              >
                                {work.artworkName}
                              </Typography>
                              <Stack direction="row" spacing={1.5} sx={{ mt: 0.5 }}>
                                <Box display="flex" alignItems="center" gap={0.5}>
                                  <FavoriteOutlined sx={{ fontSize: 14, color: "#ff4d4f" }} />
                                  <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.85)" }}>
                                    {work.likeCount ?? 0}
                                  </Typography>
                                </Box>
                                <Box display="flex" alignItems="center" gap={0.5}>
                                  <VisibilityOutlined sx={{ fontSize: 14, color: "#00b4db" }} />
                                  <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.85)" }}>
                                    {work.viewCount ?? 0}
                                  </Typography>
                                </Box>
                              </Stack>
                            </Box>
                          </Box>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Grid>
            </Grid>
          </CustomTabPanel>

          {/* TAB 1: CỬA HÀNG (FOR SALE) */}
          <CustomTabPanel value={value} index={1}>
            <Box mb={3} display="flex" alignItems="center" justifyContent="space-between">
              <Typography variant="h6" fontWeight="800" color="#1e293b">
                Tác phẩm thương mại ({costArtworks.length})
              </Typography>
            </Box>

            {costArtworks.length === 0 ? (
              <Paper
                elevation={0}
                sx={{
                  p: 6,
                  textAlign: "center",
                  borderRadius: "22px",
                  backgroundColor: "rgba(255, 255, 255, 0.7)",
                  backdropFilter: "blur(14px)",
                  border: "1px dashed rgba(0, 0, 0, 0.15)",
                }}
              >
                <StorefrontOutlined sx={{ fontSize: 56, color: "text.secondary", mb: 1.5, opacity: 0.6 }} />
                <Typography variant="h6" fontWeight="700" color="text.secondary">
                  Chưa có tác phẩm thương mại
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Nghệ sĩ chưa đăng bán tác phẩm nào trong cửa hàng.
                </Typography>
              </Paper>
            ) : (
              <Grid container spacing={3}>
                {costArtworks.map((work) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={work._id}>
                    <Card
                      component={Link}
                      to={`/characters/artwork/${work._id}`}
                      sx={{
                        borderRadius: "20px",
                        overflow: "hidden",
                        textDecoration: "none",
                        display: "block",
                        backgroundColor: "#ffffff",
                        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.08)",
                        transition: "all 0.3s ease",
                        "&:hover": {
                          transform: "translateY(-6px)",
                          boxShadow: "0 18px 40px rgba(0, 180, 219, 0.25)",
                          "& .shop-img": {
                            transform: "scale(1.05)",
                          },
                        },
                      }}
                    >
                      <Box sx={{ position: "relative", height: 230, overflow: "hidden" }}>
                        {work.privacy === "private" && (
                          <Chip
                            icon={<LockOutlined sx={{ fontSize: "12px !important", color: "#fff" }} />}
                            label="Riêng tư"
                            size="small"
                            sx={{
                              position: "absolute",
                              top: 10,
                              left: 10,
                              zIndex: 2,
                              backgroundColor: "rgba(211, 47, 47, 0.85)",
                              color: "#fff",
                              fontSize: "0.7rem",
                              height: 22,
                              fontWeight: 700,
                            }}
                          />
                        )}
                        {work.privacy === "followers" && (
                          <Chip
                            icon={<PeopleAltOutlined sx={{ fontSize: "12px !important", color: "#fff" }} />}
                            label="Followers"
                            size="small"
                            sx={{
                              position: "absolute",
                              top: 10,
                              left: 10,
                              zIndex: 2,
                              backgroundColor: "rgba(237, 108, 2, 0.85)",
                              color: "#fff",
                              fontSize: "0.7rem",
                              height: 22,
                              fontWeight: 700,
                            }}
                          />
                        )}
                        <CardMedia
                          component="img"
                          className="shop-img"
                          image={work.imageFile?.preview || work.imageFile?.image}
                          alt={work.artworkName}
                          sx={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            transition: "transform 0.4s ease",
                          }}
                        />
                        {/* Price Badge */}
                        <Chip
                          icon={<MonetizationOnOutlined sx={{ fontSize: 16, color: "#ffd700 !important" }} />}
                          label={work.price ? `${Number(work.price).toLocaleString()} Coins` : "Miễn phí"}
                          sx={{
                            position: "absolute",
                            top: 12,
                            right: 12,
                            backgroundColor: "rgba(18, 24, 38, 0.85)",
                            backdropFilter: "blur(10px)",
                            color: "#ffffff",
                            fontWeight: 700,
                            fontSize: "0.85rem",
                            borderRadius: "10px",
                            border: "1px solid rgba(255, 215, 0, 0.4)",
                            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
                          }}
                        />
                      </Box>
                      <CardContent sx={{ p: 2.5 }}>
                        <Typography variant="subtitle1" fontWeight="700" color="#1e293b" noWrap>
                          {work.artworkName}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                          Tác giả: {currentUser?.firstName} {currentUser?.lastName}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </CustomTabPanel>

          {/* TAB 2: YÊU THÍCH */}
          <CustomTabPanel value={value} index={2}>
            {currentUser && <FavouritesArtwork userId={currentUser?._id} />}
          </CustomTabPanel>

          {/* TAB 3: ĐỔI MẬT KHẨU (OWNER ONLY) */}
          {isMyProfile && (
            <CustomTabPanel value={value} index={3}>
              <Paper
                elevation={6}
                sx={{
                  maxWidth: 600,
                  mx: "auto",
                  p: { xs: 3, sm: 4.5 },
                  borderRadius: "24px",
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  backdropFilter: "blur(20px)",
                  boxShadow: "0 15px 40px rgba(0, 0, 0, 0.08)",
                  border: "1px solid rgba(0, 0, 0, 0.06)",
                }}
              >
                <Box textAlign="center" mb={3.5}>
                  <Box
                    sx={{
                      width: 54,
                      height: 54,
                      mx: "auto",
                      mb: 1.5,
                      borderRadius: "16px",
                      background: "linear-gradient(135deg, #00b4db, #0083b0)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 8px 20px rgba(0, 180, 219, 0.35)",
                    }}
                  >
                    <LockResetOutlined sx={{ color: "#ffffff", fontSize: 30 }} />
                  </Box>
                  <Typography variant="h5" fontWeight="800" color="#1e293b">
                    Thay đổi mật khẩu
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Cập nhật mật khẩu bảo vệ an toàn cho tài khoản của bạn
                  </Typography>
                </Box>

                <form onSubmit={formik.handleSubmit}>
                  <Grid container spacing={2.5}>
                    <Grid item xs={12}>
                      <CustomizedTextField
                        id="oldPassword"
                        label="Mật khẩu hiện tại"
                        name="oldPassword"
                        type="password"
                        fullWidth
                        value={formik.values.oldPassword}
                        onChange={formik.handleChange}
                        error={Boolean(formik.errors.oldPassword)}
                        helperText={formik.errors.oldPassword}
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <CustomizedTextField
                        id="password"
                        label="Mật khẩu mới"
                        name="password"
                        type="password"
                        fullWidth
                        value={formik.values.password}
                        onChange={formik.handleChange}
                        error={Boolean(formik.errors.password)}
                        helperText={formik.errors.password}
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <CustomizedTextField
                        id="confirmPassword"
                        label="Xác nhận mật khẩu mới"
                        name="confirmPassword"
                        type="password"
                        fullWidth
                        value={formik.values.confirmPassword}
                        onChange={formik.handleChange}
                        error={Boolean(formik.errors.confirmPassword)}
                        helperText={formik.errors.confirmPassword}
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <Button
                        variant="contained"
                        type="submit"
                        fullWidth
                        sx={{
                          py: 1.4,
                          borderRadius: "14px",
                          fontWeight: 700,
                          fontSize: "1rem",
                          textTransform: "none",
                          background: "linear-gradient(135deg, #00b4db, #0083b0)",
                          boxShadow: "0 6px 20px rgba(0, 180, 219, 0.35)",
                          "&:hover": {
                            background: "linear-gradient(135deg, #0083b0, #00b4db)",
                            transform: "translateY(-1px)",
                          },
                        }}
                      >
                        Cập nhật mật khẩu
                      </Button>
                    </Grid>
                  </Grid>
                </form>
              </Paper>
            </CustomTabPanel>
          )}

          {/* TAB 4: CHỈNH SỬA HỒ SƠ (OWNER ONLY) */}
          {isMyProfile && (
            <CustomTabPanel value={value} index={4}>
              <Paper
                elevation={6}
                sx={{
                  maxWidth: 680,
                  mx: "auto",
                  p: { xs: 3, sm: 4.5 },
                  borderRadius: "24px",
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  backdropFilter: "blur(20px)",
                  boxShadow: "0 15px 40px rgba(0, 0, 0, 0.08)",
                  border: "1px solid rgba(0, 0, 0, 0.06)",
                }}
              >
                <Box textAlign="center" mb={3.5}>
                  <Box
                    sx={{
                      width: 54,
                      height: 54,
                      mx: "auto",
                      mb: 1.5,
                      borderRadius: "16px",
                      background: "linear-gradient(135deg, #00b4db, #0083b0)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 8px 20px rgba(0, 180, 219, 0.35)",
                    }}
                  >
                    <EditOutlined sx={{ color: "#ffffff", fontSize: 30 }} />
                  </Box>
                  <Typography variant="h5" fontWeight="800" color="#1e293b">
                    Chỉnh sửa thông tin cá nhân
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Cập nhật thông tin hiển thị trên hồ sơ nghệ sĩ của bạn
                  </Typography>
                </Box>

                <form onSubmit={F4k.handleSubmit}>
                  <Grid container spacing={2.5}>
                    <Grid item xs={12} sm={6}>
                      <CustomizedTextField
                        id="firstName"
                        label="Tên"
                        name="firstName"
                        fullWidth
                        value={F4k.values.firstName}
                        onChange={F4k.handleChange}
                        error={Boolean(F4k.errors.firstName)}
                        helperText={F4k.errors.firstName}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <CustomizedTextField
                        id="lastName"
                        label="Họ"
                        name="lastName"
                        fullWidth
                        value={F4k.values.lastName}
                        onChange={F4k.handleChange}
                        error={Boolean(F4k.errors.lastName)}
                        helperText={F4k.errors.lastName}
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <CustomizedTextField
                        id="address"
                        label="Địa chỉ"
                        name="address"
                        fullWidth
                        value={F4k.values.address}
                        onChange={F4k.handleChange}
                        error={Boolean(F4k.errors.address)}
                        helperText={F4k.errors.address}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <CustomizedTextField
                        label="Ngày sinh (yyyy/MM/dd)"
                        name="date"
                        fullWidth
                        value={F4k.values.date}
                        onChange={F4k.handleChange}
                        error={Boolean(F4k.errors.date)}
                        helperText={F4k.errors.date}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <CustomizedTextField
                        id="phoneNumber"
                        label="Số điện thoại"
                        name="phoneNumber"
                        fullWidth
                        value={F4k.values.phoneNumber}
                        onChange={F4k.handleChange}
                        error={Boolean(F4k.errors.phoneNumber)}
                        helperText={F4k.errors.phoneNumber}
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <CustomizedTextField
                        id="biography"
                        label="Tiểu sử / Giới thiệu bản thân"
                        name="biography"
                        fullWidth
                        multiline
                        rows={3}
                        value={F4k.values.biography}
                        onChange={F4k.handleChange}
                        error={Boolean(F4k.errors.biography)}
                        helperText={F4k.errors.biography}
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <Button
                        variant="contained"
                        type="submit"
                        fullWidth
                        sx={{
                          py: 1.4,
                          borderRadius: "14px",
                          fontWeight: 700,
                          fontSize: "1rem",
                          textTransform: "none",
                          background: "linear-gradient(135deg, #00b4db, #0083b0)",
                          boxShadow: "0 6px 20px rgba(0, 180, 219, 0.35)",
                          "&:hover": {
                            background: "linear-gradient(135deg, #0083b0, #00b4db)",
                            transform: "translateY(-1px)",
                          },
                        }}
                      >
                        Lưu thông tin hồ sơ
                      </Button>
                    </Grid>
                  </Grid>
                </form>
              </Paper>
            </CustomTabPanel>
          )}
        </Box>
      </Box>

      {/* POPUP COMMISSION FORM */}
      {showCommissionForm && (
        <CommissionForm onClose={() => setShowCommissionForm(false)} />
      )}

      {/* POPUP REPORT DIALOG */}
      <Dialog
        open={open}
        onClose={handleClose}
        BackdropProps={{
          sx: { backgroundColor: "rgba(0, 0, 0, 0.6)", backdropFilter: "blur(6px)" },
        }}
      >
        <ReportForm
          reporterId={String(user?._id)}
          reportedId={String(currentUser?._id)}
          onClose={() => setOpen(false)}
        />
      </Dialog>

      {/* SNACKBAR ALERTS */}
      <Snackbar
        open={snackbarChangePassword}
        autoHideDuration={2500}
        onClose={snackbarClose}
      >
        <Alert onClose={snackbarClose} severity="success" variant="filled" sx={{ width: "100%", borderRadius: "12px" }}>
          Cập nhật thành công!
        </Alert>
      </Snackbar>

      <Snackbar
        open={snackbarChangePasswordError}
        autoHideDuration={2500}
        onClose={snackbarClose}
      >
        <Alert onClose={snackbarClose} severity="error" variant="filled" sx={{ width: "100%", borderRadius: "12px" }}>
          Cập nhật thất bại. Vui lòng thử lại!
        </Alert>
      </Snackbar>

      <Snackbar
        open={snackbarFollow}
        autoHideDuration={2500}
        onClose={snackbarClose}
      >
        <Alert onClose={snackbarClose} severity="success" variant="filled" sx={{ width: "100%", borderRadius: "12px" }}>
          {isFollowing ? "Đã theo dõi thành công!" : "Đã hủy theo dõi!"}
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!snackbarFollowError}
        autoHideDuration={2500}
        onClose={snackbarClose}
      >
        <Alert onClose={snackbarClose} severity="error" variant="filled" sx={{ width: "100%", borderRadius: "12px" }}>
          {snackbarFollowError}
        </Alert>
      </Snackbar>
    </Box>
  );
}

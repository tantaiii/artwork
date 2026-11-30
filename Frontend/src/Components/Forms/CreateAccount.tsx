import React, { useState } from "react";
import {
  Box,
  Button,
  Grid,
  Typography,
  Divider,
  Snackbar,
  Alert,
  Paper,
  CircularProgress,
  InputAdornment,
  IconButton,
  Fade,
  Stack,
  TextField,
} from "@mui/material";
import {
  EmailOutlined,
  LockOutlined,
  PersonOutlined,
  PhoneOutlined,
  HomeOutlined,
  InfoOutlined,
  MarkEmailReadOutlined,
  CheckCircleOutline,
  SendOutlined,
  Visibility,
  VisibilityOff,
  PersonAddAlt1Outlined,
} from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";

import Background from "../Themes/Background.jsx";
import LoadingScreen from "../LoadingScreens/LoadingScreenSpokes.jsx";

import { User } from "../../Interfaces/UserInterface";
import { UserPostAPI } from "../../API/UserAPI/POST.tsx";
import { UserGetAPI } from "../../API/UserAPI/GET.tsx";
import { MailPostAPI } from "../../API/MailAPI/POST.tsx";

let response: any = null;

// Style sáng màu, tương phản cao, chữ siêu rõ nét
const textFieldLightStyle = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "14px",
    color: "#0f172a",
    backgroundColor: "#f8fafc",
    fontWeight: 600,
    transition: "all 0.25s ease",
    "& fieldset": {
      borderColor: "#cbd5e1",
      borderWidth: "1.5px",
    },
    "&:hover fieldset": {
      borderColor: "#00b4db",
    },
    "&.Mui-focused": {
      backgroundColor: "#ffffff",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#00b4db",
      borderWidth: "2px",
      boxShadow: "0 0 0 4px rgba(0, 180, 219, 0.15)",
    },
    "&.Mui-disabled": {
      backgroundColor: "#f1f5f9",
      "& fieldset": {
        borderColor: "#e2e8f0",
      },
    },
  },
  "& .MuiInputBase-input": {
    color: "#0f172a",
    fontSize: "0.95rem",
    fontWeight: 600,
    "&.Mui-disabled": {
      WebkitTextFillColor: "#64748b",
    },
  },
  "& .MuiInputLabel-root": {
    color: "#334155",
    fontWeight: 600,
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: "#0284c7",
    fontWeight: 700,
  },
  "& .MuiFormHelperText-root": {
    color: "#dc2626",
    fontWeight: 600,
    marginLeft: "4px",
  },
  "& .MuiInputBase-input::placeholder": {
    color: "#94a3b8",
    opacity: 1,
  },
};

const iconStyle = { color: "#0284c7", fontSize: 20 };

function LoginAsGuest() {
  return (
    <Grid item xs={12} sx={{ textAlign: "center", pt: 1 }}>
      <Divider sx={{ mb: 2, "&::before, &::after": { borderColor: "#e2e8f0" } }}>
        <Typography variant="body2" sx={{ color: "#64748b", fontWeight: 600 }}>
          Hoặc
        </Typography>
      </Divider>
      <Typography
        component={Link}
        to="/"
        variant="body2"
        sx={{
          color: "#0284c7",
          fontWeight: 700,
          fontSize: "0.95rem",
          textDecoration: "none",
          transition: "all 0.2s ease",
          "&:hover": { textDecoration: "underline", color: "#0369a1" },
        }}
      >
        Đã có tài khoản? Đăng nhập ngay!
      </Typography>
    </Grid>
  );
}

export default function CreateAccount() {
  const { createUserAccount } = UserPostAPI();
  const { getCheckExistEmail } = UserGetAPI();
  const { sendMail } = MailPostAPI();

  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleOpenSnackbar = () => setOpen(true);
  const handleCloseSnackbar = (event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === "clickaway") return;
    setOpen(false);
    navigate("/");
  };

  const randomPicture = () => {
    const pictures = [
      "https://res.cloudinary.com/djprssm3o/image/upload/v1743701818/background/352d1352-e996-419a-999e-cf8978d98837.jpg",
    ];
    return pictures[Math.floor(Math.random() * pictures.length)];
  };

  const formik = useFormik({
    validateOnChange: false,
    validateOnBlur: false,
    initialValues: {
      profilePicture: randomPicture(),
      backgroundPicture: "",
      allowCommission: true,
      biography: "",
      role: 2,
      lastName: "",
      firstName: "",
      phone: "",
      address: "",
      email: "",
      password: "",
    },
    onSubmit: (values) => {
      const userPayload: Partial<User> = {
        email: values.email,
        password: values.password,
        phoneNumber: values.phone,
        firstName: values.firstName,
        lastName: values.lastName,
        address: values.address,
        biography: values.biography,
        profilePicture: values.profilePicture,
        backgroundPicture: values.backgroundPicture,
        allowCommission: values.allowCommission,
      };

      const submit = async () => {
        try {
          setIsLoading(true);
          await createUserAccount(userPayload);
          setIsLoading(false);
          handleOpenSnackbar();
        } catch (err) {
          setIsLoading(false);
        }
      };
      submit();
    },
    validationSchema: Yup.object({
      email: Yup.string()
        .email("Địa chỉ Email không hợp lệ!")
        .required("Vui lòng nhập Email!")
        .max(255, "Email tối đa 255 ký tự"),
      password: Yup.string()
        .required("Vui lòng nhập mật khẩu!")
        .min(6, "Mật khẩu phải từ 6 ký tự trở lên")
        .max(255, "Mật khẩu tối đa 255 ký tự"),
      biography: Yup.string()
        .required("Hãy giới thiệu đôi chút về bản thân!")
        .max(255, "Tiểu sử tối đa 255 ký tự"),
      phone: Yup.string()
        .required("Vui lòng nhập số điện thoại!")
        .min(8, "Số điện thoại từ 8-20 số")
        .max(20, "Số điện thoại từ 8-20 số")
        .matches(/^\d+$/, "Số điện thoại không hợp lệ"),
      address: Yup.string().max(255, "Địa chỉ tối đa 255 ký tự"),
      firstName: Yup.string().max(255, "Tối đa 255 ký tự").required("Vui lòng nhập Tên!"),
      lastName: Yup.string().max(255, "Tối đa 255 ký tự").required("Vui lòng nhập Họ!"),
    }),
  });

  // OTP STATE & LOGIC
  const [otp, setOtp] = useState<string>("");
  const [activeOTP, setActiveOTP] = useState<boolean>(false);
  const [otpButton, setOtpButton] = useState<boolean>(true);
  const [load, setLoad] = useState<boolean>(false);
  const [emailDisabled, setEmailDisabled] = useState<boolean>(false);

  const handleOTPChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    if (/^\d{0,6}$/.test(value)) {
      setOtp(value);
    }
  };

  const handleSendCode = async () => {
    const emailValue = formik.values.email.trim();

    if (emailValue) {
      const check = await getCheckExistEmail(emailValue);
      if (check === true) {
        alert("Email đã tồn tại trên hệ thống!");
        setLoad(false);
        setActiveOTP(false);
        setOtpButton(true);
        return;
      }

      if (otpButton) {
        setLoad(true);
        response = await sendMail(emailValue);
        setOtpButton(false);
        setLoad(false);
        if (response) {
          setEmailDisabled(true);
        } else {
          formik.setErrors({ email: "Gửi mã OTP thất bại. Vui lòng thử lại!" });
          setTimeout(() => formik.setErrors({ email: "" }), 3000);
        }
      } else {
        if (String(response) === String(otp)) {
          setActiveOTP(true);
        } else {
          formik.setErrors({ email: "Mã OTP không chính xác!" });
          setTimeout(() => formik.setErrors({ email: "" }), 3000);
        }
      }
    } else {
      formik.setErrors({ email: "Vui lòng nhập Email trước khi nhận OTP!" });
      setTimeout(() => formik.setErrors({ email: "" }), 3000);
    }
  };

  return (
    <Background>
      {isLoading && <LoadingScreen />}
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          py: { xs: 4, md: 6 },
          px: 2,
          backgroundColor: "rgba(15, 23, 42, 0.4)",
          backdropFilter: "blur(8px)",
        }}
      >
        <Fade in={true} timeout={400}>
          <Paper
            elevation={24}
            sx={{
              maxWidth: 640,
              width: "100%",
              borderRadius: "28px",
              p: { xs: 3, sm: 5 },
              backgroundColor: "rgba(255, 255, 255, 0.96)",
              backdropFilter: "blur(24px)",
              boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.2), 0 0 35px rgba(0, 180, 219, 0.12)",
              border: "1px solid rgba(255, 255, 255, 0.9)",
              color: "#0f172a",
            }}
          >
            {/* Header Tiêu Đề */}
            <Box textAlign="center" mb={3.5}>
              <Box
                sx={{
                  width: 60,
                  height: 60,
                  mx: "auto",
                  mb: 2,
                  borderRadius: "20px",
                  background: "linear-gradient(135deg, #00b4db 0%, #0083b0 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 10px 24px rgba(0, 180, 219, 0.4)",
                }}
              >
                <PersonAddAlt1Outlined sx={{ color: "#ffffff", fontSize: 34 }} />
              </Box>
              <Typography
                variant="h4"
                component="h1"
                sx={{
                  fontWeight: 900,
                  fontSize: { xs: "1.75rem", sm: "2rem" },
                  letterSpacing: "-0.5px",
                  background: "linear-gradient(135deg, #0284c7 0%, #00b4db 60%, #059669 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  mb: 0.8,
                }}
              >
                Đăng Ký Tài Khoản
              </Typography>
              <Typography variant="body2" sx={{ color: "#475569", fontSize: "0.92rem", fontWeight: 500 }}>
                Tham gia cộng đồng sáng tạo nghệ thuật ArtHub ngay hôm nay
              </Typography>
            </Box>

            <Box component="form" onSubmit={formik.handleSubmit} noValidate>
              <Grid container spacing={2.5}>
                {/* Email Field */}
                <Grid item xs={12}>
                  <TextField
                    id="email"
                    label="Địa chỉ Email"
                    name="email"
                    placeholder="example@gmail.com"
                    autoComplete="email"
                    fullWidth
                    disabled={emailDisabled}
                    value={formik.values.email}
                    onChange={formik.handleChange}
                    error={Boolean(formik.errors.email)}
                    helperText={formik.errors.email}
                    sx={textFieldLightStyle}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailOutlined sx={iconStyle} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                {/* OTP Section */}
                <Grid item xs={12}>
                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <TextField
                      id="otp"
                      name="otp"
                      label="Mã OTP Email"
                      placeholder="Nhập 6 số OTP"
                      variant="outlined"
                      fullWidth
                      value={otp}
                      onChange={handleOTPChange}
                      inputProps={{ maxLength: 6 }}
                      disabled={activeOTP}
                      sx={{ ...textFieldLightStyle, flexGrow: 1 }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <MarkEmailReadOutlined sx={iconStyle} />
                          </InputAdornment>
                        ),
                      }}
                    />
                    <Button
                      variant={activeOTP ? "contained" : "outlined"}
                      onClick={handleSendCode}
                      disabled={activeOTP || load}
                      sx={{
                        height: "54px",
                        px: 3,
                        borderRadius: "14px",
                        fontWeight: 700,
                        textTransform: "none",
                        whiteSpace: "nowrap",
                        backgroundColor: activeOTP ? "#16a34a" : "rgba(0, 180, 219, 0.1)",
                        borderColor: activeOTP ? "#16a34a" : "#00b4db",
                        borderWidth: "1.5px",
                        color: activeOTP ? "#ffffff" : "#0284c7",
                        boxShadow: activeOTP ? "0 4px 14px rgba(22, 163, 74, 0.3)" : "none",
                        "&:hover": {
                          borderColor: "#00b4db",
                          backgroundColor: activeOTP ? "#15803d" : "rgba(0, 180, 219, 0.18)",
                        },
                      }}
                      startIcon={
                        load ? undefined : activeOTP ? (
                          <CheckCircleOutline />
                        ) : (
                          <SendOutlined />
                        )
                      }
                    >
                      {load ? (
                        <CircularProgress size={20} color="inherit" />
                      ) : activeOTP ? (
                        "Đã xác thực"
                      ) : otpButton ? (
                        "Gửi mã OTP"
                      ) : (
                        "Xác thực"
                      )}
                    </Button>
                  </Stack>
                </Grid>

                {/* Password Field */}
                <Grid item xs={12}>
                  <TextField
                    id="password"
                    label="Mật khẩu"
                    name="password"
                    placeholder="Tối thiểu 6 ký tự"
                    type={showPassword ? "text" : "password"}
                    fullWidth
                    autoComplete="new-password"
                    value={formik.values.password}
                    onChange={formik.handleChange}
                    error={Boolean(formik.errors.password)}
                    helperText={formik.errors.password}
                    sx={textFieldLightStyle}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlined sx={iconStyle} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                            sx={{ color: "#64748b" }}
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                {/* First Name & Last Name */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    id="firstName"
                    label="Tên"
                    name="firstName"
                    placeholder="VD: Tuấn"
                    fullWidth
                    value={formik.values.firstName}
                    onChange={formik.handleChange}
                    error={Boolean(formik.errors.firstName)}
                    helperText={formik.errors.firstName}
                    sx={textFieldLightStyle}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutlined sx={iconStyle} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    id="lastName"
                    label="Họ"
                    name="lastName"
                    placeholder="VD: Nguyễn"
                    fullWidth
                    value={formik.values.lastName}
                    onChange={formik.handleChange}
                    error={Boolean(formik.errors.lastName)}
                    helperText={formik.errors.lastName}
                    sx={textFieldLightStyle}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutlined sx={iconStyle} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                {/* Phone Field */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    id="phone"
                    label="Số điện thoại"
                    name="phone"
                    placeholder="0912345678"
                    autoComplete="tel"
                    fullWidth
                    value={formik.values.phone}
                    onChange={formik.handleChange}
                    error={Boolean(formik.errors.phone)}
                    helperText={formik.errors.phone}
                    sx={textFieldLightStyle}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PhoneOutlined sx={iconStyle} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                {/* Address Field */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    id="address"
                    label="Địa chỉ (Tùy chọn)"
                    name="address"
                    placeholder="Đà Nẵng, Việt Nam"
                    fullWidth
                    value={formik.values.address}
                    onChange={formik.handleChange}
                    error={Boolean(formik.errors.address)}
                    helperText={formik.errors.address}
                    sx={textFieldLightStyle}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <HomeOutlined sx={iconStyle} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                {/* Biography Field */}
                <Grid item xs={12}>
                  <TextField
                    id="biography"
                    label="Tiểu sử bản thân"
                    name="biography"
                    placeholder="Giới thiệu phong cách vẽ, sở thích hoặc kinh nghiệm của bạn..."
                    fullWidth
                    multiline
                    rows={3}
                    value={formik.values.biography}
                    onChange={formik.handleChange}
                    error={Boolean(formik.errors.biography)}
                    helperText={formik.errors.biography}
                    sx={textFieldLightStyle}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start" sx={{ alignSelf: "flex-start", mt: 1 }}>
                          <InfoOutlined sx={iconStyle} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                {/* Submit Button */}
                <Grid item xs={12} sx={{ mt: 1 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    size="large"
                    disabled={!activeOTP}
                    startIcon={<CheckCircleOutline />}
                    sx={{
                      py: 1.5,
                      borderRadius: "14px",
                      fontSize: "1rem",
                      fontWeight: 700,
                      textTransform: "none",
                      background: activeOTP
                        ? "linear-gradient(135deg, #00b4db 0%, #0083b0 100%)"
                        : "#e2e8f0",
                      color: activeOTP ? "#ffffff" : "#94a3b8",
                      boxShadow: activeOTP ? "0 8px 24px rgba(0, 180, 219, 0.35)" : "none",
                      transition: "all 0.25s ease-in-out",
                      "&:hover": {
                        background: activeOTP
                          ? "linear-gradient(135deg, #00c6ff 0%, #0072ff 100%)"
                          : "#e2e8f0",
                        transform: activeOTP ? "translateY(-2px)" : "none",
                        boxShadow: activeOTP ? "0 12px 30px rgba(0, 180, 219, 0.5)" : "none",
                      },
                    }}
                  >
                    {activeOTP ? "Tạo Tài Khoản" : "Vui lòng xác thực OTP trước"}
                  </Button>
                </Grid>

                {/* Footer Link */}
                <LoginAsGuest />
              </Grid>
            </Box>
          </Paper>
        </Fade>
      </Box>

      {/* Snackbar Alert */}
      <Snackbar
        open={open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          sx={{ width: "100%", borderRadius: "14px", fontWeight: 700 }}
          variant="filled"
        >
          🎉 Đăng ký tài khoản thành công! Đang chuyển đến trang đăng nhập...
        </Alert>
      </Snackbar>
    </Background>
  );
}

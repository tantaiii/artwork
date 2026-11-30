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
  Visibility,
  VisibilityOff,
  CheckCircleOutline,
  SendOutlined,
  ArrowBack,
  LockResetOutlined,
} from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";

import Background from "../Themes/Background.jsx";
import { UserGetAPI } from "../../API/UserAPI/GET.tsx";
import { MailPostAPI } from "../../API/MailAPI/POST.tsx";
import { UserPostAPI } from "../../API/UserAPI/POST.tsx";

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

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [serverOtp, setServerOtp] = useState<string>("");
  const [otp, setOtp] = useState<string>("");
  const [activeOTP, setActiveOTP] = useState<boolean>(false);
  const [otpButton, setOtpButton] = useState<boolean>(true);
  const [load, setLoad] = useState<boolean>(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">("success");

  const { getCheckExistEmail } = UserGetAPI();
  const { resetPassword } = UserPostAPI();
  const { sendMail } = MailPostAPI();

  const formik = useFormik({
    validateOnChange: false,
    validateOnBlur: true,
    initialValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
    validationSchema: Yup.object({
      email: Yup.string()
        .email("Email không hợp lệ!")
        .required("Vui lòng nhập Email!")
        .max(255, "Email tối đa 255 ký tự"),
      password: Yup.string()
        .required("Vui lòng nhập mật khẩu mới!")
        .min(6, "Mật khẩu tối thiểu 6 ký tự"),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref("password")], "Mật khẩu xác nhận không khớp!")
        .required("Vui lòng xác nhận mật khẩu mới!"),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      if (!activeOTP) {
        setSnackbarMsg("Vui lòng xác thực mã OTP trước khi đặt lại mật khẩu!");
        setSnackbarSeverity("error");
        setOpenSnackbar(true);
        setSubmitting(false);
        return;
      }

      try {
        await resetPassword({ email: values.email, password: values.password });
        setSnackbarMsg("Đặt lại mật khẩu thành công! Đang chuyển đến trang đăng nhập...");
        setSnackbarSeverity("success");
        setOpenSnackbar(true);
        setTimeout(() => {
          navigate("/");
        }, 1800);
      } catch {
        setSnackbarMsg("Lỗi khi đặt lại mật khẩu. Vui lòng thử lại!");
        setSnackbarSeverity("error");
        setOpenSnackbar(true);
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleOTPChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    if (/^\d{0,6}$/.test(value)) {
      setOtp(value);
    }
  };

  const handleSendCode = async () => {
    const email = formik.values.email.trim();
    if (!email) {
      formik.setFieldError("email", "Vui lòng nhập email trước!");
      return;
    }

    try {
      await Yup.string().email().validate(email);
    } catch {
      formik.setFieldError("email", "Email không đúng định dạng!");
      return;
    }

    try {
      setLoad(true);
      const exists = (await getCheckExistEmail(email)) as boolean;
      if (exists === false) {
        setSnackbarMsg("Email không tồn tại trong hệ thống. Vui lòng kiểm tra lại!");
        setSnackbarSeverity("error");
        setOpenSnackbar(true);
        setLoad(false);
        return;
      }

      if (otpButton) {
        const receivedOtp = await sendMail(email);
        setServerOtp(String(receivedOtp));
        setOtpButton(false);
        setSnackbarMsg("Mã OTP đã được gửi đến hộp thư email của bạn!");
        setSnackbarSeverity("success");
        setOpenSnackbar(true);
      } else {
        if (String(serverOtp) === String(otp)) {
          setActiveOTP(true);
          setSnackbarMsg("Xác thực OTP thành công! Vui lòng nhập mật khẩu mới.");
          setSnackbarSeverity("success");
          setOpenSnackbar(true);
        } else {
          setSnackbarMsg("Mã OTP không chính xác. Vui lòng kiểm tra lại!");
          setSnackbarSeverity("error");
          setOpenSnackbar(true);
        }
      }
    } catch {
      setSnackbarMsg("Lỗi kết nối khi gửi mã OTP!");
      setSnackbarSeverity("error");
      setOpenSnackbar(true);
    } finally {
      setLoad(false);
    }
  };

  return (
    <Background>
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          py: 4,
          px: 2,
          backgroundColor: "rgba(15, 23, 42, 0.4)",
          backdropFilter: "blur(8px)",
        }}
      >
        <Fade in={true} timeout={400}>
          <Paper
            elevation={24}
            sx={{
              maxWidth: 480,
              width: "100%",
              p: { xs: 3, sm: 4.5 },
              borderRadius: "28px",
              backgroundColor: "rgba(255, 255, 255, 0.96)",
              backdropFilter: "blur(24px)",
              border: "1px solid rgba(255, 255, 255, 0.9)",
              boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.2), 0 0 35px rgba(0, 180, 219, 0.12)",
              color: "#0f172a",
            }}
          >
            {/* Header Icon & Title */}
            <Box sx={{ textAlign: "center", mb: 3.5 }}>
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
                <LockResetOutlined sx={{ color: "#ffffff", fontSize: 34 }} />
              </Box>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 900,
                  fontSize: { xs: "1.75rem", sm: "2rem" },
                  letterSpacing: "-0.5px",
                  background: "linear-gradient(135deg, #0284c7 0%, #00b4db 60%, #059669 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  mb: 1,
                }}
              >
                Khôi Phục Mật Khẩu
              </Typography>
              <Typography variant="body2" sx={{ color: "#475569", fontSize: "0.92rem", fontWeight: 500 }}>
                Nhập email đã đăng ký để nhận mã OTP thiết lập lại mật khẩu
              </Typography>
            </Box>

            <form onSubmit={formik.handleSubmit} noValidate>
              <Grid container spacing={2.5}>
                {/* Email Field */}
                <Grid item xs={12}>
                  <TextField
                    id="email"
                    name="email"
                    label="Địa chỉ Email"
                    placeholder="example@gmail.com"
                    autoComplete="email"
                    disabled={activeOTP}
                    fullWidth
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

                {/* OTP Row */}
                <Grid item xs={12}>
                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <TextField
                      id="otp"
                      name="otp"
                      label="Mã OTP (6 chữ số)"
                      placeholder="123456"
                      variant="outlined"
                      value={otp}
                      disabled={activeOTP}
                      onChange={handleOTPChange}
                      inputProps={{ maxLength: 6 }}
                      sx={{ ...textFieldLightStyle, flexGrow: 1 }}
                    />
                    <Button
                      variant={activeOTP ? "contained" : "outlined"}
                      onClick={handleSendCode}
                      disabled={load || activeOTP}
                      startIcon={
                        load ? (
                          <CircularProgress size={18} color="inherit" />
                        ) : activeOTP ? (
                          <CheckCircleOutline />
                        ) : (
                          <SendOutlined />
                        )
                      }
                      sx={{
                        height: "54px",
                        px: 2.5,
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
                    >
                      {activeOTP ? "Đã xác thực" : otpButton ? "Gửi mã OTP" : "Xác thực OTP"}
                    </Button>
                  </Stack>
                </Grid>

                {/* New Password */}
                <Grid item xs={12}>
                  <TextField
                    id="password"
                    name="password"
                    label="Mật khẩu mới"
                    placeholder="Tối thiểu 6 ký tự"
                    type={showPassword ? "text" : "password"}
                    fullWidth
                    disabled={!activeOTP}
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
                            disabled={!activeOTP}
                            sx={{ color: "#64748b" }}
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                {/* Confirm Password */}
                <Grid item xs={12}>
                  <TextField
                    id="confirmPassword"
                    name="confirmPassword"
                    label="Xác nhận mật khẩu mới"
                    placeholder="Nhập lại mật khẩu mới"
                    type={showConfirmPassword ? "text" : "password"}
                    fullWidth
                    disabled={!activeOTP}
                    value={formik.values.confirmPassword}
                    onChange={formik.handleChange}
                    error={Boolean(formik.errors.confirmPassword)}
                    helperText={formik.errors.confirmPassword}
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
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            edge="end"
                            disabled={!activeOTP}
                            sx={{ color: "#64748b" }}
                          >
                            {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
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
                    disabled={formik.isSubmitting || !activeOTP}
                    sx={{
                      py: 1.4,
                      borderRadius: "14px",
                      fontWeight: 700,
                      fontSize: "1rem",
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
                    {formik.isSubmitting ? "Đang cập nhật..." : "Lưu mật khẩu mới"}
                  </Button>
                </Grid>

                {/* Back to Login */}
                <Grid item xs={12} sx={{ textAlign: "center", pt: 1 }}>
                  <Divider sx={{ my: 2, "&::before, &::after": { borderColor: "#e2e8f0" } }}>
                    <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600 }}>
                      Hoặc
                    </Typography>
                  </Divider>
                  <Button
                    component={Link}
                    to="/"
                    startIcon={<ArrowBack />}
                    sx={{
                      color: "#0284c7",
                      fontWeight: 700,
                      textTransform: "none",
                      fontSize: "0.95rem",
                      "&:hover": {
                        backgroundColor: "rgba(0, 180, 219, 0.08)",
                        color: "#0369a1",
                      },
                    }}
                  >
                    Quay lại Đăng nhập
                  </Button>
                </Grid>
              </Grid>
            </form>
          </Paper>
        </Fade>
      </Box>

      {/* Snackbar alerts */}
      <Snackbar
        open={openSnackbar}
        autoHideDuration={4000}
        onClose={() => setOpenSnackbar(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setOpenSnackbar(false)}
          severity={snackbarSeverity}
          sx={{ width: "100%", borderRadius: "14px", fontWeight: 700 }}
          variant="filled"
        >
          {snackbarMsg}
        </Alert>
      </Snackbar>
    </Background>
  );
}

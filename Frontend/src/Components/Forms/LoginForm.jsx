import React, { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Grid,
  Typography,
  Divider,
  InputAdornment,
  IconButton,
  Fade,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  EmailOutlined,
  LockOutlined,
  LoginOutlined,
  PaletteOutlined,
  Close,
} from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";

import LoginWithGoogle from "../../Login/Google/LoginWithGoogle";
import { CheckLogin } from "../../Login/Norm/NormalLogin.tsx";
import LoadingScreen from "../LoadingScreens/LoadingScreenSpokes.jsx";
import { useAuth } from "../../secure/AuthContext.tsx";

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
  },
  "& .MuiInputBase-input": {
    color: "#0f172a",
    fontSize: "0.95rem",
    fontWeight: 600,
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

export default function LoginForm({ disableOutsideClick, handleClick, backdrop, alternative }) {
  const [isLoading, setIsloading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { setAccessToken, setUser } = useAuth();
  const navigate = useNavigate();

  const formik = useFormik({
    validateOnBlur: true,
    validateOnChange: false,
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: Yup.object().shape({
      email: Yup.string()
        .email("Email không đúng định dạng!")
        .required("Vui lòng nhập Email!"),
      password: Yup.string().required("Vui lòng nhập mật khẩu!"),
    }),
    onSubmit: async (values) => {
      try {
        setIsloading(true);
        const response = await CheckLogin(values, { setAccessToken, setUser });
        setIsloading(false);

        if (!response) return;

        const roleName = response.role?.name;
        if (roleName === "Admin") {
          navigate("/admin");
        } else {
          navigate("/characters");
        }
        window.dispatchEvent(new Event("userLoggedIn"));
        if (disableOutsideClick && handleClick) {
          handleClick();
        }
      } catch (err) {
        setIsloading(false);
      }
    },
  });

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget && !disableOutsideClick && handleClick) {
      handleClick();
    }
  };

  const handleClickShowPassword = () => setShowPassword((show) => !show);

  return (
    <>
      {isLoading && <LoadingScreen />}
      <Box
        onClick={handleBackdropClick}
        className={backdrop}
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: backdrop ? "rgba(15, 23, 42, 0.65)" : "rgba(15, 23, 42, 0.4)",
          backdropFilter: "blur(10px)",
          p: 2,
        }}
      >
        <Fade in={true} timeout={400}>
          <Card
            elevation={24}
            sx={{
              maxWidth: 450,
              width: "100%",
              borderRadius: "28px",
              backgroundColor: "rgba(255, 255, 255, 0.96)",
              backdropFilter: "blur(24px)",
              boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.2), 0 0 35px rgba(0, 180, 219, 0.12)",
              border: "1px solid rgba(255, 255, 255, 0.9)",
              overflow: "hidden",
              position: "relative",
              color: "#0f172a",
            }}
          >
            {/* Close Button for popup mode */}
            {handleClick && !disableOutsideClick && (
              <IconButton
                onClick={handleClick}
                size="small"
                sx={{
                  position: "absolute",
                  top: 18,
                  right: 18,
                  color: "#64748b",
                  backgroundColor: "rgba(0, 0, 0, 0.05)",
                  "&:hover": {
                    color: "#0f172a",
                    backgroundColor: "rgba(0, 0, 0, 0.1)",
                  },
                }}
              >
                <Close fontSize="small" />
              </IconButton>
            )}

            <CardContent sx={{ p: { xs: 3, sm: 4.5 } }}>
              {/* Brand Icon & Heading */}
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
                  <PaletteOutlined sx={{ color: "#ffffff", fontSize: 34 }} />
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
                  Chào mừng trở lại!
                </Typography>
                <Typography variant="body2" sx={{ color: "#475569", fontSize: "0.92rem", fontWeight: 500 }}>
                  Đăng nhập để khám phá và chia sẻ các tác phẩm nghệ thuật
                </Typography>
              </Box>

              {/* Form Input Fields */}
              <Box component="form" onSubmit={formik.handleSubmit} noValidate>
                <Grid container spacing={2.5}>
                  {/* Email Field */}
                  <Grid item xs={12}>
                    <TextField
                      id="email"
                      name="email"
                      label="Địa chỉ Email"
                      placeholder="example@gmail.com"
                      variant="outlined"
                      fullWidth
                      value={formik.values.email}
                      onChange={formik.handleChange}
                      error={formik.touched.email && Boolean(formik.errors.email)}
                      helperText={formik.touched.email && formik.errors.email}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailOutlined sx={{ color: "#0284c7" }} />
                          </InputAdornment>
                        ),
                      }}
                      sx={textFieldLightStyle}
                    />
                  </Grid>

                  {/* Password Field */}
                  <Grid item xs={12}>
                    <TextField
                      id="password"
                      name="password"
                      label="Mật khẩu"
                      placeholder="••••••••"
                      type={showPassword ? "text" : "password"}
                      variant="outlined"
                      fullWidth
                      value={formik.values.password}
                      onChange={formik.handleChange}
                      error={formik.touched.password && Boolean(formik.errors.password)}
                      helperText={formik.touched.password && formik.errors.password}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LockOutlined sx={{ color: "#0284c7" }} />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={handleClickShowPassword} edge="end" sx={{ color: "#64748b" }}>
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                      sx={textFieldLightStyle}
                    />
                  </Grid>

                  {/* Submit Button */}
                  <Grid item xs={12}>
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      fullWidth
                      startIcon={<LoginOutlined />}
                      sx={{
                        py: 1.4,
                        borderRadius: "14px",
                        textTransform: "none",
                        fontSize: "1rem",
                        fontWeight: 700,
                        color: "#ffffff",
                        background: "linear-gradient(135deg, #00b4db 0%, #0083b0 100%)",
                        boxShadow: "0 8px 24px rgba(0, 180, 219, 0.35)",
                        transition: "all 0.25s ease-in-out",
                        "&:hover": {
                          background: "linear-gradient(135deg, #00c6ff 0%, #0072ff 100%)",
                          boxShadow: "0 12px 30px rgba(0, 180, 219, 0.5)",
                          transform: "translateY(-2px)",
                        },
                      }}
                    >
                      Đăng nhập
                    </Button>
                  </Grid>

                  {/* Register Link Button */}
                  <Grid item xs={12}>
                    <Button
                      component={Link}
                      to="/createaccount"
                      variant="outlined"
                      size="large"
                      fullWidth
                      sx={{
                        py: 1.25,
                        borderRadius: "14px",
                        textTransform: "none",
                        fontSize: "0.95rem",
                        fontWeight: 700,
                        color: "#0f172a",
                        borderColor: "#cbd5e1",
                        backgroundColor: "#f8fafc",
                        transition: "all 0.25s ease",
                        "&:hover": {
                          borderColor: "#00b4db",
                          backgroundColor: "rgba(0, 180, 219, 0.08)",
                          color: "#0083b0",
                          transform: "translateY(-1px)",
                        },
                      }}
                    >
                      Đăng ký tài khoản mới
                    </Button>
                  </Grid>

                  {/* Google Login */}
                  <Grid item xs={12}>
                    <LoginWithGoogle
                      disableOutsideClick={disableOutsideClick}
                      handleClick={handleClick}
                    />
                  </Grid>

                  {/* Guest & Forgot Password Options */}
                  {alternative && (
                    <Grid item xs={12}>
                      <Divider sx={{ my: 1.5, borderColor: "#e2e8f0" }}>
                        <Typography variant="caption" sx={{ color: "#64748b", px: 1, fontWeight: 600 }}>
                          Hoặc
                        </Typography>
                      </Divider>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mt={1}>
                        <Typography
                          component={Link}
                          to="/characters"
                          variant="body2"
                          sx={{
                            color: "#475569",
                            textDecoration: "none",
                            fontSize: "0.9rem",
                            fontWeight: 600,
                            transition: "all 0.2s ease",
                            "&:hover": { color: "#00b4db", textDecoration: "underline" },
                          }}
                        >
                          Tiếp tục với tư cách Khách
                        </Typography>
                        <Typography
                          component={Link}
                          to="/forgotpassword"
                          variant="body2"
                          sx={{
                            color: "#0284c7",
                            fontWeight: 700,
                            textDecoration: "none",
                            fontSize: "0.9rem",
                            transition: "all 0.2s ease",
                            "&:hover": { color: "#0369a1", textDecoration: "underline" },
                          }}
                        >
                          Quên mật khẩu?
                        </Typography>
                      </Box>
                    </Grid>
                  )}
                </Grid>
              </Box>
            </CardContent>
          </Card>
        </Fade>
      </Box>
    </>
  );
}

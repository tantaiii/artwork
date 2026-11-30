import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Grid,
  Typography,
  Paper,
  TextField,
  Snackbar,
  Alert,
  Backdrop,
  CircularProgress,
  Stack,
  Avatar,
  InputAdornment,
} from "@mui/material";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import SendIcon from "@mui/icons-material/Send";
import CloseIcon from "@mui/icons-material/Close";
import BrushIcon from "@mui/icons-material/Brush";
import { useFormik } from "formik";
import * as Yup from "yup";

import { UserGetAPI } from "../../API/UserAPI/GET.tsx";
import { CommissionPostAPI } from "../../API/CommissionAPI/POST.tsx";
import { useAuth } from "../../secure/AuthContext.tsx";

interface CommissionFormProps {
  onClose?: () => void;
}

export default function CommissionForm({ onClose }: CommissionFormProps) {
  const [receiver, setReceiver] = useState<any>(null);
  const [sendCompleted, setSendCompleted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const { createCommission } = CommissionPostAPI();

  const { getUserByIdUrl } = UserGetAPI();
  const getUserByIdUrlRef = useRef(getUserByIdUrl);
  useEffect(() => {
    getUserByIdUrlRef.current = getUserByIdUrl;
  }, [getUserByIdUrl]);

  const handleOpenSnackbar = () => setOpen(true);
  const handleCloseSnackbar = (event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === "clickaway") return;
    setOpen(false);
    if (sendCompleted) {
      if (onClose) onClose();
      navigate(`/characters/profile/${id}`);
    }
  };

  useEffect(() => {
    const fetchReceiver = async () => {
      if (!id) return;
      try {
        const response = await getUserByIdUrlRef.current(id);
        setReceiver(response.data);
      } catch (error) {
        console.error("Error fetching receiver:", error);
      }
    };
    fetchReceiver();
  }, [id]);

  const formik = useFormik({
    initialValues: {
      phoneNumber: user?.phoneNumber ?? "",
      email: user?.email ?? "",
      description: "",
    },
    validationSchema: Yup.object({
      phoneNumber: Yup.string().required("Please enter your contact phone number"),
      email: Yup.string().email("Invalid email address").required("Please enter your email"),
      description: Yup.string().required("Please describe your custom art request"),
    }),

    onSubmit: async (values) => {
      if (!receiver?._id) return;

      try {
        setLoading(true);
        await createCommission(String(receiver._id), {
          phoneNumber: values.phoneNumber,
          email: values.email,
          description: values.description,
        });

        setSendCompleted(true);
        handleOpenSnackbar();
        setTimeout(() => {
          if (onClose) onClose();
        }, 2000);
      } catch {
        setSendCompleted(false);
        handleOpenSnackbar();
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <>
      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 100 }}
        open={loading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>

      <Box
        sx={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(0, 0, 0, 0.6)",
          backdropFilter: "blur(8px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1300,
          p: 2,
        }}
      >
        <Paper
          elevation={12}
          sx={{
            maxWidth: 600,
            width: "100%",
            borderRadius: "24px",
            p: { xs: 3, sm: 4.5 },
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            boxShadow: "0 25px 60px rgba(0, 0, 0, 0.3)",
            border: "1px solid rgba(255, 255, 255, 0.6)",
          }}
        >
          {/* Header */}
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  p: 1.2,
                  borderRadius: "14px",
                  background: "linear-gradient(135deg, #00b4db, #0083b0)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <BrushIcon sx={{ fontSize: 24 }} />
              </Box>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: "-0.5px" }}>
                  Commission Request
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Request a custom digital art piece
                </Typography>
              </Box>
            </Stack>

            {onClose && (
              <Button
                onClick={onClose}
                sx={{ minWidth: "auto", p: 1, borderRadius: "50%", color: "text.secondary" }}
              >
                <CloseIcon />
              </Button>
            )}
          </Stack>

          {/* Artist Card */}
          {receiver && (
            <Box
              sx={{
                p: 2,
                borderRadius: "16px",
                backgroundColor: "rgba(0, 180, 219, 0.06)",
                border: "1px solid rgba(0, 180, 219, 0.2)",
                mb: 3,
                display: "flex",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Avatar
                src={receiver.profilePicture}
                sx={{ width: 48, height: 48, border: "2px solid #00b4db" }}
              />
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  Artist: {`${receiver.firstName ?? ""} ${receiver.lastName ?? ""}`.trim()}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  @{receiver.username || receiver.email?.split("@")[0] || "artist"}
                </Typography>
              </Box>
            </Box>
          )}

          <form onSubmit={formik.handleSubmit}>
            <Grid container spacing={2.5}>
              <Grid item xs={12} sm={6}>
                <TextField
                  id="phoneNumber"
                  name="phoneNumber"
                  label="Contact Phone"
                  placeholder="0356759177"
                  fullWidth
                  value={formik.values.phoneNumber}
                  onChange={formik.handleChange}
                  error={formik.touched.phoneNumber && Boolean(formik.errors.phoneNumber)}
                  helperText={formik.touched.phoneNumber && formik.errors.phoneNumber}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PhoneOutlinedIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "14px" } }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  id="email"
                  name="email"
                  label="Contact Email"
                  placeholder="yourname@gmail.com"
                  fullWidth
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  error={formik.touched.email && Boolean(formik.errors.email)}
                  helperText={formik.touched.email && formik.errors.email}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailOutlinedIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "14px" } }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  id="description"
                  name="description"
                  label="Detailed Art Requirements"
                  placeholder="Describe your character, background, theme, color scheme, dimensions, deadline..."
                  fullWidth
                  multiline
                  rows={4}
                  value={formik.values.description}
                  onChange={formik.handleChange}
                  error={formik.touched.description && Boolean(formik.errors.description)}
                  helperText={formik.touched.description && formik.errors.description}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start" sx={{ alignSelf: "flex-start", mt: 1 }}>
                        <DescriptionOutlinedIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "14px" } }}
                />
              </Grid>

              <Grid item xs={12}>
                <Stack direction="row" spacing={2} sx={{ mt: 1 }}>
                  {onClose && (
                    <Button
                      variant="outlined"
                      fullWidth
                      size="large"
                      onClick={onClose}
                      sx={{
                        borderRadius: "14px",
                        py: 1.2,
                        textTransform: "none",
                        fontWeight: 600,
                        borderColor: "rgba(0, 0, 0, 0.2)",
                        color: "text.primary",
                      }}
                    >
                      Cancel
                    </Button>
                  )}

                  <Button
                    variant="contained"
                    fullWidth
                    size="large"
                    type="submit"
                    startIcon={<SendIcon />}
                    sx={{
                      borderRadius: "14px",
                      py: 1.2,
                      textTransform: "none",
                      fontWeight: 700,
                      background: "linear-gradient(45deg, #00b4db, #0083b0)",
                      color: "#fff",
                      boxShadow: "0 4px 15px rgba(0, 180, 219, 0.35)",
                      "&:hover": {
                        background: "linear-gradient(45deg, #0083b0, #00b4db)",
                      },
                    }}
                  >
                    Submit Commission
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Box>

      <Snackbar open={open} autoHideDuration={4000} onClose={handleCloseSnackbar}>
        <Alert
          onClose={handleCloseSnackbar}
          severity={sendCompleted ? "success" : "error"}
          sx={{ width: "100%", borderRadius: "14px", fontWeight: 600 }}
          variant="filled"
        >
          {sendCompleted
            ? "🎉 Your commission request has been submitted to the artist!"
            : "Failed to send commission request. Please try again."}
        </Alert>
      </Snackbar>
    </>
  );
}

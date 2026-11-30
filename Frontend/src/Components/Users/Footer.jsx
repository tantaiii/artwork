import React, { useContext } from "react";
import { Container, Grid, Typography, IconButton, Button, Box, Stack, Divider } from "@mui/material";
import { ThemeContext } from "../Themes/ThemeProvider.tsx";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import FacebookIcon from "@mui/icons-material/Facebook";
import InstagramIcon from "@mui/icons-material/Instagram";
import PaletteIcon from "@mui/icons-material/Palette";
import "../../css/Footer.css";

export default function Footer() {
  const { theme } = useContext(ThemeContext);

  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: `rgba(${theme.rgbBackgroundColor || "255, 255, 255"}, 0.95)`,
        backdropFilter: "blur(16px)",
        color: theme.color,
        borderTop: "1px solid rgba(0, 0, 0, 0.08)",
        pt: { xs: 6, md: 8 },
        pb: 4,
        mt: 6,
        transition: theme.transition || "all 0.3s ease",
      }}
    >
      <Container maxWidth="xl" sx={{ px: { xs: 3, md: 5 } }}>
        <Grid container spacing={4} justifyContent="space-between">
          {/* Brand & Mission */}
          <Grid item xs={12} md={4}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
              <Box
                sx={{
                  p: 1,
                  borderRadius: "12px",
                  background: "linear-gradient(135deg, #00b4db, #0083b0)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <PaletteIcon sx={{ fontSize: 24 }} />
              </Box>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 900,
                  letterSpacing: "-0.5px",
                  background: "linear-gradient(135deg, #00b4db, #0083b0)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                ArtHub
              </Typography>
            </Stack>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ lineHeight: 1.8, maxWidth: "340px", mb: 3 }}
            >
              The premier platform for artists to showcase, connect, commission, and trade exceptional digital artwork.
            </Typography>

            <Stack direction="row" spacing={1}>
              <IconButton
                href="https://facebook.com"
                target="_blank"
                sx={{
                  backgroundColor: "rgba(0, 0, 0, 0.04)",
                  "&:hover": { backgroundColor: "#00b4db", color: "#fff" },
                  transition: "all 0.2s ease",
                }}
              >
                <FacebookIcon fontSize="small" />
              </IconButton>
              <IconButton
                href="https://instagram.com"
                target="_blank"
                sx={{
                  backgroundColor: "rgba(0, 0, 0, 0.04)",
                  "&:hover": { backgroundColor: "#e1306c", color: "#fff" },
                  transition: "all 0.2s ease",
                }}
              >
                <InstagramIcon fontSize="small" />
              </IconButton>
            </Stack>
          </Grid>

          {/* Quick Contact Info */}
          <Grid item xs={12} sm={6} md={4}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2.5, letterSpacing: "-0.3px" }}>
              Contact Information
            </Typography>
            <Stack spacing={2}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <EmailIcon sx={{ color: "#00b4db", fontSize: 20 }} />
                <Typography variant="body2" color="text.secondary">
                  arthubsupport@gmail.com
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <PhoneIcon sx={{ color: "#00b4db", fontSize: 20 }} />
                <Typography variant="body2" color="text.secondary">
                  +84 (035) 6759 177
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <LocationOnIcon sx={{ color: "#00b4db", fontSize: 20 }} />
                <Typography variant="body2" color="text.secondary">
                  FPT University | Da Nang, Vietnam
                </Typography>
              </Stack>
            </Stack>
          </Grid>

          {/* Support / Quick Action */}
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2.5, letterSpacing: "-0.3px" }}>
              Get Support
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.7 }}>
              Have questions or need assistance with your artwork or account?
            </Typography>
            <Button
              variant="contained"
              href="mailto:arthubsupport@gmail.com"
              sx={{
                borderRadius: "14px",
                textTransform: "none",
                fontWeight: 600,
                px: 3,
                py: 1,
                background: "linear-gradient(45deg, #00b4db, #0083b0)",
                color: "#fff",
                boxShadow: "0 4px 14px rgba(0, 180, 219, 0.3)",
                "&:hover": {
                  background: "linear-gradient(45deg, #0083b0, #00b4db)",
                },
              }}
            >
              Contact Support
            </Button>
          </Grid>
        </Grid>

        <Divider sx={{ my: 4, opacity: 0.08 }} />

        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems="center"
          spacing={2}
        >
          <Typography variant="caption" color="text.secondary">
            © {new Date().getFullYear()} ArtHub Inc. All rights reserved. Designed for digital creators.
          </Typography>
          <Stack direction="row" spacing={3}>
            <Typography variant="caption" color="text.secondary" sx={{ cursor: "pointer", "&:hover": { color: "#00b4db" } }}>
              Privacy Policy
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ cursor: "pointer", "&:hover": { color: "#00b4db" } }}>
              Terms of Service
            </Typography>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}

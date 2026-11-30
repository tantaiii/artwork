import React, { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Box,
  Container,
  Grid,
  Card,
  CardMedia,
  CardActionArea,
  Typography,
  Stack,
  Chip,
  Paper,
  Pagination,
  CircularProgress,
  Backdrop,
} from "@mui/material";
import StorefrontIcon from "@mui/icons-material/Storefront";
import FavoriteIcon from "@mui/icons-material/Favorite";
import MonetizationOnOutlinedIcon from "@mui/icons-material/MonetizationOnOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

import { ThemeContext } from "../Themes/ThemeProvider.tsx";
import { ArtworkGetAPI } from "../../API/ArtworkAPI/GET.tsx";
import "../../css/ArtShop.css";

function ArtShop() {
  const [allArtworks, setAllArtworks] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const { theme } = useContext(ThemeContext);
  const { getAllArtworks } = ArtworkGetAPI();

  const itemsPerPage = 8;

  const { purchasableArts, totalPages } = useMemo(() => {
    const filtered = allArtworks.filter(
      (art) =>
        art.purchasable === true ||
        art.purchasable === "true" ||
        art.purchasable === 1 ||
        art.purchasable === "1"
    );

    const total = Math.ceil(filtered.length / itemsPerPage) || 1;
    const start = (currentPage - 1) * itemsPerPage;
    const paginated = filtered.slice(start, start + itemsPerPage);

    return {
      purchasableArts: paginated,
      totalPages: total,
    };
  }, [allArtworks, currentPage]);

  const fetchArtworks = async () => {
    setLoading(true);
    try {
      const data = await getAllArtworks();
      setAllArtworks(data || []);
    } catch {
      setAllArtworks([]);
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (amount) => {
    if (!amount || isNaN(amount)) return "0 Coins";
    return Number(amount).toLocaleString("vi-VN") + " Coins";
  };

  useEffect(() => {
    fetchArtworks();
  }, []);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        py: { xs: 4, md: 6 },
        transition: theme.transition || "all 0.3s ease",
      }}
    >
      <Backdrop sx={{ color: "#fff", zIndex: 999 }} open={loading}>
        <CircularProgress color="inherit" />
      </Backdrop>

      <Container maxWidth="xl" sx={{ px: { xs: 2, md: 4 } }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: "28px",
            backgroundColor: `rgba(${theme.rgbBackgroundColor || "255, 255, 255"}, 0.90)`,
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.4)",
            boxShadow: "0 20px 45px -15px rgba(0,0,0,0.08)",
          }}
        >
          {/* Header Title */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={2}
            sx={{ mb: 4 }}
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  p: 1.2,
                  borderRadius: "14px",
                  background: "linear-gradient(135deg, #11998e, #38ef7d)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 14px rgba(17, 153, 142, 0.3)",
                }}
              >
                <StorefrontIcon sx={{ fontSize: 26 }} />
              </Box>
              <Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    letterSpacing: "-0.5px",
                    fontSize: { xs: "1.5rem", sm: "2rem" },
                  }}
                >
                  ArtHub Marketplace
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Discover, collect, and support creators by owning original digital artworks
                </Typography>
              </Box>
            </Stack>

            <Chip
              icon={<MonetizationOnOutlinedIcon sx={{ color: "#0083b0 !important" }} />}
              label={`${allArtworks.filter((a) => a.purchasable).length} Artworks for Sale`}
              sx={{
                fontWeight: 700,
                borderRadius: "12px",
                backgroundColor: "rgba(0, 180, 219, 0.1)",
                color: "#0083b0",
              }}
            />
          </Stack>

          {/* Cards Grid */}
          {purchasableArts.length > 0 ? (
            <Grid container spacing={3}>
              {purchasableArts.map((art) => {
                const artId = art._id || art.artworkID;
                const imageUrl =
                  art.preview_url ||
                  art.imageFile?.preview ||
                  art.imageFile?.image ||
                  art.imageFile ||
                  "/placeholder.jpg";

                return (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={artId}>
                    <Card
                      elevation={0}
                      sx={{
                        borderRadius: "20px",
                        overflow: "hidden",
                        backgroundColor: "rgba(255, 255, 255, 0.65)",
                        backdropFilter: "blur(12px)",
                        border: "1px solid rgba(0, 0, 0, 0.08)",
                        transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
                        "&:hover": {
                          transform: "translateY(-6px)",
                          boxShadow: "0 16px 32px rgba(0, 0, 0, 0.15)",
                          borderColor: "#00b4db",
                          "& .shop-art-img": { transform: "scale(1.08)" },
                          "& .shop-overlay": { opacity: 1 },
                        },
                      }}
                    >
                      <CardActionArea component={Link} to={`/characters/artwork/${artId}`}>
                        <Box sx={{ position: "relative", width: "100%", aspectRatio: "1 / 1", overflow: "hidden", backgroundColor: "#f0f2f5" }}>
                          <CardMedia
                            component="img"
                            className="shop-art-img"
                            image={imageUrl}
                            alt={art.artworkName}
                            loading="lazy"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "/placeholder.jpg";
                            }}
                            sx={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              transition: "transform 0.4s ease-in-out",
                            }}
                          />

                          {/* Watermarked Preview Badge */}
                          <Chip
                            icon={<LockOutlinedIcon sx={{ fontSize: "14px !important", color: "#fff" }} />}
                            label="Watermarked"
                            size="small"
                            sx={{
                              position: "absolute",
                              top: 12,
                              left: 12,
                              backgroundColor: "rgba(0, 0, 0, 0.65)",
                              color: "#fff",
                              fontWeight: 700,
                              fontSize: "0.75rem",
                              backdropFilter: "blur(6px)",
                            }}
                          />

                          {/* Price Tag Pill */}
                          <Box
                            sx={{
                              position: "absolute",
                              top: 12,
                              right: 12,
                              backgroundColor: "rgba(17, 153, 142, 0.9)",
                              backdropFilter: "blur(8px)",
                              color: "#fff",
                              px: 1.5,
                              py: 0.5,
                              borderRadius: "12px",
                              fontWeight: 800,
                              fontSize: "0.85rem",
                              boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
                            }}
                          >
                            {formatMoney(art.price)}
                          </Box>

                          {/* Hover Gradient Overlay */}
                          <Box
                            className="shop-overlay"
                            sx={{
                              position: "absolute",
                              inset: 0,
                              background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)",
                              opacity: 0,
                              transition: "opacity 0.3s ease-in-out",
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "flex-end",
                              p: 2.5,
                            }}
                          >
                            <Typography variant="h6" sx={{ color: "#ffffff", fontWeight: 700, textShadow: "0 2px 4px rgba(0,0,0,0.5)" }} noWrap>
                              {art.artworkName}
                            </Typography>
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                              <FavoriteIcon sx={{ color: "#ff4081", fontSize: 16 }} />
                              <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.9)", fontWeight: 600 }}>
                                {art.likes || 0} Likes
                              </Typography>
                            </Stack>
                          </Box>
                        </Box>
                      </CardActionArea>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          ) : (
            <Box sx={{ textAlign: "center", py: 8 }}>
              <StorefrontIcon sx={{ fontSize: 60, color: "rgba(0,0,0,0.15)", mb: 2 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: "text.secondary" }}>
                No purchasable artworks found at this moment.
              </Typography>
            </Box>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
              <Pagination
                count={totalPages}
                page={currentPage}
                onChange={(_, page) => setCurrentPage(page)}
                color="primary"
                sx={{
                  "& .MuiPaginationItem-root": {
                    borderRadius: "10px",
                    fontWeight: 700,
                  },
                }}
              />
            </Box>
          )}
        </Paper>
      </Container>
    </Box>
  );
}

export default ArtShop;

import React, { useContext, useEffect, useState } from "react";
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
  Button,
} from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ExploreIcon from "@mui/icons-material/Explore";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

import { ThemeContext } from "../Themes/ThemeProvider.tsx";
import { InteractGetAPI } from "../../API/ArtworkAPI/GET.tsx";
import { Artwork } from "../../Interfaces/ArtworkInterfaces";
import { useAuth } from "../../secure/AuthContext.tsx";

interface FavouritesArtworkProps {
  userId?: string;
}

export default function FavouritesArtwork({ userId }: FavouritesArtworkProps) {
  const { theme } = useContext(ThemeContext);
  const { user } = useAuth();
  const targetUserId = userId || user?._id || user?.id;

  const [artworkList, setArtworkList] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  const { getFavouritesArtworks } = InteractGetAPI();

  useEffect(() => {
    let isMounted = true;
    const fetchFavourites = async () => {
      if (!targetUserId) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const response = await getFavouritesArtworks(targetUserId);
        if (isMounted) {
          setArtworkList(response || []);
        }
      } catch (error) {
        console.error("Error loading favourites:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchFavourites();
    return () => {
      isMounted = false;
    };
  }, [targetUserId]);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        py: { xs: 4, md: 6 },
        transition: theme.transition || "all 0.3s ease",
      }}
    >
      <Container maxWidth="xl" sx={{ px: { xs: 2, md: 4 } }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: "28px",
            backgroundColor: `rgba(${theme.rgbBackgroundColor || "255, 255, 255"}, 0.88)`,
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.4)",
            boxShadow: "0 20px 45px -15px rgba(0,0,0,0.08)",
          }}
        >
          {/* Header Title */}
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 4 }}>
            <Box
              sx={{
                p: 1.2,
                borderRadius: "14px",
                background: "linear-gradient(135deg, #f50057, #ff4081)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 14px rgba(245, 0, 87, 0.3)",
              }}
            >
              <FavoriteIcon sx={{ fontSize: 24 }} />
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
                Favourite Artworks
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tất cả các tác phẩm nghệ thuật bạn đã lưu vào danh sách yêu thích
              </Typography>
            </Box>
          </Stack>

          {/* Grid Artwork Cards */}
          {artworkList.length > 0 ? (
            <Grid container spacing={2.5}>
              {artworkList.map((work, index) => {
                const artworkId = work._id || (work as any).artwork_id || `fav_${index}`;
                const imageUrl =
                  work.imageFile?.preview ||
                  work.imageFile?.image ||
                  (work as any).preview_url ||
                  (work as any).image_url ||
                  (work as any).previewUrl ||
                  "/placeholder.jpg";

                const artworkTitle = work.artworkName || "Untitled Artwork";

                return (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={artworkId}>
                    <Card
                      elevation={0}
                      sx={{
                        borderRadius: "18px",
                        overflow: "hidden",
                        backgroundColor: "rgba(255, 255, 255, 0.6)",
                        backdropFilter: "blur(10px)",
                        border: "1px solid rgba(0, 0, 0, 0.08)",
                        transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
                        "&:hover": {
                          transform: "translateY(-6px)",
                          boxShadow: "0 12px 28px rgba(0, 0, 0, 0.15)",
                          borderColor: "#00b4db",
                          "& .fav-image": { transform: "scale(1.08)" },
                          "& .fav-overlay": { opacity: 1 },
                        },
                      }}
                    >
                      <CardActionArea component={Link} to={`/characters/artwork/${artworkId}`}>
                        <Box sx={{ position: "relative", width: "100%", aspectRatio: "1 / 1", overflow: "hidden", backgroundColor: "#f5f5f5" }}>
                          <CardMedia
                            component="img"
                            className="fav-image"
                            image={imageUrl}
                            alt={artworkTitle}
                            loading="lazy"
                            onError={(e: any) => {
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

                          {/* Watermark badge if purchasable */}
                          {work.purchasable && (
                            <Chip
                              icon={<LockOutlinedIcon sx={{ fontSize: "14px !important", color: "#fff" }} />}
                              label="Paid"
                              size="small"
                              sx={{
                                position: "absolute",
                                top: 12,
                                right: 12,
                                backgroundColor: "rgba(0, 0, 0, 0.65)",
                                color: "#fff",
                                fontWeight: 700,
                                fontSize: "0.75rem",
                              }}
                            />
                          )}

                          {/* Hover Gradient Overlay */}
                          <Box
                            className="fav-overlay"
                            sx={{
                              position: "absolute",
                              inset: 0,
                              background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)",
                              opacity: 0,
                              transition: "opacity 0.3s ease-in-out",
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "flex-end",
                              p: 2,
                            }}
                          >
                            <Typography
                              variant="subtitle1"
                              sx={{
                                color: "#ffffff",
                                fontWeight: 700,
                                textShadow: "0 2px 4px rgba(0,0,0,0.6)",
                              }}
                              noWrap
                            >
                              {artworkTitle}
                            </Typography>
                          </Box>
                        </Box>
                      </CardActionArea>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          ) : (
            /* Empty State */
            <Box
              sx={{
                textAlign: "center",
                py: { xs: 6, md: 10 },
                px: 2,
              }}
            >
              <FavoriteIcon sx={{ fontSize: 64, color: "rgba(0, 0, 0, 0.15)", mb: 2 }} />
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                Chưa có tác phẩm yêu thích nào
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 450, mx: "auto", mb: 3 }}>
                Hãy khám phá các tác phẩm nổi bật trên trang chủ và bấm biểu tượng trái tim để lưu lại vào bộ sưu tập của bạn.
              </Typography>
              <Button
                component={Link}
                to="/characters"
                variant="contained"
                startIcon={<ExploreIcon />}
                sx={{
                  borderRadius: "20px",
                  px: 3.5,
                  py: 1,
                  textTransform: "none",
                  fontWeight: 700,
                  background: "linear-gradient(45deg, #00b4db, #0083b0)",
                  color: "#fff",
                  boxShadow: "0 4px 14px rgba(0, 180, 219, 0.3)",
                }}
              >
                Khám phá ngay
              </Button>
            </Box>
          )}
        </Paper>
      </Container>
    </Box>
  );
}

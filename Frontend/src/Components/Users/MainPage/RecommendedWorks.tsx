import React from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Box,
  Grid,
  Card,
  CardMedia,
  CardActionArea,
  Typography,
  Stack,
  Button,
} from "@mui/material";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { PlaceHoldersImageCard } from "../PlaceHolders.jsx";

interface RecommendedWorksProps {
  artworkList?: any[];
  user?: any;
}

export default function RecommendedWorks({
  artworkList = [],
  user,
}: RecommendedWorksProps) {
  const navigate = useNavigate();

  function ReccomendedArts() {
    return (
      <Grid container spacing={2.5}>
        {artworkList.map((work, index) => {
          const artworkId = work.artwork_id || work._id || `art_${index}`;
          const imageUrl =
            work.preview_url ||
            work.image_url ||
            work.previewUrl ||
            work.imageUrl ||
            work.image_file_fe ||
            work.imageFileFe ||
            work.imageFile?.preview ||
            work.imageFile?.image ||
            work.imageFile ||
            `/images/${(index % 3) + 1}.jpg`;

          const artworkTitle =
            work.artwork_name || work.artworkName || "Untitled Artwork";

          return (
            <Grid item xs={12} sm={6} md={3} lg={2.4} key={artworkId}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: "16px",
                  overflow: "hidden",
                  backgroundColor: "rgba(255, 255, 255, 0.6)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(0, 0, 0, 0.06)",
                  transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
                  "&:hover": {
                    transform: "translateY(-6px)",
                    boxShadow: "0 12px 28px rgba(0, 0, 0, 0.15)",
                    borderColor: "#00b4db",
                    "& .art-image": {
                      transform: "scale(1.08)",
                    },
                    "& .art-overlay": {
                      opacity: 1,
                    },
                  },
                }}
              >
                <CardActionArea onClick={() => navigate(`/characters/artwork/${artworkId}`)}>
                  <Box
                    sx={{
                      position: "relative",
                      width: "100%",
                      aspectRatio: "1 / 1",
                      overflow: "hidden",
                      backgroundColor: "#f5f5f5",
                    }}
                  >
                    <CardMedia
                      component="img"
                      className="art-image"
                      image={imageUrl}
                      alt={artworkTitle}
                      loading="lazy"
                      onError={(e: any) => {
                        e.target.onerror = null;
                        e.target.src = `/images/${(index % 3) + 1}.jpg`;
                      }}
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        transition: "transform 0.4s ease-in-out",
                      }}
                    />

                    <Box
                      className="art-overlay"
                      sx={{
                        position: "absolute",
                        inset: 0,
                        background:
                          "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 60%, rgba(0,0,0,0) 100%)",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "flex-end",
                        p: 2,
                        opacity: 0,
                        transition: "opacity 0.3s ease-in-out",
                      }}
                    >
                      <Typography
                        variant="subtitle1"
                        sx={{
                          color: "#ffffff",
                          fontWeight: 700,
                          fontSize: "0.95rem",
                          lineHeight: 1.3,
                          textShadow: "0 2px 4px rgba(0,0,0,0.6)",
                          mb: 0.5,
                        }}
                        noWrap
                      >
                        {artworkTitle}
                      </Typography>

                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            color: "rgba(255, 255, 255, 0.8)",
                            fontWeight: 500,
                          }}
                        >
                          {work.author_name || work.authorName || "Artist"}
                        </Typography>

                        <Stack
                          direction="row"
                          spacing={0.5}
                          alignItems="center"
                          sx={{ color: "#00b4db" }}
                        >
                          <VisibilityIcon sx={{ fontSize: 14 }} />
                          <Typography
                            variant="caption"
                            sx={{ fontWeight: 600, color: "#fff" }}
                          >
                            View
                          </Typography>
                        </Stack>
                      </Stack>
                    </Box>
                  </Box>
                </CardActionArea>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    );
  }

  const userName = user
    ? `${user?.first_name || user?.firstName || ""} ${
        user?.last_name || user?.lastName || ""
      }`.trim()
    : "";

  return (
    <Box sx={{ width: "100%", my: 2 }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 3 }}
      >
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            letterSpacing: "-0.5px",
            fontSize: { xs: "1.25rem", sm: "1.5rem" },
            color: "inherit",
          }}
        >
          Recommended Artworks{" "}
          <Typography
            component="span"
            variant="inherit"
            sx={{
              color: "#00b4db",
              fontWeight: 700,
            }}
          >
            {user && userName ? `For You, ${userName}` : "From The Community"}
          </Typography>
        </Typography>

        {/* Nút See More bọc Link chuyển trang */}
        <Link to="artwordrecomment" style={{ textDecoration: "none" }}>
          <Button
            endIcon={<ArrowForwardIosIcon sx={{ fontSize: "12px !important" }} />}
            sx={{
              borderRadius: "20px",
              px: 2.2,
              py: 0.6,
              fontWeight: 600,
              textTransform: "none",
              color: "#00b4db",
              border: "1px solid rgba(0, 180, 219, 0.3)",
              transition: "all 0.2s ease-in-out",
              "&:hover": {
                backgroundColor: "#00b4db",
                color: "#ffffff",
                boxShadow: "0 4px 12px rgba(0, 180, 219, 0.3)",
                transform: "translateY(-2px)",
              },
            }}
          >
            See More
          </Button>
        </Link>
      </Stack>

      <Box className="recommendedimg">
        {artworkList && artworkList.length > 0 ? (
          <ReccomendedArts />
        ) : (
          <PlaceHoldersImageCard />
        )}
      </Box>
    </Box>
  );
}
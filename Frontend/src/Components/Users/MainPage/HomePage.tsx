import React, { useContext, useEffect, useState } from "react";
import CarouselTag from "./CarouselTag.tsx";
import RecommendedWorks from "./RecommendedWorks.tsx";
import RecommendedUsers from "./RecommendedUsers.tsx";
import ImgForyou from "./ImgForyou.tsx";
import { ThemeContext } from "../../Themes/ThemeProvider.tsx";
import { Creator } from "../../../Interfaces/UserInterface.ts";
import { Artwork } from "../../../Interfaces/ArtworkInterfaces.ts";
import { ArtworkGetAPI } from "../../../API/ArtworkAPI/GET.tsx";
import { Link } from "react-router-dom";

import {
  Box,
  Container,
  Typography,
  Button,
  Stack,
  Divider,
  Paper,
  useTheme,
  Chip,
} from "@mui/material";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import WhatshotIcon from "@mui/icons-material/Whatshot";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import ExploreIcon from "@mui/icons-material/Explore";

export default function HomePage() {
  const [user, setUser] = useState<Creator | null>(
    JSON.parse(sessionStorage.getItem("auth") ?? "null")
  );

  const [reccomendedArtworklist, setReccomendedArtworklist] = useState<Artwork[]>([]);
  const [randomArtwork, setrandomArtwork] = useState<Artwork[]>([]);

  const { getTopLikedArtworks, getAllArtworks } = ArtworkGetAPI();
  const { theme: customTheme } = useContext(ThemeContext);
  const muiTheme = useTheme();

  useEffect(() => {
    const handleUserLogin = () => {
      const savedAuth = sessionStorage.getItem("auth");
      setUser(savedAuth ? JSON.parse(savedAuth) : null);
    };
    window.addEventListener("userLoggedIn", handleUserLogin);
    return () => {
      window.removeEventListener("userLoggedIn", handleUserLogin);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const getArtList = async () => {
      try {
        const [top10, allArts] = await Promise.all([
          getTopLikedArtworks(),
          getAllArtworks(),
        ]);

        if (isMounted) {
          setReccomendedArtworklist(top10 || []);
          const random10 = Array.isArray(allArts)
            ? [...allArts].sort(() => 0.5 - Math.random()).slice(0, 10)
            : [];
          setrandomArtwork(random10);
        }
      } catch (error) {
        console.error("Error fetching artworks:", error);
      }
    };

    getArtList();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <Box
      className="homepage"
      sx={{
        minHeight: "100vh",
        pb: 8,
        transition: customTheme.transition || "all 0.3s ease",
      }}
    >
      {/* HERO BANNER SECTION */}
      <Box
        sx={{
          py: { xs: 4, md: 6 },
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Container maxWidth="md">
          <Chip
            icon={<ExploreIcon sx={{ fontSize: "16px !important", color: "#00b4db" }} />}
            label="Welcome to ArtHub Community"
            sx={{
              mb: 2,
              px: 1.5,
              py: 0.5,
              borderRadius: "20px",
              fontWeight: 600,
              backgroundColor: "rgba(0, 180, 219, 0.1)",
              color: "#0083b0",
              border: "1px solid rgba(0, 180, 219, 0.2)",
            }}
          />
          <Typography
            variant="h2"
            sx={{
              fontWeight: 900,
              fontSize: { xs: "2rem", sm: "2.75rem", md: "3.5rem" },
              letterSpacing: "-1px",
              lineHeight: 1.2,
              mb: 2,
              background: "linear-gradient(135deg, #00b4db 0%, #0083b0 50%, #2b3990 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Discover, Collect & Share World-Class Artwork
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: "text.secondary",
              fontSize: { xs: "1rem", sm: "1.15rem" },
              maxWidth: "650px",
              mx: "auto",
              mb: 3,
            }}
          >
            Explore trending creations from creative digital artists worldwide, commission customized art, and build your digital art showcase.
          </Typography>
        </Container>
      </Box>

      {/* TRENDING TAGS CAROUSEL */}
      <Box sx={{ mb: 4 }}>
        <CarouselTag />
      </Box>

      {/* MAIN CONTENT WRAPPER */}
      <Container maxWidth="xl" sx={{ px: { xs: 2, md: 4 } }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 4, md: 5 },
            borderRadius: "28px",
            color: customTheme.color,
            backgroundColor: `rgba(${customTheme.rgbBackgroundColor || "255, 255, 255"}, 0.88)`,
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.4)",
            boxShadow: "0 20px 45px -15px rgba(0,0,0,0.08)",
            transition: customTheme.transition || "all 0.3s ease",
          }}
        >
          <Stack spacing={6}>
            {/* 1. RECOMMENDED WORKS */}
            <Box component="section">
              <RecommendedWorks artworkList={reccomendedArtworklist} user={user} />
            </Box>

            <Divider sx={{ opacity: 0.12, borderColor: "currentColor" }} />

            {/* 2. RECOMMENDED USERS */}
            <Box component="section">
              <RecommendedUsers />
            </Box>

            <Divider sx={{ opacity: 0.12, borderColor: "currentColor" }} />

            {/* 3. RANDOM / FOR YOU ARTWORKS */}
            <Box component="section">
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 3 }}
              >
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Box
                    sx={{
                      p: 1,
                      borderRadius: "12px",
                      background: "linear-gradient(135deg, #00b4db, #0083b0)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 4px 12px rgba(0, 180, 219, 0.3)",
                    }}
                  >
                    <AutoAwesomeIcon sx={{ color: "#fff", fontSize: 22 }} />
                  </Box>
                  <Box>
                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 800,
                        letterSpacing: "-0.5px",
                        fontSize: { xs: "1.25rem", sm: "1.5rem" },
                      }}
                    >
                      Random Artworks, GO!
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Fresh creations selected just for you
                    </Typography>
                  </Box>
                </Stack>

                <Link to="randomword" style={{ textDecoration: "none" }}>
                  <Button
                    endIcon={<ArrowForwardIosIcon sx={{ fontSize: "12px !important" }} />}
                    sx={{
                      borderRadius: "20px",
                      px: 2.5,
                      py: 0.8,
                      fontWeight: 600,
                      textTransform: "none",
                      color: "#00b4db",
                      border: "1px solid rgba(0, 180, 219, 0.3)",
                      transition: "all 0.2s ease-in-out",
                      "&:hover": {
                        backgroundColor: "#00b4db",
                        color: "#fff",
                        transform: "translateY(-2px)",
                        boxShadow: "0 4px 12px rgba(0, 180, 219, 0.3)",
                      },
                    }}
                  >
                    See More
                  </Button>
                </Link>
              </Stack>

              <Box sx={{ borderRadius: "20px", overflow: "hidden" }}>
                <ImgForyou artworkList={randomArtwork} />
              </Box>
            </Box>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}

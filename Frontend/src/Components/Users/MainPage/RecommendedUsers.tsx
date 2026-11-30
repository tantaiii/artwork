import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Box,
  Typography,
  Avatar,
  Stack,
  Paper,
  Button,
  Grid,
} from "@mui/material";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import { Creator } from "../../../Interfaces/UserInterface.ts";
import { PlaceHoldersImageCard } from "../PlaceHolders.jsx";
import { UserGetAPI } from "../../../API/UserAPI/GET.tsx";

export default function RecommendedUsers() {
  const [users, setUsers] = useState<Creator[]>([]);
  const { getTop10Users } = UserGetAPI();

  useEffect(() => {
    let isMounted = true;
    const fetchUsers = async () => {
      try {
        const data = await getTop10Users();
        if (isMounted) {
          setUsers(data || []);
        }
      } catch (error) {
        console.error("Error fetching top users:", error);
      }
    };
    fetchUsers();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <Box sx={{ width: "100%", my: 3 }}>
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
          }}
        >
          Recommended Users
        </Typography>

        {/* Nút See More bọc Link chuyển trang */}
        <Link to="/characters/userrecomment" style={{ textDecoration: "none" }}>
          <Button
            endIcon={<ArrowForwardIosIcon sx={{ fontSize: "12px !important" }} />}
            sx={{
              borderRadius: "20px",
              px: 2,
              py: 0.6,
              fontWeight: 600,
              textTransform: "none",
              color: "#00b4db",
              border: "1px solid rgba(0, 180, 219, 0.3)",
              transition: "all 0.2s ease-in-out",
              "&:hover": {
                backgroundColor: "#00b4db",
                color: "#fff",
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
        {users.length === 0 ? (
          <PlaceHoldersImageCard />
        ) : (
          <Grid container spacing={2.5}>
            {users.map((user: any) => {
              const userId = user._id || user.user_id || user.userId || user.id;
              const firstName = user.firstName || user.first_name || "";
              const lastName = user.lastName || user.last_name || "";
              const fullName =
                `${firstName} ${lastName}`.trim() ||
                user.userName ||
                user.email ||
                "Unknown User";
              const avatar =
                user.profilePicture || user.profile_picture || "/images/ava.jpg";
              const followers =
                user.followerCount ?? user.follower_count ?? 0;

              return (
                <Grid item xs={6} sm={4} md={2.4} key={userId || Math.random()}>
                  <Paper
                    component={Link}
                    to={`/characters/profile/${userId}`}
                    elevation={0}
                    sx={{
                      position: "relative",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      p: 2.5,
                      borderRadius: "20px",
                      textDecoration: "none",
                      color: "inherit",
                      backgroundColor: "rgba(255, 255, 255, 0.7)",
                      backdropFilter: "blur(10px)",
                      border: "1px solid rgba(0, 0, 0, 0.06)",
                      boxShadow: "0 4px 15px rgba(0,0,0,0.03)",
                      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                      overflow: "hidden",
                      "&:hover": {
                        transform: "translateY(-6px)",
                        boxShadow: "0 12px 28px rgba(0,0,0,0.12)",
                        borderColor: "#00b4db",
                        "& .user-avatar": {
                          transform: "scale(1.08)",
                          boxShadow: "0 8px 20px rgba(0,180,219,0.3)",
                        },
                        "& .user-overlay": {
                          opacity: 1,
                        },
                      },
                    }}
                  >
                    <Avatar
                      className="user-avatar"
                      src={avatar}
                      alt={fullName}
                      sx={{
                        width: { xs: 80, sm: 100, md: 110 },
                        height: { xs: 80, sm: 100, md: 110 },
                        mb: 1.5,
                        border: "3px solid #fff",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                        transition: "all 0.3s ease",
                      }}
                    />

                    <Typography
                      variant="subtitle1"
                      sx={{
                        fontWeight: 700,
                        fontSize: "0.95rem",
                        textAlign: "center",
                        width: "100%",
                        color: "#2c3e50",
                      }}
                      noWrap
                    >
                      {fullName}
                    </Typography>

                    <Stack
                      direction="row"
                      spacing={0.5}
                      alignItems="center"
                      sx={{ mt: 0.5, color: "#7f8c8d" }}
                    >
                      <PeopleAltIcon sx={{ fontSize: 16 }} />
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        {followers} Followers
                      </Typography>
                    </Stack>

                    <Box
                      className="user-overlay"
                      sx={{
                        position: "absolute",
                        inset: 0,
                        background:
                          "linear-gradient(135deg, rgba(0,180,219,0.85) 0%, rgba(0,131,176,0.85) 100%)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        opacity: 0,
                        transition: "opacity 0.3s ease",
                        p: 2,
                        borderRadius: "20px",
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{
                          color: "#fff",
                          fontWeight: 700,
                          textAlign: "center",
                          mb: 1,
                        }}
                      >
                        {fullName}
                      </Typography>
                      <Button
                        size="small"
                        variant="contained"
                        sx={{
                          backgroundColor: "#fff",
                          color: "#0083b0",
                          fontWeight: 700,
                          borderRadius: "15px",
                          textTransform: "none",
                          fontSize: "0.75rem",
                          px: 2,
                          "&:hover": {
                            backgroundColor: "#f0f0f0",
                          },
                        }}
                      >
                        View Profile
                      </Button>
                    </Box>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Box>
    </Box>
  );
}
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  Button,
  Grid,
  Avatar,
  CircularProgress,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Select,
  MenuItem,
  FormControl,
  Card,
  CardContent,
} from "@mui/material";
import PaletteIcon from "@mui/icons-material/Palette";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import FavoriteIcon from "@mui/icons-material/Favorite";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  ChartData,
  DoughnutController,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { Creator } from "../../Interfaces/UserInterface.ts";
import { AdminGetAPI } from "../../API/AdminAPI/GET.tsx";
import { InteractGetAPI } from "../../API/ArtworkAPI/GET.tsx";
import { UserGetAPI } from "../../API/UserAPI/GET.tsx";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  DoughnutController
);

export default function Admin() {
  const [artcount, setArtCount] = useState<number>();
  const [creatorcount, setCreatorCount] = useState<number>();
  const [nearest7arts, setNearest7Arts] = useState<any[]>([]);
  const [creatorlist, setCreatorList] = useState<Creator[]>([]);
  const [loading, setLoading] = useState(true);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [displayOption, setDisplayOption] = useState<number | string>(10);
  const navigate = useNavigate();

  const { getAllUsersPopulated } = UserGetAPI();
  const { GetNumberOfArtwork, GetNumberOfUser } = AdminGetAPI();
  const { GetRecentArtListLikeCount } = InteractGetAPI();

  useEffect(() => {
    let isMounted = true;
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [artCountRes, creatorCountRes, recentArtsRes, usersRes] = await Promise.allSettled([
          GetNumberOfArtwork(),
          GetNumberOfUser(),
          GetRecentArtListLikeCount(),
          getAllUsersPopulated(),
        ]);

        if (!isMounted) return;

        if (artCountRes.status === "fulfilled") {
          setArtCount(artCountRes.value);
        }
        if (creatorCountRes.status === "fulfilled") {
          setCreatorCount(creatorCountRes.value);
        }
        if (recentArtsRes.status === "fulfilled") {
          const response = recentArtsRes.value;
          const sanitizedResponse = Array.isArray(response)
            ? response.map((art) => ({
                ...art,
                artworkID: String(art?._id || ""),
                artworkName: String(art?.artworkName || ""),
                likes: Number(art?.likes || 0),
              }))
            : [];
          setNearest7Arts(sanitizedResponse);
        }
        if (usersRes.status === "fulfilled") {
          const res: any = usersRes.value;
          const users = Array.isArray(res) ? res : res?.data ?? res ?? [];
          setCreatorList(Array.isArray(users) ? users : []);
        }
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDashboardData();
    return () => {
      isMounted = false;
    };
  }, []);

  const chartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "#0f172a",
        padding: 12,
        titleFont: { size: 14, weight: "bold" },
        bodyFont: { size: 13 },
        cornerRadius: 8,
        displayColors: false,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: "#64748b",
          font: { size: 11 },
          maxRotation: 45,
        },
      },
      y: {
        grid: {
          color: "#f1f5f9",
          drawBorder: false,
        },
        ticks: {
          color: "#64748b",
          font: { size: 11 },
          precision: 0,
        },
        beginAtZero: true,
      },
    },
  };

  const getChartData = (): ChartData<"bar"> => {
    if (!Array.isArray(nearest7arts) || nearest7arts.length === 0) {
      return {
        labels: [],
        datasets: [
          {
            label: "Likes",
            data: [],
            backgroundColor: "#3b82f6",
            borderRadius: 6,
          },
        ],
      };
    }

    const validArts = nearest7arts.filter(
      (art) => art && typeof art === "object" && art.artworkID
    );

    const labels = validArts.map((art) => {
      const name = String(art.artworkName || art.artworkID || "").trim();
      return name.length > 15 ? name.substring(0, 15) + "..." : name;
    });

    const likesList = validArts.map((art) =>
      typeof art.likes === "number" ? art.likes : 0
    );

    return {
      labels,
      datasets: [
        {
          label: "Likes Received",
          data: likesList,
          backgroundColor: "#3b82f6",
          hoverBackgroundColor: "#2563eb",
          borderRadius: 8,
          barThickness: Math.min(40, Math.max(16, Math.floor(600 / (labels.length || 1)))),
        },
      ],
    };
  };

  const totalLikesCalculated = nearest7arts.reduce(
    (acc, curr) => acc + (Number(curr?.likes) || 0),
    0
  );

  const paginatedArtworks = Array.isArray(nearest7arts)
    ? nearest7arts.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
      )
    : [];

  return (
    <Box sx={{ width: "100%", maxWidth: 1400, mx: "auto" }}>
      {/* Welcome Banner */}
      <Box
        sx={{
          mb: 4,
          p: 3,
          borderRadius: "16px",
          background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
          color: "#ffffff",
          boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.2)",
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: -0.5, mb: 0.5 }}>
            Welcome to ArtHub Management System 👋
          </Typography>
          <Typography variant="body2" sx={{ color: "#94a3b8", maxWidth: 650 }}>
            Monitor creative artworks, analyze user engagement, handle reported content, and supervise system financial operations.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
          <Button
            variant="contained"
            size="small"
            onClick={() => navigate("/admin/report")}
            startIcon={<ReportProblemIcon sx={{ fontSize: 18 }} />}
            sx={{
              bgcolor: "rgba(239, 68, 68, 0.2)",
              color: "#fca5a5",
              border: "1px solid rgba(239, 68, 68, 0.4)",
              fontWeight: 600,
              textTransform: "none",
              borderRadius: "8px",
              "&:hover": { bgcolor: "rgba(239, 68, 68, 0.3)" },
            }}
          >
            Review Reports
          </Button>
          <Button
            variant="contained"
            size="small"
            onClick={() => navigate("/admin/withdraw-management")}
            startIcon={<AccountBalanceWalletIcon sx={{ fontSize: 18 }} />}
            sx={{
              bgcolor: "#2563eb",
              color: "#ffffff",
              fontWeight: 600,
              textTransform: "none",
              borderRadius: "8px",
              "&:hover": { bgcolor: "#1d4ed8" },
            }}
          >
            Withdrawals
          </Button>
        </Box>
      </Box>

      {/* KPI Stat Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Card 1: Artworks */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: "16px",
              boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
              border: "1px solid #e2e8f0",
              transition: "transform 0.2s, box-shadow 0.2s",
              "&:hover": {
                transform: "translateY(-3px)",
                boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: "#64748b" }}>
                  TOTAL ARTWORKS
                </Typography>
                <Avatar
                  sx={{
                    bgcolor: "rgba(245, 158, 11, 0.15)",
                    color: "#f59e0b",
                    width: 44,
                    height: 44,
                    borderRadius: "12px",
                  }}
                >
                  <PaletteIcon />
                </Avatar>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: "#0f172a", mb: 0.5 }}>
                {typeof artcount === "number" ? artcount.toLocaleString() : 0}
              </Typography>
              <Typography variant="caption" sx={{ color: "#10b981", fontWeight: 600, display: "flex", alignItems: "center", gap: 0.5 }}>
                <TrendingUpIcon sx={{ fontSize: 16 }} /> Active artworks on platform
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Card 2: Users */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: "16px",
              boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
              border: "1px solid #e2e8f0",
              transition: "transform 0.2s, box-shadow 0.2s",
              "&:hover": {
                transform: "translateY(-3px)",
                boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: "#64748b" }}>
                  TOTAL USERS
                </Typography>
                <Avatar
                  sx={{
                    bgcolor: "rgba(16, 185, 129, 0.15)",
                    color: "#10b981",
                    width: 44,
                    height: 44,
                    borderRadius: "12px",
                  }}
                >
                  <PeopleAltIcon />
                </Avatar>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: "#0f172a", mb: 0.5 }}>
                {typeof creatorcount === "number" ? creatorcount.toLocaleString() : 0}
              </Typography>
              <Typography
                variant="caption"
                onClick={() => navigate("/admin/listuser")}
                sx={{
                  color: "#3b82f6",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  "&:hover": { textDecoration: "underline" },
                }}
              >
                Manage all accounts <ArrowForwardIcon sx={{ fontSize: 13 }} />
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Card 3: Tracked Artworks */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: "16px",
              boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
              border: "1px solid #e2e8f0",
              transition: "transform 0.2s, box-shadow 0.2s",
              "&:hover": {
                transform: "translateY(-3px)",
                boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: "#64748b" }}>
                  RECENT WORKS MONITORED
                </Typography>
                <Avatar
                  sx={{
                    bgcolor: "rgba(59, 130, 246, 0.15)",
                    color: "#3b82f6",
                    width: 44,
                    height: 44,
                    borderRadius: "12px",
                  }}
                >
                  <TrendingUpIcon />
                </Avatar>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: "#0f172a", mb: 0.5 }}>
                {nearest7arts.length}
              </Typography>
              <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500 }}>
                Artwork performance dataset
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Card 4: Total Likes in Sample */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: "16px",
              boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
              border: "1px solid #e2e8f0",
              transition: "transform 0.2s, box-shadow 0.2s",
              "&:hover": {
                transform: "translateY(-3px)",
                boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: "#64748b" }}>
                  ENGAGEMENT (LIKES)
                </Typography>
                <Avatar
                  sx={{
                    bgcolor: "rgba(244, 63, 94, 0.15)",
                    color: "#f43f5e",
                    width: 44,
                    height: 44,
                    borderRadius: "12px",
                  }}
                >
                  <FavoriteIcon />
                </Avatar>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: "#0f172a", mb: 0.5 }}>
                {totalLikesCalculated.toLocaleString()}
              </Typography>
              <Typography variant="caption" sx={{ color: "#f43f5e", fontWeight: 600 }}>
                ♥ Likes in monitored works
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Chart Section */}
      <Paper
        sx={{
          borderRadius: "16px",
          p: { xs: 2.5, md: 3.5 },
          mb: 4,
          border: "1px solid #e2e8f0",
          boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
            flexDirection: { xs: "column", sm: "row" },
            gap: 2,
            mb: 3,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#0f172a" }}>
              Recent Artwork Engagement Performance
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b" }}>
              Comparison of like counts received by recently published artworks
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Typography variant="body2" sx={{ color: "#64748b", fontWeight: 500 }}>
              Show:
            </Typography>
            <FormControl size="small" sx={{ minWidth: 90 }}>
              <Select
                value={displayOption}
                onChange={(e) => {
                  const val = e.target.value;
                  setDisplayOption(val);
                  setItemsPerPage(
                    val === "All" ? nearest7arts?.length || 10 : Number(val)
                  );
                  setCurrentPage(1);
                }}
                sx={{ borderRadius: "8px", fontSize: "0.875rem" }}
              >
                <MenuItem value={10}>10 items</MenuItem>
                <MenuItem value={20}>20 items</MenuItem>
                <MenuItem value={50}>50 items</MenuItem>
                <MenuItem value="All">All</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress sx={{ color: "#3b82f6" }} />
          </Box>
        ) : (
          <Box sx={{ height: 360, width: "100%", position: "relative" }}>
            <Bar options={chartOptions} data={getChartData()} />
          </Box>
        )}
      </Paper>

      {/* Recent Artworks Table */}
      <Paper
        sx={{
          borderRadius: "16px",
          overflow: "hidden",
          border: "1px solid #e2e8f0",
          boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
        }}
      >
        <Box sx={{ p: 3, borderBottom: "1px solid #e2e8f0" }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: "#0f172a" }}>
            Monitored Artworks Detail
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748b" }}>
            Quick overview of monitored artworks, engagement scores, and links to character details
          </Typography>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                <TableCell sx={{ fontWeight: 700, color: "#475569", width: 70 }}>
                  Rank
                </TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>
                  Artwork Name
                </TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>
                  Artwork ID
                </TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }} align="center">
                  Likes Received
                </TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }} align="right">
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedArtworks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6, color: "#94a3b8" }}>
                    No artworks recorded yet.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedArtworks.map((work, index) => {
                  const rankNumber = (currentPage - 1) * itemsPerPage + index + 1;
                  const id = work?.artworkID ? String(work.artworkID).trim() : "";
                  const name = work?.artworkName ? String(work.artworkName).trim() : "Untitled";
                  const likes = Number(work?.likes || 0);

                  return (
                    <TableRow
                      key={id || index}
                      hover
                      sx={{
                        "&:last-child td, &:last-child th": { border: 0 },
                        transition: "background-color 0.2s",
                      }}
                    >
                      <TableCell>
                        <Chip
                          label={`#${rankNumber}`}
                          size="small"
                          sx={{
                            fontWeight: 700,
                            bgcolor:
                              rankNumber === 1
                                ? "#fef3c7"
                                : rankNumber === 2
                                ? "#f1f5f9"
                                : rankNumber === 3
                                ? "#ffedd5"
                                : "#f8fafc",
                            color:
                              rankNumber === 1
                                ? "#d97706"
                                : rankNumber === 2
                                ? "#475569"
                                : rankNumber === 3
                                ? "#c2410c"
                                : "#64748b",
                            border: "1px solid",
                            borderColor:
                              rankNumber === 1
                                ? "#fde68a"
                                : rankNumber === 2
                                ? "#e2e8f0"
                                : rankNumber === 3
                                ? "#fed7aa"
                                : "#e2e8f0",
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, color: "#1e293b" }}>
                        {name}
                      </TableCell>
                      <TableCell sx={{ color: "#64748b", fontFamily: "monospace", fontSize: "0.85rem" }}>
                        {id}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          icon={<FavoriteIcon sx={{ fontSize: "14px !important", color: "#f43f5e !important" }} />}
                          label={likes.toLocaleString()}
                          size="small"
                          sx={{
                            bgcolor: "rgba(244, 63, 94, 0.08)",
                            color: "#e11d48",
                            fontWeight: 700,
                            border: "1px solid rgba(244, 63, 94, 0.2)",
                          }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => window.open(`/characters/artwork/${id}`, "_blank")}
                          endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                          sx={{
                            borderRadius: "8px",
                            textTransform: "none",
                            fontWeight: 600,
                            fontSize: "0.8rem",
                            borderColor: "#cbd5e1",
                            color: "#2563eb",
                            "&:hover": {
                              borderColor: "#2563eb",
                              bgcolor: "rgba(37, 99, 235, 0.04)",
                            },
                          }}
                        >
                          View Artwork
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination bar */}
        {displayOption !== "All" && nearest7arts.length > itemsPerPage && (
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              p: 2.5,
              borderTop: "1px solid #e2e8f0",
            }}
          >
            <Typography variant="body2" sx={{ color: "#64748b" }}>
              Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
              {Math.min(currentPage * itemsPerPage, nearest7arts.length)} of{" "}
              {nearest7arts.length} entries
            </Typography>

            <Box sx={{ display: "flex", gap: 1 }}>
              <Button
                variant="outlined"
                size="small"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
                sx={{ borderRadius: "8px", textTransform: "none", fontWeight: 600 }}
              >
                Previous
              </Button>
              <Button
                variant="outlined"
                size="small"
                disabled={currentPage * itemsPerPage >= nearest7arts.length}
                onClick={() => setCurrentPage((prev) => prev + 1)}
                sx={{ borderRadius: "8px", textTransform: "none", fontWeight: 600 }}
              >
                Next
              </Button>
            </Box>
          </Box>
        )}
      </Paper>
    </Box>
  );
}

import React, { useEffect, useState } from "react";
import {
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Tab,
  Tabs,
  Paper,
  CircularProgress,
  Avatar,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import moment from "moment";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import VisibilityIcon from "@mui/icons-material/Visibility";
import LockIcon from "@mui/icons-material/Lock";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

import { ReportPutAPI } from "../../API/ReportAPI/PUT.tsx";
import { ReportGetAPI } from "../../API/ReportAPI/GET.tsx";
import { AdminPutAPI } from "../../API/AdminAPI/PUT.tsx";

function TabPanel({ children, value, index }) {
  return (
    <div hidden={value !== index} role="tabpanel" id={`report-tabpanel-${index}`}>
      {value === index && <Box sx={{ pt: 2.5 }}>{children}</Box>}
    </div>
  );
}

export default function Report() {
  const [unfinishedReports, setUnfinishedReports] = useState([]);
  const [finishedReports, setFinishedReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  const { changeStatusReportToReviewed: UpdateReportStatus } = ReportPutAPI();
  const { getAllReportsPending, getAllReportsReviewed } = ReportGetAPI();
  const { lockUserAccount: LockAccount, unlockUserAccount: UnlockAccount, updateArtworkStatus } = AdminPutAPI();

  const fetchReportsWithUserInfo = async () => {
    setLoading(true);
    try {
      const [unfinishedData, finishedData] = await Promise.all([
        getAllReportsPending(),
        getAllReportsReviewed(),
      ]);

      const processReports = (reports) => {
        return (reports || []).map((report) => {
          const reporterInfo = report.reporterID || report.reporterInfo || null;
          const reportedInfo = report.reportedID || report.reportedInfo || null;
          const reportedArtwork = report.reportedArtworkID || report.reportedArtwork || null;
          return {
            ...report,
            reporterInfo,
            reportedInfo,
            reportedArtworkID: reportedArtwork,
            artworkStatus: reportedArtwork?.status ?? undefined,
            statusUserActive:
              typeof reportedInfo?.isActive !== "undefined"
                ? reportedInfo.isActive
                : null,
          };
        });
      };

      setUnfinishedReports(processReports(unfinishedData));
      setFinishedReports(processReports(finishedData));
    } catch (error) {
      console.error("Failed to fetch reports", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsWithUserInfo();
  }, []);

  const handleTabChange = (_event, newValue) => {
    setTabValue(newValue);
  };

  const handleUserClick = (accountId) => {
    if (accountId) window.open(`/characters/profile/${accountId}`, "_blank");
  };

  const handleArtworkClick = (artworkId) => {
    if (artworkId) window.open(`/characters/artwork/${artworkId}`, "_blank");
  };

  const showConfirmDialog = (action, params) => {
    setConfirmAction({ action, params });
    setDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;

    try {
      switch (confirmAction.action) {
        case "lock":
          await LockAccount(confirmAction.params.accountId);
          break;
        case "unlock":
          await UnlockAccount(confirmAction.params.accountId);
          break;
        case "toggleArtwork": {
          const { artworkId, artworkStatus } = confirmAction.params;
          const statusNum = Number(artworkStatus);
          let newStatus;
          if (!isNaN(statusNum)) {
            newStatus = String(statusNum === 0 ? "1" : "0");
          } else {
            newStatus = undefined;
          }
          await updateArtworkStatus(artworkId, newStatus);
          break;
        }
        case "complete":
          await UpdateReportStatus(confirmAction.params.reportId);
          break;
        default:
          break;
      }
      await fetchReportsWithUserInfo();
    } catch (error) {
      console.error("Action error:", error);
    }
    setDialogOpen(false);
    setConfirmAction(null);
  };

  const renderReportTable = (reports, isPendingTab) => {
    if (loading) {
      return (
        <Box sx={{ p: 8, textAlign: "center" }}>
          <CircularProgress size={36} sx={{ color: "#3b82f6" }} />
        </Box>
      );
    }

    if (reports.length === 0) {
      return (
        <Box sx={{ p: 6, textAlign: "center", bgcolor: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
          <CheckCircleOutlineIcon sx={{ fontSize: 44, color: "#10b981", mb: 1 }} />
          <Typography variant="body1" sx={{ color: "#64748b", fontWeight: 500 }}>
            {isPendingTab
              ? "All clear! No pending violation reports."
              : "No reviewed reports logged."}
          </Typography>
        </Box>
      );
    }

    return (
      <Paper
        sx={{
          borderRadius: "16px",
          overflow: "hidden",
          border: "1px solid #e2e8f0",
          boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
        }}
      >
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Reporter</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Reported User</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Target Artwork</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Submitted Date</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Description / Reason</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Admin Actions</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }} align="center">Report Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reports.map((report) => {
                const reporter = report.reporterInfo || report.reporterID;
                const reported = report.reportedInfo || report.reportedID;
                const artwork = report.reportedArtworkID || report.reportedArtwork;
                const isPending =
                  String(report.status).toLowerCase() === "pending" ||
                  report.status === 0 ||
                  report.status === "0";

                const reporterName = reporter
                  ? `${reporter.firstName || ""} ${reporter.lastName || ""}`.trim() || reporter.username || "Anonymous"
                  : "Anonymous";

                const reportedName = reported
                  ? `${reported.firstName || ""} ${reported.lastName || ""}`.trim() || reported.username || "Reported User"
                  : "N/A";

                return (
                  <TableRow key={report._id || report.reportId} hover sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                    {/* Reporter */}
                    <TableCell>
                      <Box
                        onClick={() => reporter?._id && handleUserClick(reporter._id)}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          cursor: reporter?._id ? "pointer" : "default",
                          "&:hover": reporter?._id ? { color: "#2563eb", textDecoration: "underline" } : {},
                        }}
                      >
                        <Avatar
                          src={reporter?.profilePicture}
                          sx={{ width: 32, height: 32, fontSize: "0.8rem", bgcolor: "#3b82f6" }}
                        >
                          {(reporterName[0] || "U").toUpperCase()}
                        </Avatar>
                        <Typography sx={{ fontSize: "0.875rem", fontWeight: 600 }}>
                          {reporterName}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Reported */}
                    <TableCell>
                      <Box
                        onClick={() => reported?._id && handleUserClick(reported._id)}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          cursor: reported?._id ? "pointer" : "default",
                          "&:hover": reported?._id ? { color: "#2563eb", textDecoration: "underline" } : {},
                        }}
                      >
                        <Avatar
                          src={reported?.profilePicture}
                          sx={{ width: 32, height: 32, fontSize: "0.8rem", bgcolor: "#ef4444" }}
                        >
                          {(reportedName[0] || "R").toUpperCase()}
                        </Avatar>
                        <Typography sx={{ fontSize: "0.875rem", fontWeight: 600 }}>
                          {reportedName}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Artwork */}
                    <TableCell>
                      {artwork && (artwork._id || artwork) ? (
                        <Box
                          onClick={() => handleArtworkClick(artwork._id || artwork)}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                            cursor: "pointer",
                            "&:hover .art-title": { color: "#2563eb", textDecoration: "underline" },
                          }}
                        >
                          <Avatar
                            src={artwork.imageFile?.preview || artwork.imageFile?.image || ""}
                            variant="rounded"
                            sx={{ width: 44, height: 44, border: "1px solid #e2e8f0" }}
                          />
                          <Box>
                            <Typography
                              className="art-title"
                              sx={{
                                fontSize: "0.85rem",
                                fontWeight: 600,
                                color: "#0f172a",
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                              }}
                            >
                              {artwork.artworkName || "View Artwork"}
                              <OpenInNewIcon sx={{ fontSize: 13, color: "#94a3b8" }} />
                            </Typography>
                            {typeof artwork.status !== "undefined" && (
                              <Typography variant="caption" sx={{ color: String(artwork.status) === "0" ? "#dc2626" : "#059669" }}>
                                {String(artwork.status) === "0" ? "Hidden" : "Public"}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      ) : (
                        <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                          No artwork attached
                        </Typography>
                      )}
                    </TableCell>

                    {/* Date */}
                    <TableCell sx={{ color: "#64748b", fontSize: "0.825rem" }}>
                      {moment(report.createdDate || report.createdAt).format("YYYY-MM-DD HH:mm")}
                    </TableCell>

                    {/* Description */}
                    <TableCell sx={{ maxWidth: 220, color: "#334155", fontSize: "0.875rem" }}>
                      {report.description || "No detail provided"}
                    </TableCell>

                    {/* Actions */}
                    <TableCell>
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.8 }}>
                        {reported?._id && typeof reported?.isActive !== "undefined" && (
                          reported.isActive ? (
                            <Button
                              variant="outlined"
                              color="error"
                              size="small"
                              startIcon={<LockIcon sx={{ fontSize: 14 }} />}
                              onClick={() => showConfirmDialog("lock", { accountId: reported._id, name: reportedName })}
                              sx={{
                                textTransform: "none",
                                borderRadius: "8px",
                                fontSize: "0.75rem",
                                fontWeight: 600,
                                py: 0.3,
                              }}
                            >
                              Lock Account
                            </Button>
                          ) : (
                            <Button
                              variant="outlined"
                              color="success"
                              size="small"
                              startIcon={<LockOpenIcon sx={{ fontSize: 14 }} />}
                              onClick={() => showConfirmDialog("unlock", { accountId: reported._id, name: reportedName })}
                              sx={{
                                textTransform: "none",
                                borderRadius: "8px",
                                fontSize: "0.75rem",
                                fontWeight: 600,
                                py: 0.3,
                              }}
                            >
                              Unlock Account
                            </Button>
                          )
                        )}

                        {artwork && (artwork._id || artwork) && (
                          <Button
                            variant="outlined"
                            size="small"
                            startIcon={String(artwork?.status) === "0" ? <VisibilityIcon sx={{ fontSize: 14 }} /> : <VisibilityOffIcon sx={{ fontSize: 14 }} />}
                            onClick={() =>
                              showConfirmDialog("toggleArtwork", {
                                artworkId: artwork._id || artwork,
                                artworkStatus: artwork.status,
                                name: artwork.artworkName,
                              })
                            }
                            sx={{
                              textTransform: "none",
                              borderRadius: "8px",
                              fontSize: "0.75rem",
                              fontWeight: 600,
                              py: 0.3,
                              color: "#475569",
                              borderColor: "#cbd5e1",
                            }}
                          >
                            {String(artwork?.status) === "0" ? "Unhide Work" : "Hide Work"}
                          </Button>
                        )}
                      </Box>
                    </TableCell>

                    {/* Status / Complete */}
                    <TableCell align="center">
                      {isPending ? (
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => showConfirmDialog("complete", { reportId: report._id || report.reportId })}
                          sx={{
                            textTransform: "none",
                            borderRadius: "8px",
                            fontWeight: 700,
                            fontSize: "0.78rem",
                            bgcolor: "#f59e0b",
                            color: "#ffffff",
                            "&:hover": { bgcolor: "#d97706" },
                          }}
                        >
                          Resolve Report
                        </Button>
                      ) : (
                        <Chip
                          icon={<CheckCircleOutlineIcon sx={{ fontSize: "14px !important", color: "#059669 !important" }} />}
                          label="Resolved"
                          size="small"
                          sx={{
                            bgcolor: "#ecfdf5",
                            color: "#059669",
                            fontWeight: 700,
                            border: "1px solid #a7f3d0",
                          }}
                        />
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    );
  };

  return (
    <Box sx={{ width: "100%", maxWidth: 1400, mx: "auto" }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: "#0f172a", mb: 0.5 }}>
          Content & Violation Reports
        </Typography>
        <Typography variant="body2" sx={{ color: "#64748b" }}>
          Supervise user submitted reports regarding terms violation, copyrighted art, or inappropriate behavior.
        </Typography>
      </Box>

      {/* Styled Tabs */}
      <Paper
        sx={{
          p: 0.8,
          mb: 3,
          borderRadius: "14px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
          bgcolor: "#ffffff",
          display: "inline-flex",
        }}
      >
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          TabIndicatorProps={{ style: { display: "none" } }}
          sx={{
            minHeight: "unset",
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.875rem",
              borderRadius: "10px",
              minHeight: 40,
              px: 2.5,
              py: 1,
              color: "#64748b",
              transition: "all 0.2s",
              "&.Mui-selected": {
                bgcolor: "#0f172a",
                color: "#ffffff",
              },
            },
          }}
        >
          <Tab
            label={
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                Pending Reports
                {unfinishedReports.length > 0 && (
                  <Chip
                    label={unfinishedReports.length}
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      bgcolor: tabValue === 0 ? "#ef4444" : "#fef2f2",
                      color: tabValue === 0 ? "#ffffff" : "#dc2626",
                    }}
                  />
                )}
              </Box>
            }
          />
          <Tab
            label={
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                Resolved Reports
                <Chip
                  label={finishedReports.length}
                  size="small"
                  sx={{
                    height: 18,
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    bgcolor: tabValue === 1 ? "#3b82f6" : "#f1f5f9",
                    color: tabValue === 1 ? "#ffffff" : "#64748b",
                  }}
                />
              </Box>
            }
          />
        </Tabs>
      </Paper>

      <TabPanel value={tabValue} index={0}>
        {renderReportTable(unfinishedReports, true)}
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        {renderReportTable(finishedReports, false)}
      </TabPanel>

      {/* Confirmation Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        PaperProps={{ sx: { borderRadius: "16px", p: 1, maxWidth: 440 } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: "#0f172a" }}>
          Confirm Moderation Action
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: "#475569" }}>
            Are you sure you want to{" "}
            <strong>
              {confirmAction?.action === "complete"
                ? "mark this report as resolved"
                : confirmAction?.action === "lock"
                ? `lock account "${confirmAction?.params?.name || "this user"}"`
                : confirmAction?.action === "unlock"
                ? `unlock account "${confirmAction?.params?.name || "this user"}"`
                : confirmAction?.action === "toggleArtwork"
                ? confirmAction?.params?.artworkStatus === 0
                  ? "unhide this artwork"
                  : "hide this artwork from public view"
                : "proceed with this action"}
            </strong>
            ?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={() => setDialogOpen(false)} sx={{ textTransform: "none", color: "#64748b" }}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmAction}
            variant="contained"
            color="primary"
            sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px" }}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

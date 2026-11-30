import React, { useEffect, useState } from "react";
import {
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Paper,
  Avatar,
  CircularProgress,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import VerifiedIcon from "@mui/icons-material/Verified";
import { AdminGetAPI } from "../../API/AdminAPI/GET.tsx";
import { AdminPutAPI } from "../../API/AdminAPI/PUT.tsx";
import { useRankPostAPI } from "../../API/PackageAPI/POST.tsx";
import { ArtisForm } from "../../Interfaces/ArtisFormInterface.ts";

export default function RequestToUpgrade() {
  const [forms, setForms] = useState<ArtisForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    action: "accept" | "refuse";
    formId: string;
    userId: string;
    name?: string;
  } | null>(null);
  const [descriptionDialog, setDescriptionDialog] = useState<{
    open: boolean;
    description: string;
    name?: string;
  }>({ open: false, description: "" });
  const navigate = useNavigate();

  const { getAllArtisForm } = AdminGetAPI();
  const { updateStatusArtisForm } = AdminPutAPI();
  const { upgradeToArtist } = useRankPostAPI();

  const fetchFormsWithUserInfo = async () => {
    setLoading(true);
    try {
      const formList = await getAllArtisForm();
      setForms(Array.isArray(formList?.data) ? formList.data : []);
    } catch (error) {
      console.error("Failed to fetch upgrade forms", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFormsWithUserInfo();
  }, []);

  const handleUserClick = (accountId: any) => {
    if (accountId) window.open(`/characters/profile/${accountId}`, "_blank");
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;

    setSubmitting(true);
    try {
      if (confirmAction.action === "accept") {
        await updateStatusArtisForm(confirmAction.formId, true);
        await upgradeToArtist(confirmAction.userId);
      } else {
        await updateStatusArtisForm(confirmAction.formId, false);
      }
      await fetchFormsWithUserInfo();
    } catch (error) {
      console.error("Action error:", error);
    } finally {
      setSubmitting(false);
      setConfirmAction(null);
    }
  };

  const handleViewDescription = (description: string, name?: string) => {
    setDescriptionDialog({ open: true, description, name });
  };

  return (
    <Box sx={{ width: "100%", maxWidth: 1400, mx: "auto" }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: "#0f172a", mb: 0.5 }}>
          Creator Upgrade Applications
        </Typography>
        <Typography variant="body2" sx={{ color: "#64748b" }}>
          Review creator application forms, inspect their portfolios and biographies, and grant official Artist badge privileges.
        </Typography>
      </Box>

      {/* Main Table Card */}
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
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Form ID</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>User Applicant</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Submission Date</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Biography / Statement</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }} align="center">Status</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }} align="right">Decision Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                    <CircularProgress size={36} sx={{ color: "#3b82f6" }} />
                  </TableCell>
                </TableRow>
              ) : forms.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6, color: "#94a3b8" }}>
                    No creator upgrade applications found.
                  </TableCell>
                </TableRow>
              ) : (
                forms.map((form) => {
                  const u = form.userId;
                  const fullName = u
                    ? `${u.lastName || ""} ${u.firstName || ""}`.trim() || u.username || "Applicant"
                    : "Unknown User";

                  const isPending = form.status === null;
                  const isAccepted = form.status === true;

                  return (
                    <TableRow key={form._id} hover sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                      <TableCell sx={{ fontFamily: "monospace", fontSize: "0.825rem", color: "#64748b" }}>
                        {form._id}
                      </TableCell>
                      <TableCell>
                        <Box
                          onClick={() => u?._id && handleUserClick(u._id)}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                            cursor: "pointer",
                            "&:hover": { color: "#2563eb", textDecoration: "underline" },
                          }}
                        >
                          <Avatar
                            src={u?.profilePicture}
                            sx={{ width: 36, height: 36, bgcolor: "#3b82f6", fontSize: "0.85rem" }}
                          >
                            {(fullName[0] || "U").toUpperCase()}
                          </Avatar>
                          <Box>
                            <Typography sx={{ fontSize: "0.9rem", fontWeight: 600 }}>
                              {fullName}
                            </Typography>
                            {u?.email && (
                              <Typography variant="caption" sx={{ color: "#64748b" }}>
                                {u.email}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ color: "#64748b", fontSize: "0.825rem" }}>
                        {moment(form.dateCreation).format("YYYY-MM-DD HH:mm")}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => handleViewDescription(form.description, fullName)}
                          sx={{
                            textTransform: "none",
                            borderRadius: "8px",
                            fontSize: "0.78rem",
                            fontWeight: 600,
                            borderColor: "#cbd5e1",
                            color: "#334155",
                            "&:hover": { bgcolor: "#f1f5f9" },
                          }}
                        >
                          Read Statement
                        </Button>
                      </TableCell>
                      <TableCell align="center">
                        {isPending ? (
                          <Chip
                            icon={<HourglassEmptyIcon sx={{ fontSize: "14px !important", color: "#d97706 !important" }} />}
                            label="Pending Review"
                            size="small"
                            sx={{
                              bgcolor: "#fef3c7",
                              color: "#d97706",
                              fontWeight: 700,
                              border: "1px solid #fde68a",
                            }}
                          />
                        ) : isAccepted ? (
                          <Chip
                            icon={<VerifiedIcon sx={{ fontSize: "14px !important", color: "#059669 !important" }} />}
                            label="Upgraded to Artist"
                            size="small"
                            sx={{
                              bgcolor: "#ecfdf5",
                              color: "#059669",
                              fontWeight: 700,
                              border: "1px solid #a7f3d0",
                            }}
                          />
                        ) : (
                          <Chip
                            icon={<HighlightOffIcon sx={{ fontSize: "14px !important", color: "#dc2626 !important" }} />}
                            label="Refused"
                            size="small"
                            sx={{
                              bgcolor: "#fef2f2",
                              color: "#dc2626",
                              fontWeight: 700,
                              border: "1px solid #fecaca",
                            }}
                          />
                        )}
                      </TableCell>
                      <TableCell align="right">
                        {isPending ? (
                          <Box sx={{ display: "inline-flex", gap: 1 }}>
                            <Button
                              variant="contained"
                              color="success"
                              size="small"
                              onClick={() =>
                                setConfirmAction({
                                  action: "accept",
                                  formId: form._id!,
                                  userId: String(form.userId._id),
                                  name: fullName,
                                })
                              }
                              sx={{
                                textTransform: "none",
                                fontWeight: 700,
                                borderRadius: "8px",
                                fontSize: "0.78rem",
                              }}
                            >
                              Approve Upgrade
                            </Button>
                            <Button
                              variant="outlined"
                              color="error"
                              size="small"
                              onClick={() =>
                                setConfirmAction({
                                  action: "refuse",
                                  formId: form._id!,
                                  userId: String(form.userId._id),
                                  name: fullName,
                                })
                              }
                              sx={{
                                textTransform: "none",
                                fontWeight: 700,
                                borderRadius: "8px",
                                fontSize: "0.78rem",
                              }}
                            >
                              Refuse
                            </Button>
                          </Box>
                        ) : (
                          <Typography variant="caption" sx={{ color: "#94a3b8", fontStyle: "italic" }}>
                            Decision final
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Action Confirmation Dialog */}
      <Dialog
        open={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        PaperProps={{ sx: { borderRadius: "16px", p: 1, maxWidth: 440 } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: "#0f172a" }}>
          {confirmAction?.action === "accept" ? "Approve Artist Upgrade" : "Refuse Upgrade Application"}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: "#475569" }}>
            Are you sure you want to{" "}
            <strong>{confirmAction?.action === "accept" ? "approve and upgrade" : "refuse"}</strong> the application
            for <strong>"{confirmAction?.name || "this user"}"</strong>?
          </Typography>
          {confirmAction?.action === "accept" && (
            <Typography variant="caption" sx={{ color: "#059669", display: "block", mt: 1, fontWeight: 500 }}>
              ✓ The user will receive full Artist privileges and rank.
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={() => setConfirmAction(null)} sx={{ textTransform: "none", color: "#64748b" }}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmAction}
            variant="contained"
            color={confirmAction?.action === "accept" ? "success" : "error"}
            disabled={submitting}
            sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px", px: 2.5 }}
          >
            {submitting ? "Processing..." : confirmAction?.action === "accept" ? "Approve" : "Refuse"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Description Dialog */}
      <Dialog
        open={descriptionDialog.open}
        onClose={() => setDescriptionDialog({ open: false, description: "" })}
        PaperProps={{ sx: { borderRadius: "16px", p: 1, maxWidth: 520 } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: "#0f172a" }}>
          Applicant Statement — {descriptionDialog.name || "Creator"}
        </DialogTitle>
        <DialogContent>
          <Paper
            sx={{
              p: 2.5,
              bgcolor: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
              maxHeight: 320,
              overflowY: "auto",
            }}
          >
            <Typography variant="body2" sx={{ color: "#334155", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
              {descriptionDialog.description || "No biography provided by applicant."}
            </Typography>
          </Paper>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button
            onClick={() => setDescriptionDialog({ open: false, description: "" })}
            variant="contained"
            sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px" }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

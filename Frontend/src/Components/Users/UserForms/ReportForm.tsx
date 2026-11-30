import React, { useState, useContext } from "react";
import {
  Box,
  Button,
  Checkbox,
  Typography,
  Chip,
  Stack,
  TextField,
  Divider,
  Alert,
  IconButton,
  Paper,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ReportProblemRoundedIcon from "@mui/icons-material/ReportProblemRounded";
import PaletteRoundedIcon from "@mui/icons-material/PaletteRounded";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";

import { ThemeContext } from "../../Themes/ThemeProvider.tsx";
import { useAuth } from "../../../secure/AuthContext.tsx";
import { ReportPostAPI } from "../../../API/ReportAPI/POST.tsx";

const REPORT_REASONS = [
  {
    category: "Nội dung & Hình ảnh",
    items: [
      "Nội dung nhạy cảm, bạo lực hoặc khiêu dâm",
      "Vi phạm bản quyền (sao chép, đăng lại tranh không xin phép)",
      "Tác phẩm đạo nhái hoặc mạo danh tác giả gốc",
    ],
  },
  {
    category: "Bình luận & Giao tiếp",
    items: [
      "Ngôn từ đả kích, thô tục hoặc quấy rối cá nhân",
      "Phát ngôn thù địch, phân biệt chủng tộc / tôn giáo",
      "Spam, quảng cáo trái phép hoặc liên kết độc hại",
    ],
  },
  {
    category: "Hành vi người dùng",
    items: [
      "Gian lận giao dịch, quỵt hoa hồng hoặc lừa đảo Coins",
      "Mạo danh nghệ sĩ khác hoặc thông tin sai lệch",
      "Hành vi phá hoại cộng đồng ArtHub",
    ],
  },
  {
    category: "Khác",
    items: ["Lý do khác (vui lòng mô tả chi tiết bên dưới)"],
  },
];

type ReportType = "Artwork" | "Comment" | "User";

export type ReportFormProps = {
  reporterId?: number | string;
  reportedId?: number | string;
  artworkId?: number | string;
  commentDetail?: string;
  initialType?: ReportType;
  onClose: () => void;
};

export default function ReportForm({
  reporterId,
  reportedId,
  artworkId,
  commentDetail,
  initialType,
  onClose,
}: ReportFormProps) {
  const { theme, dark } = useContext(ThemeContext);
  const { user } = useAuth();
  const sessionUserId = user?._id ?? (user as any)?.userId;

  const defaultType: ReportType =
    initialType || (commentDetail ? "Comment" : artworkId ? "Artwork" : "User");

  const [selectedType, setSelectedType] = useState<ReportType>(defaultType);
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [otherDescription, setOtherDescription] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const { createReport } = ReportPostAPI();

  const handleReasonClick = (reason: string) => {
    setSelectedReasons((prev) =>
      prev.includes(reason)
        ? prev.filter((r) => r !== reason)
        : [...prev, reason]
    );
  };

  const isOtherSelected = selectedReasons.some((r) =>
    r.toLowerCase().includes("lý do khác")
  );

  const handleSubmit = async () => {
    setErrorMessage("");

    const currentReporter = reporterId || sessionUserId;
    if (!currentReporter) {
      setErrorMessage("Vui lòng đăng nhập để gửi báo cáo vi phạm.");
      return;
    }

    if (!reportedId) {
      setErrorMessage("Không tìm thấy thông tin đối tượng bị báo cáo.");
      return;
    }

    if (selectedReasons.length === 0) {
      setErrorMessage("Vui lòng chọn ít nhất một lý do báo cáo.");
      return;
    }

    if (isOtherSelected && !otherDescription.trim()) {
      setErrorMessage("Vui lòng nhập mô tả chi tiết lý do bạn chọn.");
      return;
    }

    if (!confirm) {
      setErrorMessage("Vui lòng tích vào ô xác nhận tính trung thực của báo cáo.");
      return;
    }

    // Xây dựng mô tả chi tiết kèm ngữ cảnh loại nội dung
    const typeLabel =
      selectedType === "Artwork"
        ? "Tác phẩm"
        : selectedType === "Comment"
        ? "Bình luận"
        : "Người dùng";

    let fullDescription = `[Loại vi phạm: ${typeLabel}] `;
    if (commentDetail && selectedType === "Comment") {
      fullDescription += `[Nội dung bình luận: "${commentDetail.slice(0, 150)}"] `;
    }
    fullDescription += `Lý do: ${selectedReasons.join(" | ")}`;
    if (otherDescription.trim()) {
      fullDescription += ` - Chi tiết bổ sung: ${otherDescription.trim()}`;
    }

    const payload = {
      reporterID: String(currentReporter),
      reportedID: String(reportedId),
      reportedArtworkID:
        selectedType === "Artwork" || selectedType === "Comment"
          ? artworkId
            ? String(artworkId)
            : null
          : null,
      description: fullDescription,
      status: "Pending",
    };

    try {
      setLoading(true);
      await createReport(payload);
      alert("Báo cáo vi phạm đã được gửi thành công. Đội ngũ quản trị viên sẽ xem xét và xử lý để bảo vệ tính toàn vẹn của nền tảng!");
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || "Gửi báo cáo thất bại. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        p: { xs: 2.5, sm: 3.5 },
        maxWidth: 620,
        backgroundColor: dark ? "#1a1a2e" : "#ffffff",
        color: dark ? "#ffffff" : "#0f172a",
        borderRadius: "24px",
      }}
    >
      {/* Tiêu đề Modal */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: "14px",
              backgroundColor: "rgba(239, 68, 68, 0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ef4444",
            }}
          >
            <ReportProblemRoundedIcon sx={{ fontSize: 26 }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              Báo Cáo Vi Phạm
            </Typography>
            <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
              Góp phần xây dựng cộng đồng nghệ thuật văn minh & trong sạch
            </Typography>
          </Box>
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ color: "text.secondary" }}>
          <CloseRoundedIcon />
        </IconButton>
      </Box>

      <Divider sx={{ mb: 2.5, borderColor: dark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)" }} />

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: "12px", fontSize: "0.85rem" }}>
          {errorMessage}
        </Alert>
      )}

      {/* 1. Chọn loại nội dung cần báo cáo */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: "text.secondary" }}>
          1. Đối tượng báo cáo
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            variant={selectedType === "Artwork" ? "contained" : "outlined"}
            startIcon={<PaletteRoundedIcon />}
            onClick={() => setSelectedType("Artwork")}
            disabled={!artworkId}
            sx={{
              borderRadius: "12px",
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.85rem",
              background: selectedType === "Artwork" ? "#ef4444" : "transparent",
              color: selectedType === "Artwork" ? "#fff" : "inherit",
              borderColor: dark ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.2)",
            }}
          >
            Tác phẩm
          </Button>

          <Button
            size="small"
            variant={selectedType === "Comment" ? "contained" : "outlined"}
            startIcon={<ChatBubbleOutlineRoundedIcon />}
            onClick={() => setSelectedType("Comment")}
            sx={{
              borderRadius: "12px",
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.85rem",
              background: selectedType === "Comment" ? "#ef4444" : "transparent",
              color: selectedType === "Comment" ? "#fff" : "inherit",
              borderColor: dark ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.2)",
            }}
          >
            Bình luận
          </Button>

          <Button
            size="small"
            variant={selectedType === "User" ? "contained" : "outlined"}
            startIcon={<PersonOutlineRoundedIcon />}
            onClick={() => setSelectedType("User")}
            sx={{
              borderRadius: "12px",
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.85rem",
              background: selectedType === "User" ? "#ef4444" : "transparent",
              color: selectedType === "User" ? "#fff" : "inherit",
              borderColor: dark ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.2)",
            }}
          >
            Người dùng / Hành vi
          </Button>
        </Stack>

        {/* Trích đoạn bình luận nếu có */}
        {commentDetail && selectedType === "Comment" && (
          <Paper
            elevation={0}
            sx={{
              mt: 1.5,
              p: 1.5,
              borderRadius: "12px",
              backgroundColor: dark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.03)",
              borderLeft: "3px solid #ef4444",
            }}
          >
            <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 700, display: "block" }}>
              Nội dung bình luận bị phản ánh:
            </Typography>
            <Typography variant="body2" sx={{ fontStyle: "italic", mt: 0.5, color: "text.primary" }}>
              "{commentDetail}"
            </Typography>
          </Paper>
        )}
      </Box>

      {/* 2. Chọn lý do vi phạm */}
      <Box sx={{ mb: 2.5 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: "text.secondary" }}>
          2. Chọn lý do vi phạm (có thể chọn nhiều lý do)
        </Typography>

        <Stack spacing={1.5}>
          {REPORT_REASONS.map((group, gIdx) => (
            <Box key={gIdx}>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontWeight: 700,
                  fontSize: "0.75rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  display: "block",
                  mb: 0.8,
                }}
              >
                {group.category}
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.8 }}>
                {group.items.map((reason) => {
                  const isSelected = selectedReasons.includes(reason);
                  return (
                    <Chip
                      key={reason}
                      label={reason}
                      clickable
                      onClick={() => handleReasonClick(reason)}
                      color={isSelected ? "error" : "default"}
                      variant={isSelected ? "filled" : "outlined"}
                      sx={{
                        borderRadius: "10px",
                        fontWeight: 600,
                        fontSize: "0.8rem",
                        borderColor: isSelected
                          ? "transparent"
                          : dark
                          ? "rgba(255, 255, 255, 0.15)"
                          : "rgba(0, 0, 0, 0.15)",
                      }}
                    />
                  );
                })}
              </Box>
            </Box>
          ))}
        </Stack>
      </Box>

      {/* 3. Mô tả chi tiết thêm nếu có */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.8, color: "text.secondary" }}>
          3. Mô tả chi tiết & bằng chứng bổ sung (nếu có)
        </Typography>
        <TextField
          fullWidth
          multiline
          rows={3}
          size="small"
          placeholder="Cung cấp thêm chi tiết, thời gian vi phạm hoặc liên kết liên quan để Admin xử lý nhanh chóng..."
          value={otherDescription}
          onChange={(e) => setOtherDescription(e.target.value)}
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: "14px",
              backgroundColor: dark ? "rgba(255, 255, 255, 0.03)" : "rgba(0, 0, 0, 0.02)",
            },
          }}
        />
      </Box>

      {/* 4. Xác nhận tính trung thực */}
      <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
        <Checkbox
          checked={confirm}
          onChange={(e) => setConfirm(e.target.checked)}
          sx={{ color: "#ef4444", "&.Mui-checked": { color: "#ef4444" }, p: 0.5, mr: 1 }}
        />
        <Typography variant="body2" sx={{ fontSize: "0.85rem", color: "text.secondary" }}>
          Tôi xác nhận thông tin báo cáo trên là trung thực và chịu trách nhiệm về phản ánh này.
        </Typography>
      </Box>

      {/* Hành động */}
      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
        <Button
          variant="outlined"
          onClick={onClose}
          sx={{
            borderRadius: "12px",
            textTransform: "none",
            fontWeight: 600,
            px: 2.5,
            borderColor: dark ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.2)",
            color: "inherit",
          }}
        >
          Hủy Bỏ
        </Button>
        <Button
          variant="contained"
          color="error"
          disabled={loading || selectedReasons.length === 0 || !confirm}
          onClick={handleSubmit}
          sx={{
            borderRadius: "12px",
            textTransform: "none",
            fontWeight: 700,
            px: 3,
            boxShadow: "0 8px 16px -4px rgba(239, 68, 68, 0.4)",
          }}
        >
          {loading ? "Đang gửi..." : "Gửi Báo Cáo"}
        </Button>
      </Box>
    </Box>
  );
}

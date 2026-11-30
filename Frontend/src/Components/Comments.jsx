import React, { useState, useEffect, useContext } from "react";
import {
  Typography,
  Box,
  Button,
  TextField,
  Avatar,
  Paper,
  Stack,
  Divider,
  Dialog,
  Tooltip,
  IconButton,
} from "@mui/material";
import {
  Send as SendIcon,
  Reply as ReplyIcon,
  Close as CloseIcon,
  AccessTime as AccessTimeIcon,
  ChatBubbleOutline as ChatBubbleOutlineIcon,
  FlagOutlined as FlagIcon,
} from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";

import { useCommentGetAPI } from "../API/CommentAPI/CommentApi.tsx";
import { useCommentPostAPI } from "../API/ArtworkAPI/GET.tsx";
import { useReplyCommentGetAPI } from "../API/CommentAPI/ReplyCommentApi.tsx";
import { useReplyCommentPostAPI } from "../API/CommentAPI/CommentApi.tsx";
import { UserGetAPI } from "../API/UserAPI/GET.tsx";
import { useAuth } from "../secure/AuthContext.tsx";
import { ThemeContext } from "./Themes/ThemeProvider.tsx";
import ReportForm from "./Users/UserForms/ReportForm.tsx";

export default function Comments() {
  const [artworkID, setArtworkID] = useState(null);
  const [artworkState, setArtworkState] = useState(false);
  const [comments, setComments] = useState([]);
  const { getCommentByArtworkId } = useCommentGetAPI();
  const { dark } = useContext(ThemeContext);

  useEffect(() => {
    const pathParts = window.location.pathname.split("/");
    const id = pathParts[pathParts.length - 1];
    setArtworkID(id);
    const fetchComments = async () => {
      try {
        const commentsData = await getCommentByArtworkId(id);
        setComments(commentsData.data || []);
      } catch (error) {
        setComments([]);
      }
    };
    fetchComments();
  }, [artworkState]);

  const onComment = (newComment) => {
    setComments((prev) => [newComment, ...prev]);
  };

  return (
    <Box sx={{ width: "100%" }}>
      {/* Header */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
        <ChatBubbleOutlineIcon sx={{ color: "#00b4db", fontSize: 26 }} />
        <Typography
          variant="h5"
          sx={{
            fontWeight: 800,
            fontSize: "1.35rem",
            color: dark ? "#ffffff" : "#0f172a",
          }}
        >
          Bình Luận ({comments.length})
        </Typography>
      </Box>

      {/* Grid: Form bên trái, danh sách bình luận bên phải */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: 3.5,
          alignItems: "flex-start",
        }}
      >
        {/* Khung nhập bình luận */}
        <Box sx={{ width: { xs: "100%", md: "42%" } }}>
          <CommentInput
            onComment={onComment}
            artworkID={artworkID}
            setArtworkState={setArtworkState}
            artworkState={artworkState}
          />
        </Box>

        {/* Danh sách bình luận */}
        <Box
          sx={{
            width: { xs: "100%", md: "58%" },
            maxHeight: "680px",
            overflowY: "auto",
            pr: 1,
            "&::-webkit-scrollbar": { width: "6px" },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "rgba(0, 180, 219, 0.3)",
              borderRadius: "4px",
            },
          }}
        >
          {comments.length === 0 ? (
            <Paper
              elevation={0}
              sx={{
                p: 4,
                textAlign: "center",
                borderRadius: "16px",
                backgroundColor: dark ? "rgba(255, 255, 255, 0.03)" : "rgba(0, 0, 0, 0.02)",
                border: "1px dashed",
                borderColor: dark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.12)",
              }}
            >
              <Typography sx={{ color: dark ? "rgba(255, 255, 255, 0.6)" : "#64748b" }}>
                Chưa có bình luận nào. Hãy là người đầu tiên chia sẻ cảm nghĩ về tác phẩm!
              </Typography>
            </Paper>
          ) : (
            <Stack spacing={2}>
              {comments.map((comment, index) => (
                <CommentItem
                  key={comment._id || index}
                  comment={comment}
                  setArtworkState={setArtworkState}
                  artworkState={artworkState}
                  artworkID={artworkID}
                />
              ))}
            </Stack>
          )}
        </Box>
      </Box>
    </Box>
  );
}

const CommentItem = ({ comment, setArtworkState, artworkState, artworkID }) => {
  const [isReplying, setIsReplying] = useState(false);
  const [newReply, setNewReply] = useState("");
  const [replyComments, setReplyComments] = useState([]);
  const [openReport, setOpenReport] = useState(false);
  const [reportTarget, setReportTarget] = useState(null);
  const { getRepliesByCommentId } = useReplyCommentGetAPI();
  const { postReplyComment } = useReplyCommentPostAPI();
  const { user } = useAuth();
  const { dark } = useContext(ThemeContext);

  const commentAuthor = comment.userId || comment.user;
  const commentAuthorId =
    typeof commentAuthor === "object"
      ? commentAuthor?._id || commentAuthor?.userId
      : commentAuthor;

  useEffect(() => {
    const fetchReplies = async () => {
      if (!comment?._id) return;
      try {
        const repliesData = await getRepliesByCommentId(comment._id);
        setReplyComments(repliesData.data || []);
      } catch (error) {
        setReplyComments([]);
      }
    };
    fetchReplies();
  }, [comment?._id]);

  const handleReplyComment = async () => {
    if (!user) {
      alert("Vui lòng đăng nhập để phản hồi bình luận.");
      return;
    }

    if (!newReply.trim()) return;

    try {
      const replyData = {
        commentId: comment._id,
        replyDetail: newReply.trim(),
      };

      const response = await postReplyComment(replyData);
      if (response?.data) {
        setReplyComments((prevReplies) => [
          {
            ...response.data,
            userId: user,
          },
          ...prevReplies,
        ]);
        setNewReply("");
        setIsReplying(false);
      }
    } catch (error) {
      console.error("Error replying to comment:", error);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    try {
      const d = new Date(dateString);
      return d.toLocaleString("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: "18px",
        backgroundColor: dark ? "rgba(255, 255, 255, 0.05)" : "#ffffff",
        border: "1px solid",
        borderColor: dark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.08)",
        boxShadow: dark ? "0 4px 20px rgba(0,0,0,0.25)" : "0 4px 20px rgba(0,0,0,0.04)",
        transition: "all 0.2s ease",
        "&:hover": {
          borderColor: "rgba(0, 180, 219, 0.4)",
          boxShadow: dark
            ? "0 6px 24px rgba(0,0,0,0.35), 0 0 12px rgba(0, 180, 219, 0.1)"
            : "0 6px 24px rgba(0,0,0,0.07)",
        },
      }}
    >
      {/* Header: Avatar, Name & Date */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          mb: 1.5,
        }}
      >
        <CommentUserDisplay user={comment.userId || comment.user} size={42} />

        <Stack direction="row" spacing={1} alignItems="center">
          {/* Nút Báo cáo bình luận (chỉ hiển thị nếu không phải bình luận của chính mình) */}
          {user && commentAuthorId && String(user._id) !== String(commentAuthorId) && (
            <Tooltip title="Báo cáo bình luận này">
              <IconButton
                size="small"
                onClick={() => {
                  setReportTarget({
                    reportedId: commentAuthorId,
                    commentDetail: comment.commentDetail,
                  });
                  setOpenReport(true);
                }}
                sx={{
                  color: dark ? "rgba(255, 255, 255, 0.45)" : "#94a3b8",
                  "&:hover": {
                    color: "#ef4444",
                    backgroundColor: "rgba(239, 68, 68, 0.1)",
                  },
                }}
              >
                <FlagIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}

          {/* Reply Button */}
          <Button
            size="small"
            onClick={() => setIsReplying(!isReplying)}
            startIcon={isReplying ? <CloseIcon /> : <ReplyIcon />}
            sx={{
              textTransform: "none",
              borderRadius: "10px",
              fontWeight: 600,
              fontSize: "0.82rem",
              px: 1.5,
              py: 0.4,
              color: isReplying ? "#ef4444" : "#00b4db",
              backgroundColor: isReplying
                ? "rgba(239, 68, 68, 0.1)"
                : "rgba(0, 180, 219, 0.1)",
              "&:hover": {
                backgroundColor: isReplying
                  ? "rgba(239, 68, 68, 0.2)"
                  : "rgba(0, 180, 219, 0.2)",
              },
            }}
          >
            {isReplying ? "Hủy" : "Trả lời"}
          </Button>
        </Stack>
      </Box>

      {/* Comment Detail Body */}
      <Typography
        sx={{
          color: dark ? "rgba(255, 255, 255, 0.92)" : "#1e293b",
          fontSize: "0.95rem",
          lineHeight: 1.6,
          wordBreak: "break-word",
          pl: "52px",
          mb: 1,
        }}
      >
        {comment.commentDetail}
      </Typography>

      {/* Time footer */}
      <Box sx={{ pl: "52px", display: "flex", alignItems: "center", gap: 0.6 }}>
        <AccessTimeIcon sx={{ fontSize: 13, color: dark ? "rgba(255, 255, 255, 0.45)" : "#94a3b8" }} />
        <Typography
          variant="caption"
          sx={{
            color: dark ? "rgba(255, 255, 255, 0.45)" : "#94a3b8",
            fontSize: "0.78rem",
          }}
        >
          {formatDate(comment.dateCreated)}
        </Typography>
      </Box>

      {/* Reply Input Box */}
      {isReplying && (
        <Box sx={{ mt: 2, pl: "52px" }}>
          <Stack direction="row" spacing={1.5} alignItems="flex-start">
            <TextField
              size="small"
              fullWidth
              multiline
              rows={2}
              value={newReply}
              onChange={(e) => setNewReply(e.target.value)}
              placeholder="Nhập nội dung trả lời..."
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                  color: dark ? "#ffffff" : "#1e293b",
                  backgroundColor: dark ? "rgba(255, 255, 255, 0.05)" : "#f8fafc",
                  "& fieldset": {
                    borderColor: dark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.15)",
                  },
                  "&:hover fieldset": { borderColor: "#00b4db" },
                  "&.Mui-focused fieldset": { borderColor: "#00b4db" },
                },
              }}
            />
            <Button
              variant="contained"
              onClick={handleReplyComment}
              startIcon={<SendIcon />}
              sx={{
                height: "44px",
                borderRadius: "12px",
                textTransform: "none",
                fontWeight: 700,
                background: "linear-gradient(135deg, #00b4db, #0083b0)",
                boxShadow: "0 4px 14px rgba(0, 180, 219, 0.35)",
              }}
            >
              Gửi
            </Button>
          </Stack>
        </Box>
      )}

      {/* Danh sách Replies */}
      {replyComments.length > 0 && (
        <Stack spacing={1.5} sx={{ mt: 2, pl: { xs: 2, sm: 6 } }}>
          <Divider sx={{ borderColor: dark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.06)" }} />
          {replyComments.map((reply, rIdx) => (
            <Paper
              key={reply._id || rIdx}
              elevation={0}
              sx={{
                p: 1.8,
                borderRadius: "14px",
                backgroundColor: dark ? "rgba(255, 255, 255, 0.03)" : "#f8fafc",
                borderLeft: "3px solid #00b4db",
              }}
            >
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 0.8 }}>
                <CommentUserDisplay user={reply.userId || reply.user} size={32} />
                {user && (reply.userId?._id || reply.user?._id) && String(user._id) !== String(reply.userId?._id || reply.user?._id) && (
                  <Tooltip title="Báo cáo phản hồi này">
                    <IconButton
                      size="small"
                      onClick={() => {
                        const rAuthor = reply.userId || reply.user;
                        const rId = typeof rAuthor === "object" ? rAuthor._id || rAuthor.userId : rAuthor;
                        setReportTarget({
                          reportedId: rId,
                          commentDetail: reply.replyDetail,
                        });
                        setOpenReport(true);
                      }}
                      sx={{
                        color: dark ? "rgba(255, 255, 255, 0.35)" : "#94a3b8",
                        p: 0.5,
                        "&:hover": { color: "#ef4444" },
                      }}
                    >
                      <FlagIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
              <Typography
                sx={{
                  color: dark ? "rgba(255, 255, 255, 0.9)" : "#334155",
                  fontSize: "0.9rem",
                  lineHeight: 1.5,
                  wordBreak: "break-word",
                  pl: "40px",
                  mb: 0.6,
                }}
              >
                {reply.replyDetail}
              </Typography>
              <Box sx={{ pl: "40px", display: "flex", alignItems: "center", gap: 0.6 }}>
                <AccessTimeIcon sx={{ fontSize: 12, color: dark ? "rgba(255, 255, 255, 0.4)" : "#94a3b8" }} />
                <Typography
                  variant="caption"
                  sx={{
                    color: dark ? "rgba(255, 255, 255, 0.4)" : "#94a3b8",
                    fontSize: "0.75rem",
                  }}
                >
                  {formatDate(reply.dateCreated)}
                </Typography>
              </Box>
            </Paper>
          ))}
        </Stack>
      )}

      {/* MODAL DIALOG BÁO CÁO BÌNH LUẬN */}
      {openReport && reportTarget && (
        <Dialog
          open={openReport}
          onClose={() => setOpenReport(false)}
          PaperProps={{
            sx: { borderRadius: "24px", overflow: "hidden" },
          }}
        >
          <ReportForm
            reporterId={String(user?._id)}
            reportedId={String(reportTarget.reportedId)}
            artworkId={String(artworkID || "")}
            commentDetail={reportTarget.commentDetail}
            initialType="Comment"
            onClose={() => setOpenReport(false)}
          />
        </Dialog>
      )}
    </Paper>
  );
};

function CommentInput({ artworkID, setArtworkState, artworkState }) {
  const { postComment } = useCommentPostAPI();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { dark } = useContext(ThemeContext);

  const formik = useFormik({
    initialValues: { commentDetail: "" },
    validationSchema: Yup.object({
      commentDetail: Yup.string().required("Vui lòng nhập nội dung bình luận!"),
    }),
    onSubmit: async (values) => {
      if (!user) {
        navigate("/");
        return;
      }

      try {
        await postComment({
          artworkId: artworkID,
          commentDetail: values.commentDetail.trim(),
          commentThreadId: "",
        });

        formik.resetForm();
        setArtworkState(!artworkState);
      } catch (error) {
        console.error("Error posting comment:", error);
      }
    },
  });

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: "20px",
        backgroundColor: dark ? "rgba(255, 255, 255, 0.05)" : "#ffffff",
        border: "1px solid",
        borderColor: dark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.08)",
        boxShadow: dark ? "0 4px 20px rgba(0,0,0,0.25)" : "0 4px 20px rgba(0,0,0,0.04)",
      }}
    >
      <Typography
        variant="subtitle1"
        sx={{
          fontWeight: 700,
          mb: 1.5,
          color: dark ? "#ffffff" : "#0f172a",
        }}
      >
        Viết bình luận
      </Typography>

      <form onSubmit={formik.handleSubmit}>
        <TextField
          id="commentDetail"
          name="commentDetail"
          placeholder="Chia sẻ cảm nghĩ của bạn về tác phẩm..."
          multiline
          rows={3}
          fullWidth
          value={formik.values.commentDetail}
          onChange={formik.handleChange}
          error={formik.touched.commentDetail && Boolean(formik.errors.commentDetail)}
          helperText={formik.touched.commentDetail && formik.errors.commentDetail}
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: "14px",
              color: dark ? "#ffffff" : "#1e293b",
              backgroundColor: dark ? "rgba(255, 255, 255, 0.04)" : "#f8fafc",
              transition: "all 0.2s ease",
              "& fieldset": {
                borderColor: dark ? "rgba(255, 255, 255, 0.18)" : "rgba(0, 0, 0, 0.15)",
              },
              "&:hover fieldset": {
                borderColor: "#00b4db",
              },
              "&.Mui-focused fieldset": {
                borderColor: "#00b4db",
                borderWidth: "2px",
                boxShadow: "0 0 12px rgba(0, 180, 219, 0.25)",
              },
            },
          }}
        />

        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
          <Button
            type="submit"
            variant="contained"
            endIcon={<SendIcon />}
            sx={{
              px: 3,
              py: 1.1,
              borderRadius: "12px",
              textTransform: "none",
              fontWeight: 700,
              fontSize: "0.92rem",
              background: "linear-gradient(135deg, #00b4db 0%, #0083b0 100%)",
              boxShadow: "0 6px 18px rgba(0, 180, 219, 0.35)",
              transition: "all 0.2s ease",
              "&:hover": {
                background: "linear-gradient(135deg, #00c6ff 0%, #0072ff 100%)",
                transform: "translateY(-1px)",
                boxShadow: "0 8px 24px rgba(0, 180, 219, 0.5)",
              },
            }}
          >
            Gửi bình luận
          </Button>
        </Box>
      </form>
    </Paper>
  );
}

const CommentUserDisplay = ({ user, size = 40 }) => {
  const [fetchedUser, setFetchedUser] = useState(null);
  const { getUserByIdUrl } = UserGetAPI();
  const { dark } = useContext(ThemeContext);

  useEffect(() => {
    if (!user) return;

    // Nếu user đã là object đầy đủ thông tin
    if (typeof user === "object") {
      const hasName = user.firstName || user.lastName || user.name || user.email;
      if (hasName) {
        setFetchedUser(user);
        return;
      }
      // Nếu là object nhưng chỉ có _id / id
      const id = user._id || user.user_id || user.userId || user.id;
      if (id) {
        getUserByIdUrl(id)
          .then((res) => {
            const data = res?.data || res;
            if (data) setFetchedUser(data);
          })
          .catch(() => {});
      }
    } else if (typeof user === "string") {
      // Nếu user là ID string
      getUserByIdUrl(user)
        .then((res) => {
          const data = res?.data || res;
          if (data) setFetchedUser(data);
        })
        .catch(() => {});
    }
  }, [user]);

  const activeUser = fetchedUser || (typeof user === "object" ? user : null);

  // Lấy tên đầy đủ của người dùng
  const fullName = activeUser
    ? `${activeUser.firstName || ""} ${activeUser.lastName || ""}`.trim() ||
      activeUser.username ||
      activeUser.name ||
      (activeUser.email ? activeUser.email.split("@")[0] : "") ||
      "Người dùng"
    : "Người dùng";

  const avatar = activeUser?.profilePicture || "/images/anon.jpg";
  const accountId =
    activeUser?._id ||
    activeUser?.user_id ||
    activeUser?.userId ||
    (typeof user === "string" ? user : "");

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
      <Link
        to={accountId ? `/characters/profile/${accountId}` : "#"}
        style={{ textDecoration: "none" }}
      >
        <Avatar
          src={avatar}
          alt={fullName}
          sx={{
            width: size,
            height: size,
            boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
            border: "2px solid rgba(0, 180, 219, 0.4)",
            transition: "transform 0.2s ease, border-color 0.2s ease",
            "&:hover": {
              transform: "scale(1.08)",
              borderColor: "#00b4db",
            },
          }}
        />
      </Link>

      <Box>
        <Link
          to={accountId ? `/characters/profile/${accountId}` : "#"}
          style={{ textDecoration: "none" }}
        >
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: "0.95rem",
              color: dark ? "#ffffff" : "#0f172a",
              transition: "color 0.2s ease",
              "&:hover": {
                color: "#00b4db",
                textDecoration: "underline",
              },
            }}
          >
            {fullName}
          </Typography>
        </Link>
      </Box>
    </Box>
  );
};

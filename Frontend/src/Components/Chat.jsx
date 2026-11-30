import React, { useState, useEffect, useRef, useContext } from "react";
import "../css/Chat.css";
import SendIcon from "@mui/icons-material/Send";
import ChatIcon from "@mui/icons-material/Chat";
import CloseIcon from "@mui/icons-material/Close";
import Box from "@mui/material/Box";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import Typography from "@mui/material/Typography";
import Popover from "@mui/material/Popover";
import { ThemeContext } from "./Themes/ThemeProvider.tsx";
import {
  Avatar,
  Backdrop,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  Grid,
  IconButton,
  TextField,
} from "@mui/material";
import { useChatPost } from "../API/ChatAPT/POST.tsx";
import { saveNewMoneyTransfer } from "../API/PaymentAPI/POST.tsx";
import "../css/ArtConfirm.css";
import axios from "axios";

const getOTPURL = `${process.env.REACT_APP_API_URL}/Account/send-token`;

const eq = (a, b) => String(a || "").toLowerCase() === String(b || "").toLowerCase();

const Chat = ({ onClose, chat, chatProfile, message, user, setMessage, initialTargetUser }) => {
  const chatRef = useRef(null);
  const childDialogRef = useRef(null);
  const messagesEndRef = useRef(null);

  const [selectedUser, setSelectedUser] = useState(() => {
    if (initialTargetUser) return initialTargetUser;
    if (chatProfile && chatProfile.length > 0) return chatProfile[0];
    return null;
  });

  const [messages, setMessages] = useState(() => {
    if (!message || !selectedUser) return [];
    const targetId = selectedUser._id || selectedUser.user_id;
    return message.filter(
      (msg) =>
        (eq(msg.senderId, user?._id) || eq(msg.receiverId, user?._id)) &&
        (eq(msg.senderId, targetId) || eq(msg.receiverId, targetId))
    );
  });

  const [newMessage, setNewMessage] = useState("");
  const [anchorEl, setAnchorEl] = useState(null);
  const [previewChat, setPreviewChat] = useState(null);
  const { theme } = useContext(ThemeContext);
  const [previewInput, setPreviewInput] = useState(false);

  const [res, setRes] = useState(null);
  const [previewOtpInput, setPreviewOtpInput] = useState(false);
  const [otp, setOtp] = useState("");

  const [dialogSuccess, setDialogSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const { sendMessage } = useChatPost();

  // Cập nhật selectedUser dựa trên initialTargetUser hoặc chatProfile
  useEffect(() => {
    if (initialTargetUser) {
      setSelectedUser(initialTargetUser);
    } else if (!selectedUser && chatProfile && chatProfile.length > 0) {
      setSelectedUser(chatProfile[0]);
    }
  }, [initialTargetUser, chatProfile]);

  // Cập nhật messages khi message hoặc selectedUser thay đổi
  useEffect(() => {
    if (selectedUser && message) {
      const targetId = selectedUser._id || selectedUser.user_id;
      setMessages(
        message.filter(
          (msg) =>
            (eq(msg.senderId, user?._id) || eq(msg.receiverId, user?._id)) &&
            (eq(msg.senderId, targetId) || eq(msg.receiverId, targetId))
        )
      );
    } else {
      setMessages([]);
    }
  }, [message, selectedUser, user]);

  // Cuộn xuống cuối danh sách tin nhắn
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Đóng chat khi click bên ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        chatRef.current &&
        !chatRef.current.contains(event.target) &&
        !(
          childDialogRef.current &&
          childDialogRef.current.contains(event.target)
        )
      ) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  // Gửi tin nhắn
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;
    const receiverId = selectedUser._id || selectedUser.user_id;
    if (!receiverId) return;

    const newMsg = {
      senderId: user._id,
      receiverId: receiverId,
      message: newMessage.trim(),
      dateSent: new Date(),
    };
    setMessage((prev) => [...prev, newMsg]);
    sendMessage(newMsg);
    setNewMessage("");
  };

  // Định dạng thời gian
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return isNaN(date.getTime())
      ? ""
      : date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // Đóng popover
  const handlePopoverClose = () => {
    setAnchorEl(null);
    setPreviewChat(null);
  };
  const openPopover = Boolean(anchorEl);

  // Chuyển đổi người dùng được chọn
  const handleSwitchSelectedUser = (targetUser) => {
    setSelectedUser(targetUser);
    const targetId = targetUser?._id || targetUser?.user_id;
    setMessages(
      message
        ? message.filter(
            (msg) =>
              (eq(msg.senderId, user?._id) || eq(msg.receiverId, user?._id)) &&
              (eq(msg.senderId, targetId) || eq(msg.receiverId, targetId))
          )
        : []
    );
  };

  // Xử lý hiển thị input coin
  const handlePreviewInputSendCoint = () => {
    setPreviewInput((prev) => !prev);
  };

  const handleSendCoin = async (e) => {
    e.preventDefault();
    const _inputCoin = newMessage;
    if (isNaN(_inputCoin)) {
      alert("Vui lòng nhập số!");
      return;
    }
    const _coin = Number(_inputCoin);
    if (_coin > (user?.coins || 0)) {
      alert("Bạn không đủ số dư coin!");
      return;
    }

    try {
      setPreviewOtpInput(true);
      const headers = { "Content-Type": "application/json" };
      setLoading(true);
      const response = await axios.post(
        `${getOTPURL}`,
        { email: user.email },
        { headers }
      );
      setRes(response.data);
      setLoading(false);
      setPreviewInput(false);
    } catch (err) {
      setLoading(false);
      alert("Lỗi khi gửi mã OTP!");
    }
  };

  const handleSubmitOtp = async () => {
    if (res && res.token === otp) {
      try {
        const _objectMoneyTransfer = {
          senderID: user._id,
          receiverID: selectedUser._id || selectedUser.user_id,
          dateCreated: new Date().toISOString(),
          coins: Number(newMessage),
        };
        await saveNewMoneyTransfer(_objectMoneyTransfer);
        setDialogSuccess(true);
        setTimeout(() => {
          setDialogSuccess(false);
          setPreviewOtpInput(false);
          setOtp("");
          setNewMessage("");
        }, 2000);
      } catch (error) {
        console.error(error);
      }
    } else {
      alert("Mã OTP không chính xác!");
    }
  };

  return (
    <Box
      ref={chatRef}
      sx={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: { xs: "95%", sm: "85%", md: "75%", lg: "65%" },
        height: "80%",
        maxHeight: "750px",
        boxShadow: "0 25px 60px rgba(0, 0, 0, 0.35)",
        borderRadius: "24px",
        color: theme.color,
        backgroundColor: theme.backgroundColor || "#ffffff",
        display: "flex",
        overflow: "hidden",
        border: "1px solid rgba(0, 0, 0, 0.08)",
      }}
    >
      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 100 }}
        open={loading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>

      {/* Danh sách người dùng (Cột trái) */}
      <Box
        sx={{
          width: { xs: "120px", sm: "220px", md: "260px" },
          borderRight: "1px solid rgba(0, 0, 0, 0.08)",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "rgba(0, 0, 0, 0.02)",
        }}
      >
        <Box sx={{ p: 2, borderBottom: "1px solid rgba(0, 0, 0, 0.06)" }}>
          <Typography variant="subtitle1" fontWeight="800">
            Trò chuyện
          </Typography>
        </Box>

        <Box sx={{ flexGrow: 1, overflowY: "auto", p: 1 }}>
          {chatProfile && chatProfile.length > 0 ? (
            <List disablePadding>
              {chatProfile.map((u, index) => {
                const uId = u._id || u.user_id;
                const isSelected = selectedUser && eq(selectedUser._id || selectedUser.user_id, uId);
                const fullName =
                  `${u.firstName || u.first_name || ""} ${u.lastName || u.last_name || ""}`.trim() ||
                  u.userName ||
                  "Nghệ sĩ";
                const avatar = u.profilePicture || u.profile_picture || "/images/ava.jpg";

                return (
                  <ListItem
                    key={uId || index}
                    onClick={() => handleSwitchSelectedUser(u)}
                    sx={{
                      borderRadius: "14px",
                      mb: 0.8,
                      backgroundColor: isSelected ? "rgba(0, 180, 219, 0.15)" : "transparent",
                      border: isSelected ? "1px solid rgba(0, 180, 219, 0.3)" : "1px solid transparent",
                      transition: "all 0.2s ease",
                      cursor: "pointer",
                      "&:hover": {
                        backgroundColor: isSelected ? "rgba(0, 180, 219, 0.2)" : "rgba(0, 0, 0, 0.04)",
                      },
                      p: 1,
                    }}
                  >
                    <Avatar
                      src={avatar}
                      alt={fullName}
                      sx={{ width: 42, height: 42, flexShrink: 0 }}
                    />
                    <Box sx={{ ml: 1.5, overflow: "hidden", display: { xs: "none", sm: "block" } }}>
                      <Typography
                        variant="body2"
                        fontWeight={isSelected ? 700 : 600}
                        color={isSelected ? "#0083b0" : "inherit"}
                        noWrap
                      >
                        {fullName}
                      </Typography>
                    </Box>
                  </ListItem>
                );
              })}
            </List>
          ) : (
            <Box sx={{ p: 2, textAlign: "center" }}>
              <Typography variant="body2" color="text.secondary">
                Chưa có cuộc trò chuyện nào
              </Typography>
            </Box>
          )}
        </Box>
      </Box>

      {/* Giao diện chat (Cột phải) */}
      {selectedUser ? (
        <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column", height: "100%" }}>
          {/* Header người đang chat */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              p: 2,
              borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
              backgroundColor: "rgba(255, 255, 255, 0.5)",
              backdropFilter: "blur(10px)",
            }}
          >
            <Avatar
              src={selectedUser.profilePicture || selectedUser.profile_picture || "/images/ava.jpg"}
              alt={selectedUser.lastName}
              sx={{ width: 42, height: 42, mr: 1.5 }}
            />
            <Box>
              <Typography variant="subtitle1" fontWeight="700">
                {`${selectedUser.firstName || selectedUser.first_name || ""} ${selectedUser.lastName || selectedUser.last_name || ""}`.trim() ||
                  selectedUser.userName ||
                  "Nghệ sĩ"}
              </Typography>
            </Box>
            <Box sx={{ marginLeft: "auto" }}>
              <IconButton onClick={onClose} size="small" sx={{ color: "text.secondary" }}>
                <CloseIcon />
              </IconButton>
            </Box>
          </Box>

          {/* Vùng tin nhắn */}
          <Box
            sx={{
              flexGrow: 1,
              overflowY: "auto",
              p: 2.5,
              scrollBehavior: "smooth",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {messages.length === 0 ? (
              <Box sx={{ m: "auto", textAlign: "center", opacity: 0.6 }}>
                <ChatIcon sx={{ fontSize: 48, color: "text.disabled", mb: 1 }} />
                <Typography variant="body2" color="text.secondary">
                  Hãy gửi lời chào để bắt đầu cuộc trò chuyện!
                </Typography>
              </Box>
            ) : (
              messages.map((msg, index) => {
                const isMyMsg = eq(msg.senderId, user?._id);

                return (
                  <Box
                    key={index}
                    sx={{
                      mb: 1.5,
                      alignSelf: isMyMsg ? "flex-end" : "flex-start",
                      maxWidth: "75%",
                    }}
                  >
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: isMyMsg ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                        background: isMyMsg
                          ? "linear-gradient(135deg, #00b4db, #0083b0)"
                          : "rgba(0, 0, 0, 0.06)",
                        color: isMyMsg ? "#ffffff" : "inherit",
                        boxShadow: isMyMsg ? "0 4px 12px rgba(0, 180, 219, 0.25)" : "none",
                        wordBreak: "break-word",
                      }}
                    >
                      <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                        {msg.message}
                      </Typography>
                    </Box>
                    <Typography
                      variant="caption"
                      sx={{
                        display: "block",
                        textAlign: isMyMsg ? "right" : "left",
                        color: "text.secondary",
                        fontSize: "0.72rem",
                        mt: 0.3,
                        px: 0.5,
                      }}
                    >
                      {formatTimestamp(msg.dateSent)}
                    </Typography>
                  </Box>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </Box>

          {/* Khung nhập tin nhắn */}
          <Box
            component="form"
            sx={{
              display: "flex",
              alignItems: "center",
              p: 1.5,
              borderTop: "1px solid rgba(0, 0, 0, 0.08)",
              backgroundColor: "rgba(255, 255, 255, 0.6)",
            }}
            onSubmit={previewInput ? handleSendCoin : handleSendMessage}
          >
            <Chip
              avatar={
                <Avatar
                  alt="Coins"
                  src="/icons/coin.gif"
                  sx={{ bgcolor: "transparent" }}
                />
              }
              onClick={handlePreviewInputSendCoint}
              label={previewInput ? "Chat" : "Tặng Coin"}
              variant="outlined"
              sx={{
                mr: 1.5,
                borderRadius: "14px",
                fontWeight: 600,
                cursor: "pointer",
                borderColor: previewInput ? "#cd05f5" : "rgba(0, 0, 0, 0.15)",
                color: previewInput ? "#cd05f5" : "inherit",
              }}
            />

            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder={
                previewInput ? "Nhập số coin muốn gửi tặng..." : "Nhập tin nhắn..."
              }
              style={{
                flexGrow: 1,
                padding: "12px 16px",
                border: "1px solid rgba(0, 0, 0, 0.12)",
                borderRadius: "14px",
                outline: "none",
                fontSize: "0.95rem",
                backgroundColor: "rgba(255, 255, 255, 0.8)",
                transition: "border-color 0.2s ease",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = previewInput ? "#cd05f5" : "#00b4db";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "rgba(0, 0, 0, 0.12)";
              }}
            />

            <IconButton
              type="submit"
              disabled={!newMessage.trim()}
              sx={{
                ml: 1,
                width: 44,
                height: 44,
                background: newMessage.trim()
                  ? "linear-gradient(135deg, #00b4db, #0083b0)"
                  : "rgba(0, 0, 0, 0.08)",
                color: "#ffffff",
                transition: "all 0.2s ease",
                "&:hover": {
                  background: newMessage.trim()
                    ? "linear-gradient(135deg, #0083b0, #00b4db)"
                    : "rgba(0, 0, 0, 0.12)",
                },
              }}
            >
              <SendIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Box>
        </Box>
      ) : (
        <Box
          sx={{
            flexGrow: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            p: 4,
            textAlign: "center",
          }}
        >
          <Box>
            <ChatIcon sx={{ fontSize: 60, color: "text.disabled", mb: 2 }} />
            <Typography variant="h6" fontWeight="700" color="text.secondary" gutterBottom>
              Chưa chọn cuộc trò chuyện
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Hãy chọn một người từ danh sách bên trái hoặc bấm "Nhắn tin" trên trang cá nhân của nghệ sĩ để bắt đầu!
            </Typography>
          </Box>
        </Box>
      )}

      {/* Popover xem trước */}
      <Popover
        open={openPopover}
        anchorEl={anchorEl}
        onClose={handlePopoverClose}
        anchorOrigin={{ vertical: "center", horizontal: "right" }}
        transformOrigin={{ vertical: "center", horizontal: "left" }}
        disableRestoreFocus
      >
        <Typography sx={{ p: 2 }}>
          {previewChat ? previewChat.content : "Chưa có tin nhắn"}
        </Typography>
      </Popover>

      <Dialog
        ref={childDialogRef}
        open={previewOtpInput}
        aria-labelledby="success-dialog"
        className="dialog-custom"
      >
        <div
          className={
            dialogSuccess
              ? "success-dialog status-dialog"
              : "inputForm-dialog status-dialog"
          }
        >
          {dialogSuccess ? (
            <h2>Chuyển coin thành công!</h2>
          ) : (
            <>
              <h2>Mã OTP đã được gửi đến email của bạn!</h2>
              <Grid>
                <TextField
                  id="outlined-basic"
                  label="Nhập mã OTP"
                  variant="outlined"
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Nhập mã OTP"
                  InputLabelProps={{ style: { color: "white" } }}
                  InputProps={{ style: { color: "white" } }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      "& fieldset": { borderColor: "white" },
                      "&:hover fieldset": { borderColor: "white" },
                      "&.Mui-focused fieldset": { borderColor: "white" },
                      "& input::placeholder": { color: "white" },
                    },
                    "& .MuiInputLabel-root.Mui-focused": { color: "white" },
                  }}
                />
              </Grid>
              <Grid sx={{ mt: 2 }}>
                <Button
                  onClick={() => handleSubmitOtp()}
                  variant="outlined"
                  color="inherit"
                >
                  Xác nhận chuyển
                </Button>
              </Grid>
            </>
          )}
        </div>
      </Dialog>
    </Box>
  );
};

export default Chat;

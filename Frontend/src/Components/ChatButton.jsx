import React, { useEffect, useState } from "react";
import Chat from "./Chat";
import ChatIcon from "@mui/icons-material/Chat";
import "../css/ChatButton.css";
import { Badge } from "@mui/material";
import { useChatGet } from "../API/ChatAPT/GET.tsx";
import { useChatPut } from "../API/ChatAPT/PUT.tsx";
import { useChatPost } from "../API/ChatAPT/POST.tsx";
import { Snackbar, Alert } from "@mui/material";
import { useAuth } from "../secure/AuthContext.tsx";
import { useSocket } from "../secure/SocketContext.tsx";

const getOtherUser = (c, myUserId) => {
  if (!c) return null;
  const myId = String(myUserId || "").toLowerCase();

  const u1 = c.user1 || c.user1Id;
  const u2 = c.user2 || c.user2Id;

  const u1Id = typeof u1 === "object" && u1 !== null ? (u1._id || u1.user_id) : c.user1Id;
  const u2Id = typeof u2 === "object" && u2 !== null ? (u2._id || u2.user_id) : c.user2Id;

  if (String(u1Id || "").toLowerCase() === myId) {
    return typeof u2 === "object" && u2 !== null
      ? u2
      : { _id: u2Id, firstName: "Nghệ sĩ", lastName: "" };
  } else {
    return typeof u1 === "object" && u1 !== null
      ? u1
      : { _id: u1Id, firstName: "Nghệ sĩ", lastName: "" };
  }
};

const ChatButton = () => {
  const { user } = useAuth();
  const [snack, setSnack] = useState({
    open: false,
    message: "",
    severity: "info",
  });

  const handleClose = (event, reason) => {
    if (reason === "clickaway") return;
    setSnack((prev) => ({ ...prev, open: false }));
  };

  const [isOpen, setIsOpen] = useState(false);
  const [chatProfile, setChatProfile] = useState([]);
  const [chat, setChat] = useState([]);
  const [_read_chat, set_read_chat] = useState(0);
  const [messages, setMessages] = useState([]);
  const [initialTargetUser, setInitialTargetUser] = useState(null);
  const { socket } = useSocket();
  const { getChatSelf, getMessageSelf, getChatByMeAndOther } = useChatGet();
  const { markAsReadChat } = useChatPut();
  const { createChat } = useChatPost();

  const reloadChats = async () => {
    if (!user?._id) return;
    try {
      const chatRes = await getChatSelf();
      const chatData = chatRes?.data || [];
      const profiles = chatData.map((c) => getOtherUser(c, user._id)).filter(Boolean);
      const messageRes = await getMessageSelf();
      const messageData = messageRes?.data || [];

      set_read_chat(chatData.filter((c) => c.status === 0).length);
      setMessages(messageData);
      setChatProfile(profiles);
      setChat(chatData);
    } catch (err) {
      console.warn("Error loading chats:", err);
    }
  };

  useEffect(() => {
    reloadChats();
  }, [user]);

  // Listen to openChatWithUser event (e.g. from Profile page)
  useEffect(() => {
    const handleOpenChatWithUser = async (e) => {
      const targetUser = e.detail?.targetUser;
      if (!targetUser) return;

      try {
        await createChat({ user2Id: targetUser._id });
      } catch (err) {}

      try {
        const res = await getChatSelf();
        const chatData = res?.data || [];
        setChat(chatData);
        const profiles = chatData.map((c) => getOtherUser(c, user?._id)).filter(Boolean);
        const exists = profiles.some(
          (p) => String(p._id || p.user_id).toLowerCase() === String(targetUser._id || targetUser.user_id).toLowerCase()
        );
        if (!exists) {
          profiles.unshift(targetUser);
        }
        setChatProfile(profiles);
      } catch (err) {}

      setInitialTargetUser(targetUser);
      setIsOpen(true);
    };

    window.addEventListener("openChatWithUser", handleOpenChatWithUser);
    return () => window.removeEventListener("openChatWithUser", handleOpenChatWithUser);
  }, [user]);

  // WebSocket messages handling
  useEffect(() => {
    if (!socket) return;

    const handleMessage = async (e) => {
      try {
        const data = JSON.parse(e.data);
        switch (data.type) {
          case "NEW_CHAT":
          case "UPDATE_CHAT":
            reloadChats();
            break;
          case "MESSAGE":
            const _mes = data.message;
            if (_mes) {
              setMessages((prev) => [...prev, _mes]);
            }
            reloadChats();
            break;
          default:
            break;
        }
      } catch (err) {}
    };

    socket.addEventListener("message", handleMessage);
    return () => {
      socket.removeEventListener("message", handleMessage);
    };
  }, [socket, user]);

  const toggleChat = () => {
    if (!user) {
      setSnack({
        open: true,
        message: "Vui lòng đăng nhập để sử dụng tính năng nhắn tin!",
        severity: "warning",
      });
      return;
    }

    markAsReadChat();
    setChat((prevChats) => (prevChats || []).map((c) => ({ ...c, status: 1 })));
    set_read_chat(0);
    setIsOpen(!isOpen);
  };

  return (
    <>
      <div className="chat-button" onClick={toggleChat}>
        <Badge color="secondary" badgeContent={_read_chat}>
          <ChatIcon className="chat-icon" />
        </Badge>
      </div>

      {isOpen && user && (
        <div
          className="chat-modal-overlay"
          onClick={(e) => {
            if (e.target.classList.contains("chat-modal-overlay")) {
              setIsOpen(false);
            }
          }}
        >
          <div className="chat-modal">
            <Chat
              onClose={() => setIsOpen(false)}
              chat={chat}
              chatProfile={chatProfile}
              message={messages}
              user={user}
              setMessage={setMessages}
              initialTargetUser={initialTargetUser}
            />
          </div>
        </div>
      )}
      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={handleClose}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleClose}
          severity={snack.severity}
          sx={{ width: "100%" }}
        >
          {snack.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default ChatButton;

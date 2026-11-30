import React from "react";
import { useGoogleLogin } from "@react-oauth/google";
import Button from "@mui/material/Button";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../secure/AuthContext.tsx";
import { useApiService } from "../../service/api.tsx";

export default function LoginWithGoogle({ disableOutsideClick, handleClick }) {
  const { setAccessToken, setUser } = useAuth();
  const apiService = useApiService();
  const navigate = useNavigate();

  const googleAPI = "https://www.googleapis.com/oauth2/v3/userinfo";

  const onClick = useGoogleLogin({
    onSuccess: async (response) => {
      try {
        const token = response.access_token;

        // 1. Lấy thông tin tài khoản Google
        const ggAccount = await axios
          .get(googleAPI, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })
          .then((res) => res?.data);

        if (!ggAccount) {
          alert("Không thể lấy thông tin tài khoản từ Google.");
          return;
        }

        // 2. Gửi thông tin về Backend Node.js
        const baseUrl = process.env.REACT_APP_API_URL || "http://localhost:8080";
        const res = await apiService
          .post(`${baseUrl}/google`, { ggAccount })
          .then((res) => res?.data)
          .catch((err) => {
            console.error("Lỗi khi gọi API Google Auth Backend:", err);
            return null;
          });

        // 3. Kiểm tra an toàn bằng Optional Chaining (?.) tránh crash khi res = null
        if (res?.status === "success" && res?.data) {
          setAccessToken(res.data.accessToken);
          setUser(res.data.user);

          window.dispatchEvent(new Event("userLoggedIn"));

          if (res.data.user?.role?.name === "Admin") {
            navigate("/admin");
          } else {
            navigate("/characters");
          }
        } else {
          const errorMsg = res?.message || "Đăng nhập Google thất bại hoặc Server không phản hồi.";
          alert(errorMsg);
        }
      } catch (error) {
        console.error("Lỗi quá trình đăng nhập Google:", error);
        alert("Có lỗi xảy ra trong quá trình đăng nhập. Vui lòng thử lại!");
      }
    },
    onError: (error) => {
      console.log("Google Login Error:", error);
    },
  });

  return (
    <Button
      onClick={() => onClick()}
      variant="outlined"
      startIcon={
        <svg width="20" height="20" viewBox="0 0 48 48">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
          <path fill="none" d="M0 0h48v48H0z"/>
        </svg>
      }
      fullWidth
      sx={{
        py: 1.25,
        borderRadius: "14px",
        backgroundColor: "#ffffff",
        border: "1.5px solid #cbd5e1",
        color: "#1e293b",
        fontWeight: 700,
        textTransform: "none",
        fontSize: "0.95rem",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
        transition: "all 0.25s ease",
        "&:hover": {
          backgroundColor: "#f8fafc",
          borderColor: "#94a3b8",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
          transform: "translateY(-1px)",
        },
      }}
    >
      Đăng nhập bằng Google
    </Button>
  );
}

import "./App.css";
import { Route, Routes, Navigate } from "react-router-dom";
import FrontPage from "./Components/FrontPage.jsx";
import Users from "./Components/Users/Users.jsx";
import CreateAccount from "./Components/Forms/CreateAccount.tsx";
import Unauthorized from "./ProtectedRoutes/Unauthorized.jsx";
import ProtectedRoute from "./ProtectedRoutes/ProtectedRoute.tsx";
import RouterAdmin from "./Components/Admin/RouterAdmin.jsx";
import ForgotPassword from "./Components/Forms/ForgotPassword.tsx";

// 1. Import các form xử lý Artwork (Không đính kèm đuôi .tsx)
// Đường dẫn chuẩn dựa trên cây thư mục trong ảnh:
import UploadArtwork from "./Components/Users/UserForms/UploadArtwork.tsx";
import UpdateArtwork from "./Components/Users/UpdateArtwork.tsx";
function App() {
  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<FrontPage />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        
        <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
          <Route path="/admin/*" element={<RouterAdmin />} />
        </Route>

        <Route path="/createaccount" element={<CreateAccount />} />
        <Route path="/forgotpassword" element={<ForgotPassword />} />
        
        {/* 2. Route Đăng Artwork Mới (Chạy URL: localhost:3000/artworkform) */}
        <Route path="/artworkform" element={<UploadArtwork />} />

        {/* 3. Route Chỉnh Sửa Artwork (Chạy URL: localhost:3000/artworkform/update/:id) */}
        <Route path="/artworkform/update/:id" element={<UpdateArtwork />} />

        {/* 4. Hỗ trợ route /package và /packages tự động điều hướng sang /characters/package */}
        <Route path="/package" element={<Navigate to="/characters/package" replace />} />
        <Route path="/packages" element={<Navigate to="/characters/package" replace />} />

        <Route path="/characters/*" element={<Users />} />
      </Routes>
    </div>
  );
}

export default App;
import React, { useContext, useEffect, useState, useCallback } from "react";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Popper from "@mui/material/Popper";
import Fade from "@mui/material/Fade";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import LoginIcon from "@mui/icons-material/Login";
import { Link } from "react-router-dom";

import { ThemeContext } from "../Themes/ThemeProvider.tsx";
import CustomizedDrawer from "../StyledMUI/CustomizedDrawer.tsx";
import AppLogo from "../StyledMUI/AppLogo.jsx";
import ExpandingSearchBar from "../StyledMUI/CustomizedSearchBar.jsx";
import CustomizedDropdown from "../StyledMUI/CustomizedDropdown.tsx";
import LoginForm from "../Forms/LoginForm.jsx";
import { useHandleClick } from "../../CustomHooks/HandleClick.jsx";
import { User } from "../../Interfaces/UserInterface";
import { GetCurrentPackageByAccountID } from "../../API/PackageAPI/GET.tsx";
import "../../css/Package.css";
import PremiumTypography from "../StyledMUI/PremiumTypography.tsx";
import { CurrentPackage } from "../../Interfaces/Package.ts";
import ChipDepositeCoin from "../StyledMUI/ChipDepositeCoin.tsx";
import CustomizedNotificationDropDown from "../StyledMUI/CustomizedNotificationDropDown.tsx";
import { useAuth } from "../../secure/AuthContext.tsx";

interface MenuProps {
  onCurrentPackageChange?: (pack: CurrentPackage | null) => void;
}

export default function Menu({ onCurrentPackageChange }: MenuProps) {
  const { theme } = useContext(ThemeContext);
  const savedAuth = useAuth();

  const user: User | null = savedAuth.user ? savedAuth.user : null;

  const [isOpen, handleClick] = useHandleClick();
  const [pack, setPack] = useState<CurrentPackage | null>(null);

  const handlePackageChange = useCallback(
    (currentPackage: CurrentPackage | null) => {
      setPack(currentPackage);
      if (onCurrentPackageChange) onCurrentPackageChange(currentPackage);
    },
    [onCurrentPackageChange]
  );

  useEffect(() => {
    let isMounted = true;
    const getPackage = async () => {
      if (user?._id) {
        const servicePackage = await GetCurrentPackageByAccountID(
          user._id || (user as any).user_id
        );
        if (isMounted) {
          handlePackageChange(servicePackage ?? null);
        }
      }
    };
    getPackage();
    return () => {
      isMounted = false;
    };
  }, [user?._id, handlePackageChange]);

  return (
    <Box sx={{ width: "100%" }}>
      {/* Popper Đăng Nhập */}
      <Popper open={isOpen} transition style={{ zIndex: 1300 }}>
        {({ TransitionProps }) => (
          <Fade {...TransitionProps}>
            <Box>
              <LoginForm handleClick={handleClick} backdrop="backdrop" />
            </Box>
          </Fade>
        )}
      </Popper>

      {/* Header Fixed Cố Định Đầu Trang */}
      <Box
        sx={{
          width: "100%",
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1100,
        }}
      >
        <AppBar
          elevation={0}
          position="static"
          sx={{
            transition: theme.transition || "all 0.3s ease",
            color: theme.color,
            backgroundColor: theme.backgroundColor || "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(12px)",
            borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
            width: "100%",
          }}
        >
          <Toolbar
            disableGutters
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              minHeight: "64px",
              px: { xs: 2, md: 3 },
            }}
          >
            {/* Khối bên trái: Drawer, Logo & Thanh Tìm Kiếm */}
            <Stack direction="row" alignItems="center" spacing={2}>
              <CustomizedDrawer />
              <AppLogo />
              <ExpandingSearchBar />
            </Stack>

            {/* Khối bên phải: Nút hành động, Coins & Profile */}
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Link to="/characters/package" style={{ textDecoration: "none" }}>
                <Button sx={{ p: 0, minWidth: "auto", borderRadius: "20px" }}>
                  <PremiumTypography pack={pack} />
                </Button>
              </Link>

              {user === null && (
                <Link to="/" style={{ textDecoration: "none" }}>
                  <Button
                    startIcon={<LoginIcon />}
                    sx={{
                      color: "inherit",
                      fontWeight: 600,
                      textTransform: "none",
                      borderRadius: "20px",
                    }}
                  >
                    Login
                  </Button>
                </Link>
              )}

              <Button
                onClick={user === null ? handleClick : undefined}
                component={user !== null ? Link : "button"}
                to={user !== null ? "/artworkform" : undefined}
                variant="contained"
                startIcon={<CloudUploadIcon />}
                sx={{
                  borderRadius: "20px",
                  px: 2,
                  py: 0.8,
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "0.875rem",
                  boxShadow: "none",
                  background: "linear-gradient(45deg, #00b4db, #0083b0)",
                  color: "#ffffff",
                  "&:hover": {
                    background: "linear-gradient(45deg, #0083b0, #00b4db)",
                    boxShadow: "0 4px 12px rgba(0, 180, 219, 0.3)",
                  },
                }}
              >
                Publish Work
              </Button>

              <CustomizedNotificationDropDown
                user={user}
                handleClickAsGuest={handleClick}
              />

              <Link to="/depositecoin" style={{ textDecoration: "none" }}>
                <Button sx={{ p: 0, minWidth: "auto", borderRadius: "20px" }}>
                  <ChipDepositeCoin user={user} />
                </Button>
              </Link>

              <CustomizedDropdown
                handleClickAsGuest={handleClick}
                user={user}
                pack={pack}
              />
            </Stack>
          </Toolbar>
        </AppBar>
      </Box>

      {/* Khoảng trống đệm 64px để nội dung bên dưới không bị Header đè lên */}
      <Box sx={{ height: "64px" }} />
    </Box>
  );
}
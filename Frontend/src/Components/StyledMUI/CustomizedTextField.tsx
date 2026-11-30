import React, { useContext } from "react";
import TextField, { TextFieldProps } from "@mui/material/TextField";
import { ThemeContext } from "../Themes/ThemeProvider.tsx";

const CustomizedTextField: React.FC<TextFieldProps> = ({ sx, ...props }) => {
  const { dark } = useContext(ThemeContext);

  const modernStyle = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "14px",
      color: dark ? "#ffffff" : "#1e293b",
      backgroundColor: dark ? "rgba(255, 255, 255, 0.05)" : "rgba(255, 255, 255, 0.8)",
      transition: "all 0.25s ease",
      "& fieldset": {
        borderColor: dark ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.15)",
      },
      "&:hover fieldset": {
        borderColor: "#00b4db",
      },
      "&.Mui-focused fieldset": {
        borderColor: "#00b4db",
        borderWidth: "2px",
        boxShadow: "0 0 14px rgba(0, 180, 219, 0.35)",
      },
    },
    "& .MuiInputLabel-root": {
      color: dark ? "rgba(255, 255, 255, 0.75)" : "rgba(30, 41, 59, 0.75)",
    },
    "& .MuiInputLabel-root.Mui-focused": {
      color: "#00b4db",
      fontWeight: 600,
    },
    "& .MuiInputBase-input": {
      color: dark ? "#ffffff" : "#1e293b",
    },
    ...sx,
  };

  return <TextField sx={modernStyle} {...props} />;
};

export default CustomizedTextField;

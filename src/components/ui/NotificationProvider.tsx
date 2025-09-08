"use client";
import React, { createContext, useContext, useState, ReactNode } from "react";
import { Alert, AlertColor, Slide, SlideProps, Snackbar, useTheme, useMediaQuery } from "@mui/material";

type NotifyContextType = {
  notify: (message: string, severity?: AlertColor) => void;
};

const NotifyContext = createContext<NotifyContextType | undefined>(undefined);

function SlideDownTransition(props: SlideProps) {
  return <Slide {...props} direction="down" />;
}

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [severity, setSeverity] = useState<AlertColor>("info");

  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const isMediumScreen = useMediaQuery(theme.breakpoints.between('sm', 'md'));

  const notify = (msg: string, type: AlertColor = "success") => {
    setMessage(msg);
    setSeverity(type);
    setOpen(true);
  };

  const handleClose = (
    event?: React.SyntheticEvent | Event,
    reason?: string
  ) => {
    if (reason === "clickaway") return;
    setOpen(false);
  };

  // Get responsive anchor position - center on all screens
  const getAnchorPosition = () => {
    return { vertical: "top" as const, horizontal: "center" as const };
  };

  // Get responsive styles
  const getAlertStyles = () => {
    if (isSmallScreen) {
      return {
        width: "95%",
        fontSize: "0.875rem",
        py: 1,
        borderRadius: "4px",
        textAlign: "center" as const,
        alignItems: "center",
        justifyContent: "center",
      };
    }
    if (isMediumScreen) {
      return {
        width: "80%",
        fontSize: "0.9rem",
        py: 1.5,
        borderRadius: "4px",
        textAlign: "center" as const,
        alignItems: "center",
        justifyContent: "center",
      };
    }
    return {
      width: "100%",
      fontSize: "1rem",
      py: 1.5,
      borderRadius: "4px",
      textAlign: "center" as const,
      alignItems: "center",
      justifyContent: "center",
    };
  };

  // Get responsive Snackbar styles
  const getSnackbarStyles = () => {
    return {
      top: 16,
      left: "50%",
      transform: "translateX(-50%)",
      width: "auto",
    };
  };

  return (
    <NotifyContext.Provider value={{ notify }}>
      {children}
      <Snackbar
        open={open}
        autoHideDuration={3000}
        onClose={handleClose}
        anchorOrigin={getAnchorPosition()}
        TransitionComponent={SlideDownTransition}
        sx={getSnackbarStyles()}
      >
        <Alert
          variant="filled"
          onClose={handleClose}
          severity={severity}
          sx={getAlertStyles()}
          icon={false} // Remove icon to allow more space for centered text
        >
          {message}
        </Alert>
      </Snackbar>
    </NotifyContext.Provider>
  );
};

export const useNotify = (): NotifyContextType => {
  const context = useContext(NotifyContext);
  if (!context) {
    throw new Error("useNotify must be used within a NotificationProvider");
  }
  return context;
};
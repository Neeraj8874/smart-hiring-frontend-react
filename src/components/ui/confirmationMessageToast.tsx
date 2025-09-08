"use client";
import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogActions,
  Button,
  Typography,
  CircularProgress,
  DialogContent,
  Box,
  Slide,
  AppBar,
  Toolbar,
  IconButton,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { TransitionProps } from "@mui/material/transitions";
import CloseIcon from "@mui/icons-material/Close";

interface Props {
  onClose: () => void;
  open: boolean;
  cancelButtonLabel: string;
  submitButtonLabel: string;
  onSubmit: () => void;
  confirmationMessage?: string;
  heading?: string;
  isLoading?: boolean;
  loaderColor?: string;
}

const WARNING_COLOR = "#cc3300";

// Create a transition component for the slide animation
const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="down" ref={ref} {...props} />;
});

const ConfirmationMessageToast: React.FC<Props> = ({
  open,
  onClose,
  onSubmit,
  cancelButtonLabel = "Cancel",
  submitButtonLabel = "Delete",
  confirmationMessage,
  heading = "Confirm",
  isLoading = false,
  loaderColor,
}) => {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const isMediumScreen = useMediaQuery(theme.breakpoints.between('sm', 'md'));

  const handleCancel = () => {
    console.log("Cancel button clicked");
    onClose();
  };

  const handleSubmit = () => {
    console.log("Submit button clicked");
    onSubmit();
  };

  // Calculate responsive width
  const getDialogWidth = () => {
    if (isSmallScreen) return '95%';
    if (isMediumScreen) return '80%';
    return '70%';
  };

  // Calculate responsive padding
  const getPadding = () => {
    if (isSmallScreen) return '12px';
    return '16px';
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      aria-labelledby="dialog-title"
      aria-describedby="dialog-description"
      fullWidth
      maxWidth="sm"
      // sx={{ zIndex: 1600 }}
      PaperProps={{
        sx: {
          borderRadius: "8px",
          padding: getPadding(),
          position: "absolute",
          top: isSmallScreen ? "10px" : "20px",
          margin: "0 auto",
          width: getDialogWidth(),
          maxWidth: "600px",
        },
      }}
    >
      {/* Add a close button in the top right */}
      <AppBar sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: 'transparent',
        boxShadow: 'none',
        height: isSmallScreen ? '40px' : '56px',
      }}>
        <Toolbar sx={{ minHeight: isSmallScreen ? '40px' : '56px' }}>
          <Box sx={{ flexGrow: 1 }} />
          <IconButton
            edge="end"
            color="inherit"
            onClick={onClose}
            aria-label="close"
            sx={{
              color: 'text.primary',
              padding: isSmallScreen ? '4px' : '8px',
            }}
          >
            <CloseIcon fontSize={isSmallScreen ? "small" : "medium"} />
          </IconButton>
        </Toolbar>
      </AppBar>

      {heading && (
        <DialogTitle
          id="dialog-title"
          sx={{
            padding: isSmallScreen ? "32px 0 12px 0" : "40px 0 16px 0",
            fontSize: isSmallScreen ? "1.1rem" : "1.25rem",
          }}
        >
          {heading}
        </DialogTitle>
      )}
      <DialogContent sx={{
        padding: "0 0 20px 0",
        '& .MuiTypography-root': {
          fontSize: isSmallScreen ? "0.9rem" : "1rem",
        }
      }}>
        <Typography id="dialog-description">
          {confirmationMessage || "Do you really want to delete this record?"}
        </Typography>
      </DialogContent>
      <DialogActions sx={{
        padding: 0,
        flexDirection: isSmallScreen ? 'column' : 'row',
        gap: isSmallScreen ? '8px' : '10px',
      }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            width: "100%",
            gap: isSmallScreen ? '8px' : '10px',
            flexDirection: isSmallScreen ? 'column-reverse' : 'row',
          }}
        >
          <Button
            onClick={handleCancel}
            variant="outlined"
            disabled={isLoading}
            sx={{
              minWidth: isSmallScreen ? "100%" : "100px",
              height: isSmallScreen ? "40px" : "36px",
            }}
          >
            {cancelButtonLabel}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isLoading}
            variant="contained"
            sx={{
              backgroundColor: WARNING_COLOR,
              "&:hover": {
                backgroundColor: WARNING_COLOR,
              },
              minWidth: isSmallScreen ? "100%" : "100px",
              height: isSmallScreen ? "40px" : "36px",
            }}
            startIcon={
              isLoading && (
                <CircularProgress
                  size={isSmallScreen ? 16 : 20}
                  sx={{
                    color: loaderColor || "#ffffff",
                  }}
                />
              )
            }
          >
            {submitButtonLabel}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmationMessageToast;
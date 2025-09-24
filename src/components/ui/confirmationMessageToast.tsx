"use client";
import React from "react";
import {
  Dialog,
  Button,
  Typography,
  CircularProgress,
  Box,
  Slide,
  IconButton,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { TransitionProps } from "@mui/material/transitions";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckIcon from "@mui/icons-material/Check";
import CancelIcon from "@mui/icons-material/Cancel";
import { styled } from "@mui/material/styles";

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
  /**
   * Optional custom z-index for the modal
   * Use this when nesting modals or when the modal needs to appear above other elements
   */
  customZIndex?: number;
  /**
   * Optional container element to render the modal into
   * Defaults to document.body
   */
  container?: Element;
}

const TOAST_COLOR = "#4ade80"; // Red-500 for delete actions

// Create a styled Dialog component with higher z-index
const StyledDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiBackdrop-root': {
    zIndex: theme.zIndex.modal + 1,
  },
  '& .MuiDialog-paper': {
    zIndex: theme.zIndex.modal + 2,
  },
}));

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
  customZIndex,
  container,
}) => {
  // Create a ref for the submit button to manage focus
  const submitButtonRef = React.useRef<HTMLButtonElement>(null);
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));

  const handleCancel = () => {
    onClose();
  };

  const handleSubmit = () => {
    onSubmit();
  };

  // Calculate z-index values
  const baseZIndex = customZIndex || theme.zIndex.modal;
  const backdropZIndex = baseZIndex + 1;
  const paperZIndex = baseZIndex + 2;

  // Use React.useEffect to prevent body scrolling when modal is open
  React.useEffect(() => {
    if (open && typeof document !== 'undefined') {
      // Save the current overflow style
      const originalOverflow = document.body.style.overflow;
      // Prevent scrolling on the body
      document.body.style.overflow = 'hidden';

      // Set focus to the submit button when the dialog opens
      const timeoutId = setTimeout(() => {
        if (submitButtonRef.current) {
          submitButtonRef.current.focus();
        }
      }, 100);

      // Restore original overflow when component unmounts or dialog closes
      return () => {
        document.body.style.overflow = originalOverflow;
        clearTimeout(timeoutId);
      };
    }
  }, [open]);

  // Handle keyboard events for accessibility
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      onClose();
    }
  };

  return (
    <StyledDialog
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      aria-labelledby="dialog-title"
      aria-describedby="dialog-description"
      fullWidth
      maxWidth={false}
      disableEnforceFocus
      disableScrollLock
      keepMounted
      closeAfterTransition
      disablePortal={false}
      container={container || (typeof document !== 'undefined' ? document.body : undefined)}
      onKeyDown={handleKeyDown}
      PaperProps={{
        sx: {
          borderRadius: 0,
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          margin: 0,
          width: "100%",
          maxWidth: "100%",
          backgroundColor: TOAST_COLOR,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          pointerEvents: "auto",
          zIndex: paperZIndex,
          overflow: "hidden",
        },
      }}
      BackdropProps={{
        sx: {
          zIndex: backdropZIndex,
          backgroundColor: 'transparent',
          pointerEvents: "none",
        },
      }}
    >
      {/* Main content container */}
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        padding: isSmallScreen ? '16px' : '16px',
        position: 'relative',
      }}>

        {/* Center - Confirmation message + Action buttons */}
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
            textAlign: 'center',
          }}
        >
          <Box>
            {confirmationMessage && (
              <Typography
                id="dialog-description"
                sx={{
                  color: 'rgba(255, 255, 255, 0.9)',
                  fontSize: isSmallScreen ? '0.875rem' : '0.95rem',
                  fontWeight: 400,
                  lineHeight: 1.4,
                }}
              >
                {confirmationMessage}
              </Typography>
            )}
          </Box>
          {/* Buttons cancel and confirm */}
          <Box sx={{ display: 'flex', gap: '12px' }}>
            <Button
              onClick={handleCancel}
              disabled={isLoading}
              variant="contained"
              sx={{
                width: isSmallScreen ? "40px" : "40px",
                height: isSmallScreen ? "40px" : "40px",
                borderRadius: "50%",
                minWidth: "auto",
                backgroundColor: "#ffffff",
                "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.9)" },
                "&:disabled": { backgroundColor: "#ffffff", opacity: 0.7 },
                color: TOAST_COLOR, // red icon
              }}
            >
              <CancelIcon sx={{ fontSize: isSmallScreen ? 20 : 24 }} />
            </Button>

            <Button
              onClick={handleSubmit}
              disabled={isLoading}
              variant="contained"
              ref={submitButtonRef}
              sx={{
                width: isSmallScreen ? "40px" : "40px",
                height: isSmallScreen ? "40px" : "40px",
                borderRadius: "50%",
                minWidth: 'auto',
                backgroundColor: '#ffffff',
                "&:hover": { backgroundColor: 'rgba(255, 255, 255, 0.9)' },
                "&:disabled": { backgroundColor: '#ffffff', opacity: 0.7 },
                color: TOAST_COLOR,
              }}
            >
              {isLoading ? (
                <CircularProgress size={isSmallScreen ? 18 : 20} sx={{ color: TOAST_COLOR }} />
              ) : (
                <CheckIcon sx={{ fontSize: isSmallScreen ? 20 : 24 }} />
              )}
            </Button>
          </Box>
        </Box>

      </Box>
    </StyledDialog>
  );
};

export default ConfirmationMessageToast;
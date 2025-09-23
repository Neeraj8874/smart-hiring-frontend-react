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

const TEAL_COLOR = "#22c55e"; // Teal-500
const TEAL_HOVER_COLOR = "#0f766e"; // Teal-700
const DELETE_COLOR = "#ef4444"; // Red-500 for delete actions
const DELETE_HOVER_COLOR = "#dc2626"; // Red-600 for delete hover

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
  const isMediumScreen = useMediaQuery(theme.breakpoints.between('sm', 'md'));

  const handleCancel = () => {
    onClose();
  };

  const handleSubmit = () => {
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

  // Determine if this is a delete action
  const isDeleteAction = submitButtonLabel.toLowerCase().includes('delete');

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
      // Small timeout to ensure the dialog is fully rendered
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
      maxWidth="sm"
      disableEnforceFocus
      disableScrollLock
      keepMounted
      closeAfterTransition
      disablePortal={false}
      container={container || (typeof document !== 'undefined' ? document.body : undefined)}
      onKeyDown={handleKeyDown}
      PaperProps={{
        sx: {
          borderRadius: "12px",
          padding: getPadding(),
          position: "absolute",
          top:
            // 0,
            isSmallScreen ? "5px" : "5px",
          margin: "0 auto",
          width: getDialogWidth(),
          maxWidth: "420px",
          backgroundColor: "#ffffff",
          // border: `2px solid ${TEAL_COLOR}`,
          boxShadow: `0 8px 32px rgba(20, 184, 166, 0.15)`,
          pointerEvents: "auto",
          zIndex: paperZIndex,
        },
      }}
      BackdropProps={{
        sx: {
          zIndex: backdropZIndex,
          // Ensure backdrop is clickable
          pointerEvents: "auto",
        },
      }}
    >
      <AppBar sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: TEAL_COLOR,
        boxShadow: 'none',
        height: isSmallScreen ? '30px' : '50px',
        borderRadius: '0 0 0 0',
      }}>
        <Toolbar sx={{ minHeight: isSmallScreen ? '40px' : '56px' }}>
          <Box sx={{ flexGrow: 1 }} />
          <IconButton
            edge="end"
            color="inherit"
            onClick={onClose}
            aria-label="close"
            sx={{
              color: 'white',
              padding: isSmallScreen ? '4px' : '8px',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
              }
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
            color: TEAL_HOVER_COLOR,
            fontWeight: 600,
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
        <Typography id="dialog-description" sx={{ color: '#374151' }}>
          {confirmationMessage || "Do you really want to proceed with this action?"}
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
              borderColor: TEAL_COLOR,
              color: TEAL_COLOR,
              '&:hover': {
                borderColor: TEAL_HOVER_COLOR,
                color: TEAL_HOVER_COLOR,
                backgroundColor: 'rgba(20, 184, 166, 0.04)',
              }
            }}
          >
            {cancelButtonLabel}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isLoading}
            variant="contained"
            ref={submitButtonRef}
            sx={{
              backgroundColor: isDeleteAction ? DELETE_COLOR : TEAL_COLOR,
              "&:hover": {
                backgroundColor: isDeleteAction ? DELETE_HOVER_COLOR : TEAL_HOVER_COLOR,
              },
              "&:disabled": {
                backgroundColor: isDeleteAction ? DELETE_COLOR : TEAL_COLOR,
                opacity: 0.6,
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
    </StyledDialog>
  );
};

export default ConfirmationMessageToast;
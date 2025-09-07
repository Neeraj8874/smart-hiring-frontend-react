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
} from "@mui/material";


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
const ConfirmationModal: React.FC<Props> = ({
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
  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="dialog-title"
      aria-describedby="dialog-description"
      fullWidth
      maxWidth="sm"
    >
      {heading && <DialogTitle>{heading}</DialogTitle>}
      <form onSubmit={onSubmit}>
        <DialogContent>
          <Typography>
            {confirmationMessage || "Do you really want to delete this record?"}
          </Typography>
        </DialogContent>

        <DialogActions>
          <div className="w-full flex justify-end">
            <Button
              onClick={onClose}
              variant="outlined"
              sx={{ marginRight: "10px" }}
            >
              {cancelButtonLabel}
            </Button>
            <Button
              onClick={onSubmit}
              disabled={isLoading}
              variant="contained"
              sx={{
                backgroundColor: WARNING_COLOR,
                "&:hover": {
                  backgroundColor: WARNING_COLOR,
                },
              }}
              startIcon={
                isLoading && (
                  <CircularProgress
                    size={20}
                    sx={{
                      color: loaderColor || "#4285F4",
                    }}
                  />
                )
              }
            >
              {submitButtonLabel}
            </Button>
          </div>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ConfirmationModal;

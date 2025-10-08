"use client";
import React, { useState, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  FileText,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { api } from "@/lib/api";
import { useNotify } from "@/components/ui/NotificationProvider";

interface OfferLetterUploaderProps {
  candidateId: string;
  jobId: string;
  candidateName?: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (data: unknown) => void;
  onUploadingChange?: (isUploading: boolean) => void;
}

interface UploadFile {
  file: File;
  id: string;
  status: "pending" | "uploading" | "success" | "error";
  progress: number;
  error?: string;
  result?: unknown;
}

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

export default function OfferLetterUploader({
  candidateId,
  jobId,
  candidateName,
  isOpen: parentIsOpen,
  onClose,
  onSuccess,
  onUploadingChange,
}: OfferLetterUploaderProps) {
  const [uploadFile, setUploadFile] = useState<UploadFile | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{
    success: boolean;
    message?: string;
    data?: unknown;
  } | null>(null);
  const [internalIsOpen, setInternalIsOpen] = useState(parentIsOpen);
  const [pendingClose, setPendingClose] = useState(false);
  const { notify } = useNotify();

  // Communicate upload state to parent
  useEffect(() => {
    if (onUploadingChange) {
      onUploadingChange(isUploading);
    }
  }, [isUploading, onUploadingChange]);

  // Sync with parent's open state, but don't close if we're uploading
  useEffect(() => {
    if (parentIsOpen) {
      setInternalIsOpen(true);
      setPendingClose(false);
    } else if (!isUploading) {
      setInternalIsOpen(false);
    } else {
      // Parent wants to close but we're uploading, set pending close
      setPendingClose(true);
    }
  }, [parentIsOpen, isUploading]);

  // Handle pending close after upload completes
  useEffect(() => {
    if (!isUploading && pendingClose) {
      setInternalIsOpen(false);
      setPendingClose(false);
      onClose();
    }
  }, [isUploading, pendingClose, onClose]);

  // Handle close with cleanup
  const handleClose = useCallback(() => {
    if (isUploading) {
      setPendingClose(true);
      return;
    }

    // Reset all states when closing
    setUploadFile(null);
    setIsUploading(false);
    setUploadResult(null);
    setInternalIsOpen(false);
    onClose();
  }, [onClose, isUploading]);

  // Handle sheet open change
  const handleSheetOpenChange = useCallback((open: boolean) => {
    if (!open && !isUploading) {
      handleClose();
    } else if (!open && isUploading) {
      setPendingClose(true);
    }
  }, [handleClose, isUploading]);

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    // Check for rejected files (wrong type or size)
    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0];
      if (rejection.errors?.some((e: any) => e.code === 'file-invalid-type')) {
        notify("Only PDF files are supported. Please upload a PDF file.", "error");
      } else if (rejection.errors?.some((e: any) => e.code === 'file-too-large')) {
        notify("File size exceeds 25MB. Please upload a smaller file.", "error");
      } else {
        notify("Invalid file. Please upload a PDF file.", "error");
      }
      return;
    }

    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];

    // Additional validation to ensure it's a PDF
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      notify("Only PDF files are supported. Please upload a PDF file.", "error");
      return;
    }

    setUploadFile({
      file,
      id: Math.random().toString(36).substr(2, 9),
      status: "pending",
      progress: 0,
    });
    setUploadResult(null);
  }, [notify]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
    },
    maxSize: MAX_FILE_SIZE,
    multiple: false, // Only one offer letter per candidate
  });

  const removeFile = () => {
    // Prevent removing file while uploading
    if (isUploading) return;

    setUploadFile(null);
    setUploadResult(null);
  };

  const uploadOfferLetter = async () => {
    if (!uploadFile) return;
    setIsUploading(true);
    setUploadResult(null);

    try {
      // Prepare FormData
      const formData = new FormData();
      formData.append("signedOfferLetter", uploadFile.file);

      // Update UI to uploading state
      setUploadFile(prev =>
        prev ? { ...prev, status: "uploading", progress: 0 } : null
      );

      // API call
      const response = await api.post(
        `/api/candidates/upload/offerLetter/${candidateId}/${jobId}`,
        formData
      );

      const responseData = response as any;
      if (responseData.success) {
        // Success UI update
        notify(responseData.message, "success")
        setUploadResult({ success: true, data: responseData.data });
        setUploadFile(prev =>
          prev
            ? {
              ...prev,
              status: "success",
              progress: 100,
              result: responseData.data,
            }
            : null
        );

        // Callback for parent
        onSuccess?.(responseData.data);
      } else {
        throw new Error(responseData.message || "Upload failed");
      }
    } catch (error: any) {
      // Error UI update
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      notify(error.message, "error");
      setUploadFile(prev =>
        prev
          ? { ...prev, status: "error", progress: 0, error: errorMessage }
          : null
      );
    } finally {
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getStatusIcon = (status: UploadFile["status"]) => {
    switch (status) {
      case "pending":
        return <FileText className="h-4 w-4 text-gray-400" />;
      case "uploading":
        return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />;
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "error":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
  };

  return (
    <Sheet open={internalIsOpen} onOpenChange={handleSheetOpenChange}>
      <SheetContent className="w-full sm:w-[65vw] md:w-[55vw] lg:w-[50vw] xl:w-[40vw] !max-w-[700px] !sm:max-w-[65vw] !md:max-w-[55vw] !lg:max-w-[50vw] !xl:max-w-[40vw] overflow-y-auto">
        <SheetHeader className="px-6 pt-6 flex flex-row items-center justify-between">
          <div>
            <SheetTitle className="flex items-center gap-2 text-lg">
              Upload Offer Letter
              {isUploading && (
                <Lock className="h-4 w-4 text-amber-500" />
              )}
            </SheetTitle>
            {candidateName && (
              <p className="text-sm text-muted-foreground">
                Candidate: {candidateName}
              </p>
            )}
          </div>
        </SheetHeader>

        <div className="flex flex-col h-[calc(100%-120px)] overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            {/* Upload Area */}
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${isDragActive
                ? "border-primary bg-primary/5"
                : !uploadFile
                  ? "border-gray-300 hover:border-primary/50"
                  : "border-gray-200 bg-gray-50"
                } ${isUploading ? 'pointer-events-none opacity-60' : ''}`}
            >
              <input {...getInputProps()} />
              <Upload className="h-10 w-10 text-gray-400 mx-auto mb-3" />
              <p className="font-medium mb-2">
                {isDragActive
                  ? "Drop PDF file here"
                  : !uploadFile
                    ? "Drag & drop PDF offer letter here"
                    : "Replace PDF file"}
              </p>
              <p className="text-sm text-muted-foreground mb-3">
                {!uploadFile ? "or click to select PDF file" : "or click to replace PDF file"}
              </p>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>Supported format: PDF only</p>
                <p>Maximum file size: 25MB</p>
              </div>
            </div>

            {/* File List */}
            {uploadFile && (
              <div className="space-y-3">
                <h3 className="font-medium text-sm uppercase tracking-wide text-gray-600">
                  Selected File
                </h3>
                <div
                  className={`flex items-start justify-between p-4 border rounded-lg ${uploadFile.status === "success"
                    ? "border-green-200 bg-green-50"
                    : uploadFile.status === "error"
                      ? "border-red-200 bg-red-50"
                      : uploadFile.status === "uploading"
                        ? "border-blue-200 bg-blue-50"
                        : "border-gray-200"
                    }`}
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    {getStatusIcon(uploadFile.status)}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {uploadFile.file.name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatFileSize(uploadFile.file.size)}
                      </p>
                      {uploadFile.status === "success" && (
                        <p className="text-xs text-green-600 font-medium mt-2">
                          ✓ Uploaded successfully
                        </p>
                      )}
                      {uploadFile.status === "error" && uploadFile.error && (
                        <p className="text-xs text-red-600 font-medium mt-2">
                          ✗ {uploadFile.error}
                        </p>
                      )}
                      {uploadFile.status === "uploading" && (
                        <div className="mt-2">
                          <Progress value={uploadFile.progress} className="h-2" />
                          <p className="text-xs text-blue-600 font-medium mt-1">
                            Uploading... Please wait
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-2">
                    {uploadFile.status === "success" && (
                      <Badge
                        variant="secondary"
                        className="text-xs bg-green-100 text-green-800 border-green-200"
                      >
                        Success
                      </Badge>
                    )}
                    {uploadFile.status === "error" && (
                      <Badge variant="destructive" className="text-xs">
                        Failed
                      </Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={removeFile}
                      disabled={uploadFile.status === "uploading"}
                      className={`h-8 w-8 p-0 hover:bg-gray-200 ${uploadFile.status === "uploading" ? 'cursor-not-allowed opacity-50' : ''}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Upload Result */}
            {uploadResult && (
              <Alert
                className={
                  uploadResult.success
                    ? "border-green-200 bg-green-50"
                    : "border-red-200 bg-red-50"
                }
              >
                {uploadResult.success ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-red-600" />
                )}
                <AlertDescription
                  className={
                    uploadResult.success ? "text-green-800" : "text-red-800"
                  }
                >
                  {uploadResult.message}
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Action Buttons - Fixed at bottom */}
          <div className="border-t bg-gray-50 p-6">
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleClose}
                disabled={isUploading}
                className={`flex-1 ${isUploading ? 'cursor-not-allowed opacity-50' : ''}`}
              >
                Cancel
              </Button>
              <Button
                onClick={uploadOfferLetter}
                disabled={!uploadFile || isUploading}
                className="flex-1"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
"use client";

import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  FileText,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { candidatesAPI } from "@/lib/api-services";
import { api } from "@/lib/api";

interface OfferLetterUploaderProps {
  candidateId: string;
  candidateName?: string;
  onClose: () => void;
  onSuccess?: (data: unknown) => void;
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
  candidateName,
  onClose,
  onSuccess,
}: OfferLetterUploaderProps) {
  const [uploadFile, setUploadFile] = useState<UploadFile | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{
    success: boolean;
    message?: string;
    data?: unknown;
  } | null>(null);

  // Handle close with cleanup
  const handleClose = useCallback(() => {
    // Reset all states when closing
    setUploadFile(null);
    setIsUploading(false);
    setUploadResult(null);
    onClose();
  }, [onClose]);

  // Handle backdrop click
  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    // Only close if clicking the backdrop, not the card content
    if (e.target === e.currentTarget) {
      handleClose();
    }
  }, [handleClose]);

  // Handle escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [handleClose]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0]; // only one offer letter
    setUploadFile({
      file,
      id: Math.random().toString(36).substr(2, 9),
      status: "pending",
      progress: 0,
    });
    setUploadResult(null);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
        ".docx",
      ],
    },
    maxSize: MAX_FILE_SIZE,
    multiple: false, // Only one offer letter per candidate
  });

  const removeFile = () => {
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
        `/api/candidates/upload/offerLetter/${candidateId}`,
        formData
      );

      const responseData = response as any;

      if (responseData.success) {
        // Success UI update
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
    } catch (error) {
      // Error UI update
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      {/* Backdrop */}
      {/* <div className="absolute inset-0 bg-black/50" /> */}
      <div className="absolute inset-0 bg-black/10" />

      {/* Modal Card */}
      <Card
        className="relative w-full max-w-lg max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Upload Offer Letter</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="hover:bg-gray-100"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          {candidateName && (
            <p className="text-sm text-muted-foreground">
              Candidate: {candidateName}
            </p>
          )}
        </CardHeader>

        <CardContent className="p-6 space-y-6 max-h-[calc(90vh-200px)] overflow-y-auto">
          {/* Upload Area */}
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${isDragActive
              ? "border-primary bg-primary/5"
              : !uploadFile
                ? "border-gray-300 hover:border-primary/50"
                : "border-gray-200 bg-gray-50"
              }`}
          >
            <input {...getInputProps()} />
            <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium mb-2">
              {isDragActive
                ? "Drop offer letter here"
                : !uploadFile
                  ? "Drag & drop offer letter here"
                  : "Replace offer letter"}
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              {!uploadFile ? "or click to select file" : "or click to replace file"}
            </p>
            <div className="text-xs text-muted-foreground space-y-1">
              <p>Supported formats: PDF, DOC, DOCX</p>
              <p>Maximum file size: 25MB</p>
            </div>
          </div>

          {/* File List */}
          {uploadFile && (
            <div className="space-y-3">
              <h3 className="font-medium">Selected File</h3>
              <div
                className={`flex items-center justify-between p-3 border rounded-lg ${uploadFile.status === "success"
                  ? "border-green-200 bg-green-50"
                  : uploadFile.status === "error"
                    ? "border-red-200 bg-red-50"
                    : uploadFile.status === "uploading"
                      ? "border-blue-200 bg-blue-50"
                      : "border-gray-200"
                  }`}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {getStatusIcon(uploadFile.status)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {uploadFile.file.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(uploadFile.file.size)}
                    </p>
                    {uploadFile.status === "success" && (
                      <p className="text-xs text-green-600 font-medium mt-1">
                        ✓ Uploaded successfully
                      </p>
                    )}
                    {uploadFile.status === "error" && uploadFile.error && (
                      <p className="text-xs text-red-600 font-medium mt-1">
                        ✗ {uploadFile.error}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {uploadFile.status === "uploading" && (
                    <div className="w-20">
                      <Progress value={uploadFile.progress} className="h-2" />
                    </div>
                  )}
                  {uploadFile.status === "success" && (
                    <Badge
                      variant="secondary"
                      className="text-xs bg-green-100 text-green-800"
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
                    className="h-8 w-8 p-0"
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

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              onClick={uploadOfferLetter}
              disabled={!uploadFile || isUploading}
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Offer Letter
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

}
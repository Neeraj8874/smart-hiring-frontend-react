import React, { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, CheckCircle, AlertCircle, AlertTriangle, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { candidatesAPI } from '@/lib/api-services';
import { useNotify } from '../ui/NotificationProvider';

interface ResumeUploaderProps {
  jobId: string;
  jobTitle?: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (data: unknown) => void;
  onUploadingChange?: (isUploading: boolean) => void;
  // setIsResumeUploded: (val: boolean) => void;  
}

interface UploadFile {
  file: File;
  id: string;
  status: 'pending' | 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
  result?: unknown;
}

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

export default function ResumeUploader({
  jobId,
  jobTitle,
  isOpen: parentIsOpen,
  onClose,
  onSuccess,
  onUploadingChange,
  // setIsResumeUploded,
}: ResumeUploaderProps) {
  
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState<{
    success: boolean;
    data?: {
      processedFiles: number;
      successfulCandidates: number;
      failedFiles: number;
      candidates?: Array<{
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
        fileName: string;
      }>;
      errors?: Array<{
        fileName: string;
        error: string;
        details: string;
      }>;
    };
    message?: string;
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
    setUploadFiles([]);
    setIsUploading(false);
    setUploadResults(null);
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

  const onDrop = useCallback((acceptedFiles: File[]) => {
    // Clear previous state if there are existing files
    handleNewUpload();

    const newFiles: UploadFile[] = acceptedFiles.map(file => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      status: 'pending',
      progress: 0
    }));
    setUploadFiles(newFiles);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/vnd.ms-powerpoint': ['.ppt'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx']
    },
    maxSize: MAX_FILE_SIZE,
    multiple: true
  });

  const removeFile = (fileId: string) => {
    // Prevent removing file while uploading
    if (isUploading) return;

    setUploadFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const clearAllFiles = () => {
    // Prevent clearing files while uploading
    if (isUploading) return;

    setUploadFiles([]);
    setUploadResults(null);
  };

  const handleNewUpload = () => {
    // Clear previous state when new files are added
    if (uploadFiles.length > 0) {
      clearAllFiles();
    }
  };

  const handleUploadMore = () => {
    clearAllFiles();
  };

  const uploadResumes = async () => {
    if (uploadFiles.length === 0) return;
    setIsUploading(true);
    setUploadResults(null);

    try {
      // Update all files to uploading status
      setUploadFiles(prev => prev.map(f => ({ ...f, status: 'uploading' as const, progress: 0, error: undefined })));

      // Extract the actual File objects
      const filesToUpload = uploadFiles.map(f => f.file);

      // Check if files are valid
      if (filesToUpload.length === 0) {
        throw new Error('No valid files to upload');
      }

      // Upload resumes
      const response = await candidatesAPI.uploadResumes(jobId, filesToUpload);
      const responseData = response as any;

      if (response && responseData) {
        // Set upload results to show summary
        // setIsResumeUploded(true);
        setUploadResults(responseData);

        notify(responseData.message, "success")
        // Handle file statuses based on the response
        setUploadFiles(prev => prev.map(uploadFile => {
          // Check if this file was successfully processed
          const successfulCandidate = responseData.data?.candidates?.find((candidate: any) =>
            candidate.fileName === uploadFile.file.name
          );

          // Check if this file had an error
          const fileError = responseData.data?.errors?.find((err: any) =>
            err.fileName === uploadFile.file.name
          );
          setInternalIsOpen(false);
          if (successfulCandidate) {
            // File was successfully processed
            setInternalIsOpen(false);
            return {
              ...uploadFile,
              status: 'success' as const,
              progress: 100,
              result: responseData
            };
          } else if (fileError) {
            // File had an error
            return {
              ...uploadFile,
              status: 'error' as const,
              error: `${fileError.error}: ${fileError.details}`
            };
          } else {
            // Fallback: if we can't determine status, mark as error
            return {
              ...uploadFile,
              status: 'error' as const,
              error: 'Upload status unknown'
            };
          }
        }));

        // Show results message
        setTimeout(() => {
          setUploadResults(null);
        }, 8000); // Show results for 8 seconds to give users time to review
      } else {
        // Handle case where response is null/undefined
        const errorMessage = 'Upload failed - no response received';
        setUploadFiles(prev => prev.map(f => ({
          ...f,
          status: 'error' as const,
          error: errorMessage
        })));
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      // Handle network or other errors
      notify(error.message, "error")
      const errorMessage = error instanceof Error ? error.message : 'Upload failed due to network error';
      setUploadFiles(prev => prev.map(f => ({
        ...f,
        status: 'error' as const,
        error: errorMessage
      })));
    } finally {
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusIcon = (status: UploadFile['status']) => {
    switch (status) {
      case 'pending':
        return <FileText className="h-4 w-4 text-gray-400" />;
      case 'uploading':
        return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
  };

  return (
    <Sheet open={internalIsOpen} onOpenChange={handleSheetOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader className="px-6 pt-6 flex flex-row items-center justify-between">
          <div>
            <SheetTitle className="text-lg">
              Upload Resumes
              {isUploading && (
                <Lock className="h-4 w-4 text-amber-500" />
              )}
            </SheetTitle>
            {jobTitle && (
              <p className="text-sm text-muted-foreground">
                Job: {jobTitle}
              </p>
            )}
          </div>
        </SheetHeader>

        <div className="flex flex-col h-[calc(100%-120px)] overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            {/* Upload Area */}
            <div
              {...getRootProps()}
              data-upload-area
              className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${isDragActive
                ? 'border-primary bg-primary/5'
                : uploadFiles.length === 0
                  ? 'border-gray-300 hover:border-primary/50'
                  : 'border-gray-200 bg-gray-50'
                } ${isUploading ? 'pointer-events-none opacity-60' : ''}`}
            >
              <input {...getInputProps()} />
              <Upload className="h-10 w-10 text-gray-400 mx-auto mb-3" />
              <p className="font-medium mb-2">
                {isDragActive ? 'Drop resumes here' : uploadFiles.length === 0 ? 'Drag & drop resumes here' : 'Drop more resumes here'}
              </p>
              <p className="text-sm text-muted-foreground mb-3">
                {uploadFiles.length === 0 ? 'or click to select files' : 'or click to add more files'}
              </p>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>Supported formats: PDF, DOC, DOCX, PPT, PPTX</p>
                <p>Maximum file size: 25MB per file</p>
              </div>
            </div>

            {/* Upload Status Summary */}
            {uploadFiles.length > 0 && (
              <div className="bg-muted/30 p-3 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium">Upload Summary</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearAllFiles}
                    disabled={isUploading}
                    className="text-xs"
                  >
                    Clear All
                  </Button>
                </div>
                <div className="flex gap-4 text-sm">
                  <span className="text-blue-600">
                    {uploadFiles.filter(f => f.status === 'uploading').length} Uploading
                  </span>
                  <span className="text-green-600">
                    {uploadFiles.filter(f => f.status === 'success').length} Success
                  </span>
                  <span className="text-red-600">
                    {uploadFiles.filter(f => f.status === 'error').length} Failed
                  </span>
                  <span className="text-gray-600">
                    {uploadFiles.filter(f => f.status === 'pending').length} Pending
                  </span>
                </div>
                {uploadResults && (
                  <div className="mt-2 pt-2 border-t border-gray-200">
                    <div className="flex gap-4 text-xs">
                      <span className="text-blue-600">
                        Processed: {uploadResults.data?.processedFiles || 0}
                      </span>
                      <span className="text-green-600">
                        Successful: {uploadResults.data?.successfulCandidates || 0}
                      </span>
                      <span className="text-red-600">
                        Failed: {uploadResults.data?.failedFiles || 0}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* File List */}
            {uploadFiles.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-medium">Selected Files ({uploadFiles.length})</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {uploadFiles.map((uploadFile) => (
                    <div
                      key={uploadFile.id}
                      className={`flex items-center justify-between p-3 border rounded-lg transition-colors ${uploadFile.status === 'success' ? 'border-green-200 bg-green-50' :
                        uploadFile.status === 'error' ? 'border-red-200 bg-red-50' :
                          uploadFile.status === 'uploading' ? 'border-blue-200 bg-blue-50' :
                            'border-gray-200'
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
                          {uploadFile.status === 'success' && (
                            <p className="text-xs text-green-600 font-medium mt-1">
                              ✓ Uploaded successfully
                            </p>
                          )}
                          {uploadFile.status === 'error' && uploadFile.error && (
                            <p className="text-xs text-red-600 font-medium mt-1">
                              ✗ {uploadFile.error.length > 50 ? `${uploadFile.error.substring(0, 50)}...` : uploadFile.error}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {uploadFile.status === 'uploading' && (
                          <div className="w-20">
                            <Progress value={uploadFile.progress} className="h-2" />
                          </div>
                        )}
                        {uploadFile.status === 'success' && (
                          <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
                            Success
                          </Badge>
                        )}
                        {uploadFile.status === 'error' && (
                          <Badge variant="destructive" className="text-xs">
                            Failed
                          </Badge>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(uploadFile.id)}
                          disabled={uploadFile.status === 'uploading'}
                          className={`h-8 w-8 p-0 ${uploadFile.status === 'uploading' ? 'cursor-not-allowed opacity-50' : ''}`}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Upload Results */}
            {uploadResults && (
              <Alert className={
                uploadResults.data?.failedFiles === 0
                  ? "border-green-200 bg-green-50"
                  : uploadResults.data?.successfulCandidates === 0
                    ? "border-red-200 bg-red-50"
                    : "border-yellow-200 bg-yellow-50"
              }>
                {uploadResults.data?.failedFiles === 0 ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : uploadResults.data?.successfulCandidates === 0 ? (
                  <AlertCircle className="h-4 w-4 text-red-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                )}
                <AlertDescription className={
                  uploadResults.data?.failedFiles === 0
                    ? "text-green-800"
                    : uploadResults.data?.successfulCandidates === 0
                      ? "text-red-800"
                      : "text-yellow-800"
                }>
                  <div className="space-y-2">
                    <p className="font-medium">
                      {uploadResults.data && uploadResults.data.failedFiles === 0
                        ? `Successfully uploaded ${uploadResults.data.successfulCandidates} resume(s)`
                        : uploadResults.data && uploadResults.data.successfulCandidates === 0
                          ? 'Upload completed with errors'
                          : uploadResults.data
                            ? `Partially successful: ${uploadResults.data.successfulCandidates} uploaded, ${uploadResults.data.failedFiles} failed`
                            : 'Upload completed'
                      }
                    </p>
                    {uploadResults.message && (
                      <p className="text-sm">
                        {uploadResults.message}
                      </p>
                    )}
                  </div>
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
                onClick={uploadResumes}
                disabled={uploadFiles.length === 0 || isUploading}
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
                    Upload Resumes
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
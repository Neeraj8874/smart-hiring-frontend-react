import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, CheckCircle, AlertCircle, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { candidatesAPI } from '@/lib/api-services';

interface ResumeUploaderProps {
  jobId: string;
  jobTitle?: string;
  onClose: () => void;
  onSuccess?: (data: unknown) => void;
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

export default function ResumeUploader({ jobId, jobTitle, onClose, onSuccess }: ResumeUploaderProps) {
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
    setUploadFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const clearAllFiles = () => {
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

      const response = await candidatesAPI.uploadResumes(jobId, filesToUpload);
      const responseData = response as any;
      
      if (response && responseData) {
        // Set upload results to show summary
        setUploadResults(responseData);
        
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
          
          if (successfulCandidate) {
            // File was successfully processed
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
    } catch (error) {
      // Handle network or other errors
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Upload Resumes</CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          {jobTitle && (
            <p className="text-sm text-muted-foreground">
              Job: {jobTitle}
            </p>
          )}
        </CardHeader>

        <CardContent className="p-6 space-y-6 max-h-[calc(90vh-200px)] overflow-y-auto">
          {/* Upload Area */}
          <div
            {...getRootProps()}
            data-upload-area
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragActive 
                ? 'border-primary bg-primary/5' 
                : uploadFiles.length === 0 
                ? 'border-gray-300 hover:border-primary/50' 
                : 'border-gray-200 bg-gray-50'
            }`}
          >
            <input {...getInputProps()} />
            <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium mb-2">
              {isDragActive ? 'Drop resumes here' : uploadFiles.length === 0 ? 'Drag & drop resumes here' : 'Drop more resumes here'}
            </p>
            <p className="text-sm text-muted-foreground mb-4">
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
              <div className="space-y-2">
                {uploadFiles.map((uploadFile) => (
                  <div
                    key={uploadFile.id}
                    className={`flex items-center justify-between p-3 border rounded-lg transition-colors ${
                      uploadFile.status === 'success' ? 'border-green-200 bg-green-50' :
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
                        className="h-8 w-8 p-0"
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
                  {/* Commented out extra info and CTAs for now
                  {uploadResults.data && (
                    <div className={`text-sm space-y-1 mt-2 p-2 rounded border ${
                      uploadResults.data.failedFiles === 0 
                        ? 'bg-green-100' 
                        : uploadResults.data.successfulCandidates === 0 
                        ? 'bg-red-100'
                        : 'bg-yellow-100'
                    }`}>
                      <p><strong>Processed Files:</strong> {uploadResults.data.processedFiles}</p>
                      <p><strong>Successful Candidates:</strong> {uploadResults.data.successfulCandidates}</p>
                      <p><strong>Failed Files:</strong> {uploadResults.data.failedFiles}</p>
                      
                      {uploadResults.data?.candidates && uploadResults.data.candidates.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-current/20">
                          <p className={`font-medium mb-2 ${
                            uploadResults.data.failedFiles === 0 
                              ? 'text-green-800' 
                              : uploadResults.data.successfulCandidates === 0 
                              ? 'text-red-800'
                              : 'text-yellow-800'
                          }`}>
                            Uploaded Candidates:
                          </p>
                          <div className="space-y-1">
                            {uploadResults.data.candidates.map((candidate, index) => (
                              <div key={candidate.id} className="text-xs bg-white/50 p-2 rounded">
                                <p><strong>{candidate.firstName} {candidate.lastName}</strong></p>
                                <p className={
                                  uploadResults.data!.failedFiles === 0 
                                    ? 'text-green-700' 
                                    : uploadResults.data!.successfulCandidates === 0 
                                    ? 'text-red-700'
                                    : 'text-yellow-700'
                                }>{candidate.email}</p>
                                <p className={
                                  uploadResults.data!.failedFiles === 0 
                                    ? 'text-green-600' 
                                    : uploadResults.data!.successfulCandidates === 0 
                                    ? 'text-red-600'
                                    : 'text-yellow-600'
                                }>{candidate.fileName}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {uploadResults.data?.errors && uploadResults.data.errors.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-current/20">
                          <p className={`font-medium mb-2 ${
                            uploadResults.data.failedFiles === 0 
                              ? 'text-green-800' 
                              : uploadResults.data.successfulCandidates === 0 
                              ? 'text-red-800'
                              : 'text-yellow-800'
                          }`}>
                            Error Details:
                          </p>
                          <div className="space-y-1">
                            {uploadResults.data.errors.map((error, index) => (
                              <div key={index} className="text-xs bg-white/50 p-2 rounded border-l-2 border-red-300">
                                <p className="font-medium text-red-800">{error.fileName}</p>
                                <p className="text-red-700">{error.error}</p>
                                <p className="text-red-600 text-xs">{error.details}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="flex gap-2 mt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        onSuccess?.(uploadResults);
                        clearAllFiles();
                        onClose();
                      }}
                      className="text-xs"
                    >
                      Close & Upload More
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleUploadMore}
                      className="text-xs"
                    >
                      Upload More Files
                    </Button>
                  </div>
                  */}
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={uploadResumes}
              disabled={uploadFiles.length === 0 || isUploading}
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
        </CardContent>
      </Card>
    </div>
  );
}

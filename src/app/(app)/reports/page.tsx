'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Users, FileText, TrendingUp, Loader2, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { api, getBaseUrl } from '@/lib/api';

// API interfaces based on the new API response structure
interface JobRole {
  id: string;
  name: string;
}

interface Country {
  id: string;
  name: string;
  currency: string;
  currencySymbol: string;
}

interface JobType {
  id: string;
  name: string;
}

interface Project {
  id: string;
  name: string;
}

interface Customer {
  id: string;
  name: string;
  projects: Project[];
}

interface EmploymentType {
  id: string;
  name: string;
}

interface WorkingCondition {
  id: string;
  name: string;
}

interface CurrentStatus {
  id: string;
  status: string;
  createdAt: string;
}

interface Salary {
  minSalary: number;
  maxSalary: number;
  workingConditionNote: string;
}

interface Qualification {
  id: string;
  name: string;
}

interface SkillLevel {
  id: string;
  name: string;
  minExp: number;
  maxExp: number;
}

interface Skill {
  id: string;
  name: string;
}

interface JobSkill {
  type: string;
  skill: Skill;
  skillLevel: SkillLevel;
}

interface JobResult {
  id: string;
  jobId: string;
  description: string;
  descriptionUrl: string;
  jobSummary: string;
  isTestRequired: boolean;
  createdAt: string;
  updatedAt: string;
  status: string;
  jobRole: JobRole;
  country: Country;
  jobType: JobType;
  customer: Customer;
  openPosition: number;
  employmentType: EmploymentType;
  workingCondition: WorkingCondition;
  currentStatus: CurrentStatus;
  salary: Salary;
  qualifications: Qualification[];
  skills: JobSkill[];
  totalApplied: number;
}

interface CandidateJob {
  id: string;
  candidateId: string;
  jobId: string;
  currentStatusId: string;
  testLink: string;
  testSentAt: string;
  testCompletedAt: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  isActive: boolean;
  scheduleAccessKey: string;
  job: JobResult;
  currentStatus: CurrentStatus;
  statuses: CurrentStatus[];
  resumes: any[];
  testReports: TestReport[];
  offerLetters: any[];
}

interface TestReport {
  id: string;
  candidateJobId: string;
  reportData: {
    totalQuestions: number;
    correctAnswers: number;
    timeTaken: string;
  };
  score: number;
  passed: boolean;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

interface CandidateResult {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  candidateJobs: CandidateJob[];
  status: string;
}

interface CandidateReportResponse {
  success: boolean;
  data: {
    totalRecords: number;
    page: number;
    pageSize: number;
    totalPages: number;
    results: CandidateResult[];
  };
  message: string;
  error: {};
}

interface JobReportResponse {
  success: boolean;
  data: {
    totalRecords: number;
    page: number;
    pageSize: number;
    totalPages: number;
    results: JobResult[];
  };
  message: string;
  error: {};
}

// Helper function to format status display
const formatStatus = (status: string | undefined): string => {
  if (!status) return 'N/A';
  return status.replace(/_/g, ' ');
};

// Helper function to get status badge variant and color
const getStatusBadgeStyle = (status: string | undefined) => {
  if (!status) return { variant: "secondary" as const, className: "bg-gray-100 text-gray-800" };
  
  const formattedStatus = formatStatus(status).toLowerCase();
  
  if (formattedStatus.includes('test completed') || formattedStatus.includes('offer accepted')) {
    return { variant: "default" as const, className: "bg-green-100 text-green-800 border-green-200" };
  } else if (formattedStatus.includes('test sent')) {
    return { variant: "default" as const, className: "bg-blue-100 text-blue-800 border-blue-200" };
  } else if (formattedStatus.includes('applied')) {
    return { variant: "default" as const, className: "bg-yellow-100 text-yellow-800 border-yellow-200" };
  } else if (formattedStatus.includes('on hold')) {
    return { variant: "default" as const, className: "bg-orange-100 text-orange-800 border-orange-200" };
  } else if (formattedStatus.includes('rejected')) {
    return { variant: "destructive" as const, className: "bg-red-100 text-red-800 border-red-200" };
  } else {
    return { variant: "outline" as const, className: "bg-gray-100 text-gray-800 border-gray-200" };
  }
};

// API functions
const fetchCandidateReports = async (params: {
  search?: string;
  page: number;
  limit: number;
}): Promise<CandidateReportResponse> => {
  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      queryParams.append(key, value.toString());
    }
  });

  const endpoint = `/api/reports/candidates?${queryParams}`;  
  try {
    const data = await api.get<CandidateReportResponse>(endpoint);
    return data;
  } catch (error) {
    throw error;
  }
};

const fetchJobReports = async (params: {
  search?: string;
  page: number;
  limit: number;
}): Promise<JobReportResponse> => {
  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      queryParams.append(key, value.toString());
    }
  });

  const endpoint = `/api/reports/jobs?${queryParams}`;  
  try {
    const data = await api.get<JobReportResponse>(endpoint);
    return data;
  } catch (error) {
    console.error(' Job reports fetch error:', error);
    throw error;
  }
};

export default function ReportsPage() {
  const searchParams = useSearchParams();
  const reportType = searchParams.get('type') || 'job-reports';

  // State for search and filters
  const [searchQuery, setSearchQuery] = useState('');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  
  // Export state
  const [isExporting, setIsExporting] = useState(false);
  const [isJobExporting, setIsJobExporting] = useState(false);

  // Removed candidate score toggle state - using single table now

  // Client-side only state to prevent hydration mismatch
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, [reportType]);

  // Auto-fetch data when switching to specific tabs
  useEffect(() => {
    if (isClient) {
      
      // Reset pagination when switching tabs
      setCurrentPage(1);
    }
  }, [reportType, isClient]);

  // Candidate Reports Query
  const candidateReportsQuery = useQuery({
    queryKey: ['candidate-reports', searchQuery, currentPage, pageSize],
    queryFn: () => fetchCandidateReports({
      search: searchQuery || undefined,
      page: currentPage,
      limit: pageSize,
    }),
    enabled: reportType === 'candidate-reports',
    staleTime: 5 * 60 * 1000,
    retry: 3,
    retryDelay: 1000,
  });

  // Job Reports Query
  const jobReportsQuery = useQuery({
    queryKey: ['job-reports', searchQuery, currentPage, pageSize],
    queryFn: () => fetchJobReports({
      search: searchQuery || undefined,
      page: currentPage,
      limit: pageSize,
    }),
    enabled: reportType === 'job-reports',
    staleTime: 5 * 60 * 1000,
    retry: 3,
    retryDelay: 1000,
  });

  // Handle clear all filters
  const handleClearAll = () => {
    setSearchQuery('');
    setCurrentPage(1);
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Handle page size change
  const handlePageSizeChange = (size: string) => {
    setPageSize(Number(size));
    setCurrentPage(1);
  };

  // Handle CSV export
  const handleExportCSV = async () => {
    try {
      setIsExporting(true);
      
      // Get current filters/search from the table state
      const currentFilters = {
        search: searchQuery || undefined,
        // Add other filters as needed based on your current implementation
      };
      
      // Build query string from current filters
      const queryParams = new URLSearchParams();
      Object.entries(currentFilters).forEach(([key, value]) => {
        if (value && value !== '') {
          queryParams.append(key, value);
        }
      });
      
      // Make API call to export endpoint
      const endpoint = `/api/reports/candidates/export?${queryParams.toString()}`;      
      const response = await fetch(`${getBaseUrl()}${endpoint}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('vrize_token') || ''}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`Export failed: ${response.status} ${response.statusText}`);
      }
      
      // Get filename from response headers or create default
      const contentDisposition = response.headers.get('Content-Disposition');
      const filename = contentDisposition 
        ? contentDisposition.split('filename=')[1]?.replace(/"/g, '')
        : `candidates_export_${new Date().toISOString().split('T')[0]}.csv`;
      
      // Convert response to blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error(' Export error:', error);
      // Show error message (you can replace this with your toast/notification system)
      alert('Failed to export CSV. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  // Handle Job Reports CSV export
  const handleJobExportCSV = async () => {
    try {
      setIsJobExporting(true);
      
      // Get current filters/search from the table state
      const currentFilters = {
        search: searchQuery || undefined,
        // Add other filters as needed based on your current implementation
      };
      
      // Build query string from current filters
      const queryParams = new URLSearchParams();
      Object.entries(currentFilters).forEach(([key, value]) => {
        if (value && value !== '') {
          queryParams.append(key, value);
        }
      });
      
      // Make API call to export endpoint
      const endpoint = `/api/reports/jobs/export?${queryParams.toString()}`;
      console.log('🔍 Exporting jobs CSV:', endpoint);
      
      const response = await fetch(`${getBaseUrl()}${endpoint}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('vrize_token') || ''}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`Export failed: ${response.status} ${response.statusText}`);
      }
      
      // Get filename from response headers or create default
      const contentDisposition = response.headers.get('Content-Disposition');
      const filename = contentDisposition 
        ? contentDisposition.split('filename=')[1]?.replace(/"/g, '')
        : `jobs_export_${new Date().toISOString().split('T')[0]}.csv`;
      
      // Convert response to blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      // Show success message (you can replace this with your toast/notification system)
      console.log('✅ Jobs CSV exported successfully!');
      
    } catch (error) {
      console.error('❌ Job export error:', error);
      // Show error message (you can replace this with your toast/notification system)
      alert('Failed to export jobs CSV. Please try again.');
    } finally {
      setIsJobExporting(false);
    }
  };

  // Don't render until client-side to prevent hydration mismatch
  if (!isClient) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mr-3" />
          <span className="text-lg">Loading...</span>
        </div>
      </div>
    );
  }

  // Render Job Reports with new structure
  const renderJobReports = () => {
    const { isLoading, error, data, isError } = jobReportsQuery;
    
    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          <span>Loading job reports...</span>
        </div>
      );
    }

    if (isError || error) {
      return (
        <div className="text-center py-8">
          <p className="text-red-600 mb-2">Error loading reports</p>
          <p className="text-sm text-gray-600 mb-4">{error?.message || 'Unknown error occurred'}</p>
          <Button onClick={() => jobReportsQuery.refetch()}>Retry</Button>
        </div>
      );
    }

    if (!data?.data?.results || data.data.results.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500">
          <p>No job data available</p>
        </div>
      );
    }

    const results = data.data.results;
    
             return (
           <>
             <div className="rounded-lg border border-border bg-card shadow-sm">
               <div className="overflow-hidden">
                 <Table>
                   <TableHeader className="sticky top-0 bg-green-100 backdrop-blur-sm border-b border-border shadow-sm">
                     <TableRow className="hover:bg-transparent">
                       <TableHead className="font-semibold text-foreground px-4 py-3">Job Role</TableHead>
                  <TableHead className="font-semibold text-foreground px-4 py-3">Job Type</TableHead>
                  <TableHead className="font-semibold text-foreground px-4 py-3">Customer</TableHead>
                       <TableHead className="font-semibold text-foreground px-4 py-3">Project</TableHead>
                  <TableHead className="font-semibold text-foreground px-4 py-3">Open Position</TableHead>
                  <TableHead className="font-semibold text-foreground px-4 py-3">Total Candidate</TableHead>
                  <TableHead className="font-semibold text-foreground px-4 py-3">Status</TableHead>
                     </TableRow>
                   </TableHeader>
                   <TableBody>
                {results.map((job: JobResult, index: number) => {
                  // Debug logging to see the actual data structure
                  console.log('🔍 Job data:', {
                    jobId: job.id,
                    jobRole: job.jobRole,
                    jobType: job.jobType,
                    customer: job.customer,
                    openPosition: job.openPosition,
                    totalApplied: job.totalApplied,
                    currentStatus: job.currentStatus
                  });
                  
                  return (
                       <TableRow 
                      key={job.id} 
                         className={cn(
                           "hover:bg-muted/50 transition-colors",
                           index % 2 === 0 ? "bg-muted/20" : "bg-background"
                         )}
                       >
                         <TableCell className="text-gray-600 px-4 py-2">
                        {job.jobRole?.name || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                        {job.jobType?.name || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                        {job.customer?.name || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                        {job.customer?.projects?.[0]?.name || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                        {job.openPosition || 0}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                        {job.totalApplied || 0}
                         </TableCell>
                         <TableCell className="px-4 py-2">
                           <Badge variant="outline" className="border-primary/20 text-primary">
                          {formatStatus(job.currentStatus?.status)}
                           </Badge>
                         </TableCell>
                       </TableRow>
                  );
                })}
                   </TableBody>
                 </Table>
               </div>
             </div>
             {renderPagination(data.data)}
           </>
         );
  };

  // Render Candidate Reports with new structure
  const renderCandidateReports = () => {
    const { isLoading, error, data, isError } = candidateReportsQuery;
    
    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          <span>Loading candidate reports...</span>
        </div>
      );
    }

    if (isError || error) {
      return (
        <div className="text-center py-8">
          <p className="text-red-600 mb-2">Error loading reports</p>
          <p className="text-sm text-gray-600 mb-4">{error?.message || 'Unknown error occurred'}</p>
          <Button onClick={() => candidateReportsQuery.refetch()}>Retry</Button>
        </div>
      );
    }

    if (!data?.data?.results || data.data.results.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500">
          <p>No candidate data available</p>
        </div>
      );
    }

    const results = data.data.results;
    
             return (
           <>
             <div className="rounded-lg border border-border bg-card shadow-sm">
               <div className="overflow-hidden">
                 <Table>
                   <TableHeader className="sticky top-0 bg-green-100 backdrop-blur-sm border-b border-border shadow-sm">
                     <TableRow className="hover:bg-transparent">
                  <TableHead className="font-semibold text-foreground px-4 py-3">Candidate Name</TableHead>
                  <TableHead className="font-semibold text-foreground px-4 py-3">Email</TableHead>
                  <TableHead className="font-semibold text-foreground px-4 py-3">Customer</TableHead>
                       <TableHead className="font-semibold text-foreground px-4 py-3">Project</TableHead>
                  <TableHead className="font-semibold text-foreground px-4 py-3">WorkType</TableHead>
                  <TableHead className="font-semibold text-foreground px-4 py-3">Test Status</TableHead>
                     </TableRow>
                   </TableHeader>
                   <TableBody>
                {results.map((candidate: CandidateResult, index: number) => {
                  const firstJob = candidate.candidateJobs?.[0];
                                    
                  // Debug logging to see the actual data structure
                  console.log('🔍 Candidate data:', {
                    candidateId: candidate.id,
                    firstName: candidate.firstName,
                    lastName: candidate.lastName,
                    email: candidate.email,
                    candidateJobs: candidate.candidateJobs?.length || 0,
                    firstJob: firstJob ? {
                      id: firstJob.id,
                      jobId: firstJob.jobId,
                      job: firstJob.job ? {
                        id: firstJob.job.id,
                        customer: firstJob.job.customer,
                        jobRole: firstJob.job.jobRole
                      } : null,
                      currentStatus: firstJob.currentStatus,
                      testReports: firstJob.testReports?.length || 0
                    } : null
                  });
                  
                  return (
                       <TableRow 
                      key={candidate.id} 
                         className={cn(
                           "hover:bg-muted/50 transition-colors",
                           index % 2 === 0 ? "bg-muted/20" : "bg-background"
                         )}
                       >
                         <TableCell className="text-gray-600 px-4 py-2">
                        {`${candidate.firstName || ''} ${candidate.lastName || ''}`.trim() || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                        {candidate.email || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                        {firstJob?.job?.customer?.name || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                        {firstJob?.job?.customer?.projects?.[0]?.name || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                        {firstJob?.job?.jobType?.name || 'N/A'}
                         </TableCell>
                         <TableCell className="px-4 py-2">
                           <Badge 
                             variant={getStatusBadgeStyle(firstJob?.currentStatus?.status).variant}
                             className={getStatusBadgeStyle(firstJob?.currentStatus?.status).className}
                           >
                          {formatStatus(firstJob?.currentStatus?.status)}
                           </Badge>
                         </TableCell>
                       </TableRow>
                  );
                })}
                   </TableBody>
                 </Table>
               </div>
             </div>
             {renderPagination(data.data)}
           </>
         );
  };


  // Render Comprehensive Candidate Score Report with dummy data
  const renderCandidateScoreReport = () => {
    // Comprehensive dummy data combining all unique columns
    const candidateScoreData = [
       {
         candidateId: "C001",
        fullName: "John Smith",
         email: "john.smith@email.com",
        testTaken: "Yes",
        testScore: 85,
         status: "Pass",
         jobRole: "Senior Software Developer",
        customer: "EZCorp",
        testDate: "2025-01-15",
         skills: ["JavaScript", "React", "Node.js"],
        experience: "5 years",
        testReportUrl: "https://example.com/reports/candidate-c001-test-report.pdf",
        detailedReport: "45/50 questions correct (45 minutes)",
        currentStatus: "TEST_COMPLETED"
       },
       {
         candidateId: "C002",
        fullName: "Sarah Johnson",
         email: "sarah.johnson@email.com",
        testTaken: "Yes",
        testScore: 92,
         status: "Pass",
         jobRole: "Engineering Manager",
        customer: "JCP",
        testDate: "2025-01-14",
         skills: ["Leadership", "Agile", "System Design"],
        experience: "8 years",
        testReportUrl: "https://example.com/reports/candidate-c002-test-report.pdf",
        detailedReport: "46/50 questions correct (38 minutes)",
        currentStatus: "TEST_COMPLETED"
       },
       {
         candidateId: "C003",
        fullName: "Mike Chen",
         email: "mike.chen@email.com",
        testTaken: "Yes",
        testScore: 78,
         status: "Fail",
         jobRole: "Software Developer",
        customer: "EZCorp",
        testDate: "2025-01-13",
         skills: ["Python", "Django", "SQL"],
        experience: "3 years",
        testReportUrl: "https://example.com/reports/candidate-c003-test-report.pdf",
        detailedReport: "39/50 questions correct (52 minutes)",
        currentStatus: "TEST_COMPLETED"
       },
       {
         candidateId: "C004",
        fullName: "Emily Davis",
         email: "emily.davis@email.com",
        testTaken: "No",
        testScore: null,
        status: null,
         jobRole: "Senior Software Developer",
        customer: "Tonic",
        testDate: null,
         skills: ["Java", "Spring", "Microservices"],
        experience: "6 years",
        testReportUrl: null,
        detailedReport: null,
        currentStatus: "APPLIED"
       },
       {
         candidateId: "C005",
        fullName: "Alex Rodriguez",
         email: "alex.rodriguez@email.com",
        testTaken: "Yes",
        testScore: 95,
         status: "Pass",
         jobRole: "Engineering Manager",
        customer: "EZCorp",
        testDate: "2025-01-11",
         skills: ["Architecture", "DevOps", "Team Leadership"],
        experience: "10 years",
        testReportUrl: "https://example.com/reports/candidate-c005-test-report.pdf",
        detailedReport: "47/50 questions correct (35 minutes)",
        currentStatus: "TEST_COMPLETED"
      },
      {
        candidateId: "C006",
        fullName: "Lisa Wang",
        email: "lisa.wang@email.com",
        testTaken: "No",
        testScore: null,
        status: null,
        jobRole: "Frontend Developer",
        customer: "JCP",
        testDate: null,
        skills: ["Vue.js", "CSS", "HTML"],
        experience: "2 years",
        testReportUrl: null,
        detailedReport: null,
        currentStatus: "APPLIED"
      },
      {
        candidateId: "C007",
        fullName: "David Kim",
        email: "david.kim@email.com",
        testTaken: "Yes",
        testScore: 91,
         status: "Pass",
        jobRole: "Backend Developer",
        customer: "Tonic",
        testDate: "2025-01-09",
        skills: ["Go", "PostgreSQL", "Docker"],
        experience: "4 years",
        testReportUrl: "https://example.com/reports/candidate-c007-test-report.pdf",
        detailedReport: "45/50 questions correct (42 minutes)",
        currentStatus: "TEST_COMPLETED"
      },
      {
        candidateId: "C008",
        fullName: "Maria Garcia",
        email: "maria.garcia@email.com",
        testTaken: "No",
        testScore: null,
        status: null,
        jobRole: "Full Stack Developer",
        customer: "EZCorp",
        testDate: null,
        skills: ["TypeScript", "Next.js", "MongoDB"],
        experience: "5 years",
        testReportUrl: null,
        detailedReport: null,
        currentStatus: "APPLIED"
      }
    ];

    // Calculate pagination for dummy data
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedData = candidateScoreData.slice(startIndex, endIndex);
    const totalRecords = candidateScoreData.length;
    const totalPages = Math.ceil(totalRecords / pageSize);

    const paginationData = {
      totalRecords,
      page: currentPage,
      pageSize,
      totalPages
    };

     return (
       <>
         <div className="rounded-lg border border-border bg-card shadow-sm">
           <div className="overflow-hidden">
             <Table>
               <TableHeader className="sticky top-0 bg-green-100 backdrop-blur-sm border-b border-border shadow-sm">
                 <TableRow className="hover:bg-transparent">
                   <TableHead className="font-semibold text-foreground px-4 py-3">Full Name</TableHead>
                  <TableHead className="font-semibold text-foreground px-4 py-3">Email</TableHead>
                   <TableHead className="font-semibold text-foreground px-4 py-3">Job Role</TableHead>
                  <TableHead className="font-semibold text-foreground px-4 py-3">Customer</TableHead>
                  <TableHead className="font-semibold text-foreground px-4 py-3">Test Taken</TableHead>
                   <TableHead className="font-semibold text-foreground px-4 py-3">Status</TableHead>
                  <TableHead className="font-semibold text-foreground px-4 py-3">Test Status</TableHead>
                   <TableHead className="font-semibold text-foreground px-4 py-3">Test Reports</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                {paginatedData.map((candidate, index) => (
                   <TableRow 
                    key={candidate.candidateId} 
                     className={cn(
                       "hover:bg-muted/50 transition-colors",
                       index % 2 === 0 ? "bg-muted/20" : "bg-background"
                     )}
                   >
                     <TableCell className="text-gray-600 px-4 py-2">{candidate.fullName}</TableCell>
                    <TableCell className="text-gray-600 px-4 py-2">{candidate.email}</TableCell>
                     <TableCell className="text-gray-600 px-4 py-2">{candidate.jobRole}</TableCell>
                    <TableCell className="text-gray-600 px-4 py-2">{candidate.customer}</TableCell>
                     <TableCell className="px-4 py-2">
                      <Badge 
                        variant={candidate.testTaken === "Yes" ? "default" : "secondary"}
                        className={candidate.testTaken === "Yes" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}
                      >
                        {candidate.testTaken}
                      </Badge>
                     </TableCell>
                     <TableCell className="px-4 py-2">
                      {candidate.status ? (
                       <Badge variant={candidate.status === "Pass" ? "default" : "destructive"}>
                         {candidate.status}
                       </Badge>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                     </TableCell>
                     <TableCell className="px-4 py-2">
                      <Badge 
                        variant={getStatusBadgeStyle(candidate.currentStatus).variant}
                        className={getStatusBadgeStyle(candidate.currentStatus).className}
                      >
                        {formatStatus(candidate.currentStatus)}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-4 py-2">
                      {candidate.testReportUrl ? (
                       <Button
                         variant="outline"
                         size="sm"
                         onClick={() => window.open(candidate.testReportUrl, '_blank')}
                         className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                       >
                         View Report
                       </Button>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                     </TableCell>
                   </TableRow>
                 ))}
               </TableBody>
             </Table>
           </div>
         </div>
        {renderPagination(paginationData)}
       </>
     );
   };


   // Render pagination component
   const renderPagination = (data: any) => {
    if (!data || data.totalPages <= 1) return null;

    const totalPages = data.totalPages;
    const totalRecords = data.totalRecords;
    const startRecord = (currentPage - 1) * pageSize + 1;
    const endRecord = Math.min(currentPage * pageSize, totalRecords);

    return (
      <div className="mt-6 flex items-center justify-between">
        <div className="text-sm text-gray-600">
          Showing {startRecord}-{endRecord} of {totalRecords} results
        </div>
        <div className="flex items-center gap-2">
          <Select value={pageSize.toString()} onValueChange={handlePageSizeChange}>
            <SelectTrigger className="w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="15">15</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
          
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="hover:bg-primary hover:text-primary-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pageNum = i + 1;
              return (
                <Button
                  key={pageNum}
                  variant={currentPage === pageNum ? "default" : "outline"}
                  size="sm"
                  onClick={() => handlePageChange(pageNum)}
                  className={cn(
                    "w-8 h-8 p-0",
                    currentPage === pageNum 
                      ? "bg-primary text-primary-foreground" 
                      : "hover:bg-primary hover:text-primary-foreground"
                  )}
                >
                  {pageNum}
                </Button>
              );
            })}
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="hover:bg-primary hover:text-primary-foreground"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  };

  // Render content based on report type
  const renderContent = () => {
    switch (reportType) {
              case 'job-reports':
          return (
            <Card className="w-full border-border bg-card shadow-sm">
              <CardHeader className="border-b border-border">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-foreground">
                    <FileText className="h-5 w-5 text-primary" />
                    Job Reports
                  </CardTitle>
                  <Button
                    onClick={handleJobExportCSV}
                    disabled={isJobExporting}
                    className="bg-green-600 hover:bg-green-700 text-white border-0"
                    size="sm"
                  >
                    {isJobExporting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Exporting...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Export CSV
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {renderJobReports()}
              </CardContent>
            </Card>
          );

              case 'candidate-reports':
          return (
            <Card className="w-full border-border bg-card shadow-sm">
              <CardHeader className="border-b border-border">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-foreground">
                    <Users className="h-5 w-5 text-primary" />
                    Candidate Reports
                  </CardTitle>
                  <Button
                    onClick={handleExportCSV}
                    disabled={isExporting}
                    className="bg-green-600 hover:bg-green-700 text-white border-0"
                    size="sm"
                  >
                    {isExporting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Exporting...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Export CSV
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {renderCandidateReports()}
              </CardContent>
            </Card>
          );

       case 'candidate-score':
         return (
           <Card className="w-full border-border bg-card shadow-sm">
             <CardHeader className="border-b border-border">
               <CardTitle className="flex items-center gap-2 text-foreground">
                 <TrendingUp className="h-5 w-5 text-primary" />
                 Candidate Score Reports
               </CardTitle>
             </CardHeader>
             <CardContent className="p-6">
              {renderCandidateScoreReport()}
             </CardContent>
           </Card>
         );

             default:
         return (
           <Card className="w-full border-border bg-card shadow-sm">
             <CardHeader className="border-b border-border">
               <CardTitle className="text-foreground">Select a Report Type</CardTitle>
             </CardHeader>
             <CardContent className="p-6">
               <p className="text-muted-foreground">Please select a report type from the sidebar to view reports.</p>
             </CardContent>
           </Card>
         );
    }
  };

           return (
           <div className="container mx-auto p-6 space-y-6">
             {/* Page Header */}
             <div className="flex items-center justify-between">
               <div>
                 <h1 className="text-3xl font-bold text-foreground">Reports</h1>
                 <p className="text-muted-foreground mt-2">
                   {reportType === 'job-reports' && 'Job Reports'}
                   {reportType === 'candidate-reports' && 'Candidate Reports'}
                   {reportType === 'candidate-score' && 'Candidate Score Reports'}
                   {!['job-reports', 'candidate-reports', 'candidate-score'].includes(reportType) && 'Generate and view comprehensive reports'}
                 </p>
               </div>
             </div>

                   {/* Search and Filters */}
             <Card className="p-3 sm:p-4">
               <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
                 <div className="flex items-center gap-3">
                   <h3 className="text-sm font-medium">Search & Filters</h3>
                 </div>
                 <Button
                   variant="outline"
                   size="sm"
                   onClick={handleClearAll}
                   className="h-7 px-2 text-xs bg-green-600 hover:bg-green-700 text-white border-green-600 hover:border-green-700"
                 >
                   Clear All
                 </Button>
               </div>
               <div className="flex flex-col sm:flex-row gap-3">
                 <div className="flex-1">
                   <Input
                     placeholder="Search..."
                     value={searchQuery}
                     onChange={(e) => setSearchQuery(e.target.value)}
                     className="w-full bg-amber-50 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                   />
                 </div>
               </div>
             </Card>

      {/* Reports Content */}
      {renderContent()}

    </div>
  );
}

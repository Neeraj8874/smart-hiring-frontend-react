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
import { Search, Filter, Users, FileText, TrendingUp, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { api } from '@/lib/api';

// API interfaces based on the actual API response
interface CandidateByRoleResult {
  fullName: string;
  jobRole: string;
  project: string;
  totalApplications: number;
  country: string;
}

interface CandidateWorkTypeResult {
  fullName: string;
  email: string;
  createdAt: string;
  jobType: string;
  project: string;
  workingCondition: string;
  jobStatus: string;
}

interface JobByProjectResult {
  project: string;
  jobRole: string;
  totalApplications: number;
  country: string;
  isTestRequired: boolean;
  createdAt: string;
  status: string;
  jobType: string;
}

interface JobByRoleResult {
  jobRole: string;
  project: string;
  jobType: string;
  employmentType: string;
  workingCondition: string;
  createdAt: string;
  jobStatus: string;
}

interface CandidateReportResponse {
  success: boolean;
  data: {
    totalRecords: number;
    page: number;
    pageSize: number;
    totalPages: number;
    results: any[];
  };
  message: string;
  error: {};
}

interface JobReportResponse {
  success: boolean;
  data: {
    type: 'by-project' | 'by-role';
    totalRecords: number;
    page: number;
    pageSize: number;
    totalPages: number;
    results: JobByProjectResult[] | JobByRoleResult[];
  };
  message: string;
  error: {};
}

// API functions
const fetchCandidateReports = async (params: {
  search?: string;
  jobRole?: string;
  project?: string;
  workType?: string;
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
  console.log('🔍 Fetching candidate reports:', endpoint);
  
  try {
    const data = await api.get<CandidateReportResponse>(endpoint);
    console.log('📊 Candidate reports response data:', data);
    return data;
  } catch (error) {
    console.error('❌ Candidate reports fetch error:', error);
    throw error;
  }
};

const fetchJobReports = async (params: {
  type: 'by-project' | 'by-role';
  search?: string;
  project?: string;
  role?: string;
  status?: string;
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
  console.log('🔍 Fetching job reports:', endpoint);
  
  try {
    const data = await api.get<JobReportResponse>(endpoint);
    console.log('📊 Job reports response data:', data);
    return data;
  } catch (error) {
    console.error('❌ Job reports fetch error:', error);
    throw error;
  }
};

export default function ReportsPage() {
  const searchParams = useSearchParams();
  const reportType = searchParams.get('type') || 'job-reports';

  // State for search and filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedField, setSelectedField] = useState('all');
  const [selectedProject, setSelectedProject] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedWorkType, setSelectedWorkType] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // State for active sub-tab within each report type
  const [activeJobReportTab, setActiveJobReportTab] = useState('by-project');
  const [activeCandidateReportTab, setActiveCandidateReportTab] = useState('by-job-role');
  const [activeCandidateScoreTab, setActiveCandidateScoreTab] = useState('evaluation-summary');

  // Client-side only state to prevent hydration mismatch
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    console.log('🚀 Reports page mounted with reportType:', reportType);
  }, [reportType]);

  // Auto-fetch data when switching to specific tabs
  useEffect(() => {
    if (isClient) {
      console.log('🔄 Auto-fetching data for:', { reportType, activeJobReportTab, activeCandidateReportTab });
      
      // Reset pagination when switching tabs
      setCurrentPage(1);
      
      // Clear filters when switching report types
      if (reportType === 'job-reports') {
        setActiveJobReportTab('by-project');
      } else if (reportType === 'candidate-reports') {
        setActiveCandidateReportTab('by-job-role');
      } else if (reportType === 'candidate-score') {
        setActiveCandidateScoreTab('evaluation-summary');
      }
    }
  }, [reportType, isClient]);

  // Candidate Reports Query - by role
  const candidateReportsByRoleQuery = useQuery({
    queryKey: ['candidate-reports', 'by-role', searchQuery, selectedProject, selectedWorkType, currentPage, pageSize],
    queryFn: () => fetchCandidateReports({
      search: searchQuery || undefined,
      jobRole: selectedField !== 'all' ? selectedField : undefined,
      project: selectedProject || undefined,
      workType: selectedWorkType || undefined,
      page: currentPage,
      limit: pageSize,
    }),
    enabled: reportType === 'candidate-reports' && activeCandidateReportTab === 'by-job-role',
    staleTime: 5 * 60 * 1000,
    retry: 3,
    retryDelay: 1000,
  });

  // Candidate Reports Query - work type
  const candidateReportsWorkTypeQuery = useQuery({
    queryKey: ['candidate-reports', 'work-type', searchQuery, selectedProject, selectedWorkType, currentPage, pageSize],
    queryFn: () => fetchCandidateReports({
      search: searchQuery || undefined,
      jobRole: selectedField !== 'all' ? selectedField : undefined,
      project: selectedProject || undefined,
      workType: selectedWorkType || undefined,
      page: currentPage,
      limit: pageSize,
    }),
    enabled: reportType === 'candidate-reports' && activeCandidateReportTab === 'work-type',
    staleTime: 5 * 60 * 1000,
    retry: 3,
    retryDelay: 1000,
  });

  // Job Reports Query - by project
  const jobReportsByProjectQuery = useQuery({
    queryKey: ['job-reports', 'by-project', searchQuery, selectedProject, selectedStatus, currentPage, pageSize],
    queryFn: () => fetchJobReports({
      type: 'by-project',
      search: searchQuery || undefined,
      project: selectedProject || undefined,
      role: selectedField !== 'all' ? selectedField : undefined,
      status: selectedStatus || undefined,
      page: currentPage,
      limit: pageSize,
    }),
    enabled: reportType === 'job-reports' && activeJobReportTab === 'by-project',
    staleTime: 5 * 60 * 1000,
    retry: 3,
    retryDelay: 1000,
  });

  // Job Reports Query - by role
  const jobReportsByRoleQuery = useQuery({
    queryKey: ['job-reports', 'by-role', searchQuery, selectedProject, selectedStatus, currentPage, pageSize],
    queryFn: () => fetchJobReports({
      type: 'by-role',
      search: searchQuery || undefined,
      project: selectedProject || undefined,
      role: selectedField !== 'all' ? selectedField : undefined,
      status: selectedStatus || undefined,
      page: currentPage,
      limit: pageSize,
    }),
    enabled: reportType === 'job-reports' && activeJobReportTab === 'by-role',
    staleTime: 5 * 60 * 1000,
    retry: 3,
    retryDelay: 1000,
  });

  // Handle clear all filters
  const handleClearAll = () => {
    setSearchQuery('');
    setSelectedField('all');
    setSelectedProject('');
    setSelectedStatus('');
    setSelectedWorkType('');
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

  // Render Candidate Reports by Role with proper columns
  const renderCandidateReportsByRole = () => {
    const { isLoading, error, data, isError } = candidateReportsByRoleQuery;
    
    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          <span>Loading candidate reports by role...</span>
        </div>
      );
    }

    if (isError || error) {
      return (
        <div className="text-center py-8">
          <p className="text-red-600 mb-2">Error loading reports</p>
          <p className="text-sm text-gray-600 mb-4">{error?.message || 'Unknown error occurred'}</p>
          <Button onClick={() => candidateReportsByRoleQuery.refetch()}>Retry</Button>
        </div>
      );
    }

    if (!data?.data?.results || data.data.results.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500">
          <p>No data available</p>
          <p className="text-sm mt-2">Response: {JSON.stringify(data, null, 2)}</p>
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
                       <TableHead className="font-semibold text-foreground px-4 py-3">Full Name</TableHead>
                       <TableHead className="font-semibold text-foreground px-4 py-3">Job Role</TableHead>
                       <TableHead className="font-semibold text-foreground px-4 py-3">Project</TableHead>
                       <TableHead className="font-semibold text-foreground px-4 py-3">Country</TableHead>
                     </TableRow>
                   </TableHeader>
                   <TableBody>
                     {results.map((candidate: any, index: number) => (
                       <TableRow 
                         key={index} 
                         className={cn(
                           "hover:bg-muted/50 transition-colors",
                           index % 2 === 0 ? "bg-muted/20" : "bg-background"
                         )}
                       >
                         <TableCell className="text-gray-600 px-4 py-2">
                           {candidate.firstName && candidate.lastName 
                             ? `${candidate.firstName} ${candidate.lastName}` 
                             : candidate.fullName || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                           {candidate.applications?.[0]?.job?.jobRole?.name || candidate.jobRole || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                           {candidate.applications?.[0]?.job?.project?.name || candidate.project || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                           {candidate.applications?.[0]?.job?.country?.name || candidate.country || 'N/A'}
                         </TableCell>
                       </TableRow>
                     ))}
                   </TableBody>
                 </Table>
               </div>
             </div>
             {renderPagination(data.data)}
           </>
         );
  };

  // Render Candidate Reports Work Type with proper columns
  const renderCandidateReportsWorkType = () => {
    const { isLoading, error, data, isError } = candidateReportsWorkTypeQuery;
    
    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          <span>Loading work type distribution...</span>
        </div>
      );
    }

    if (isError || error) {
      return (
        <div className="text-center py-8">
          <p className="text-red-600 mb-2">Error loading reports</p>
          <p className="text-sm text-gray-600 mb-4">{error?.message || 'Unknown error occurred'}</p>
          <Button onClick={() => candidateReportsWorkTypeQuery.refetch()}>Retry</Button>
        </div>
      );
    }

    if (!data?.data?.results || data.data.results.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500">
          <p>No data available</p>
          <p className="text-sm mt-2">Response: {JSON.stringify(data, null, 2)}</p>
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
                       <TableHead className="font-semibold text-foreground px-4 py-3">Full Name</TableHead>
                       <TableHead className="font-semibold text-foreground px-4 py-3">Email</TableHead>
                       <TableHead className="font-semibold text-foreground px-4 py-3">Job Type</TableHead>
                       <TableHead className="font-semibold text-foreground px-4 py-3">Project</TableHead>
                       <TableHead className="font-semibold text-foreground px-4 py-3">Job Status</TableHead>
                     </TableRow>
                   </TableHeader>
                   <TableBody>
                     {results.map((candidate: any, index: number) => (
                       <TableRow 
                         key={index} 
                         className={cn(
                           "hover:bg-muted/50 transition-colors",
                           index % 2 === 0 ? "bg-muted/20" : "bg-background"
                         )}
                       >
                         <TableCell className="text-gray-600 px-4 py-2">
                           {candidate.firstName && candidate.lastName 
                             ? `${candidate.firstName} ${candidate.lastName}` 
                             : candidate.fullName || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">{candidate.email || 'N/A'}</TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                           {candidate.applications?.[0]?.job?.jobType?.name || candidate.jobType || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                           {candidate.applications?.[0]?.job?.project?.name || candidate.project || 'N/A'}
                         </TableCell>
                         <TableCell className="px-4 py-2">
                           <Badge variant="outline" className="border-primary/20 text-primary">
                             {candidate.applications?.[0]?.job?.currentStatus?.status || candidate.jobStatus || 'N/A'}
                           </Badge>
                         </TableCell>
                       </TableRow>
                     ))}
                   </TableBody>
                 </Table>
               </div>
             </div>
             {renderPagination(data.data)}
           </>
         );
  };

  // Render Job Reports by Project with proper columns
  const renderJobReportsByProject = () => {
    const { isLoading, error, data, isError } = jobReportsByProjectQuery;
    
    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          <span>Loading job reports by project...</span>
        </div>
      );
    }

    if (isError || error) {
      return (
        <div className="text-center py-8">
          <p className="text-red-600 mb-2">Error loading reports</p>
          <p className="text-sm text-gray-600 mb-4">{error?.message || 'Unknown error occurred'}</p>
          <Button onClick={() => jobReportsByProjectQuery.refetch()}>Retry</Button>
        </div>
      );
    }

    if (!data?.data?.results || data.data.results.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500">
          <p>No data available</p>
          <p className="text-sm mt-2">Response: {JSON.stringify(data, null, 2)}</p>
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
                       <TableHead className="font-semibold text-foreground px-4 py-3">Project</TableHead>
                       <TableHead className="font-semibold text-foreground px-4 py-3">Job Role</TableHead>
                       <TableHead className="font-semibold text-foreground px-4 py-3">Total Applied</TableHead>
                       <TableHead className="font-semibold text-foreground px-4 py-3">Country</TableHead>
                       <TableHead className="font-semibold text-foreground px-4 py-3">Status</TableHead>
                       <TableHead className="font-semibold text-foreground px-4 py-3">Job Type</TableHead>
                     </TableRow>
                   </TableHeader>
                   <TableBody>
                     {results.map((job: any, index: number) => (
                       <TableRow 
                         key={index} 
                         className={cn(
                           "hover:bg-muted/50 transition-colors",
                           index % 2 === 0 ? "bg-muted/20" : "bg-background"
                         )}
                       >
                         <TableCell className="text-gray-600 px-4 py-2">
                           {job.project?.name || job.project || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                           {job.jobRole?.name || job.jobRole || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                           {job.totalApplications || job.applications?.length || 0}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                           {job.country?.name || job.country || 'N/A'}
                         </TableCell>
                         <TableCell className="px-4 py-2">
                           <Badge variant="outline" className="border-primary/20 text-primary">
                             {job.currentStatus?.status || job.status || 'N/A'}
                           </Badge>
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                           {job.jobType?.name || job.jobType || 'N/A'}
                         </TableCell>
                       </TableRow>
                     ))}
                   </TableBody>
                 </Table>
               </div>
             </div>
             {renderPagination(data.data)}
           </>
         );
  };

  // Render Job Reports by Role with proper columns
  const renderJobReportsByRole = () => {
    const { isLoading, error, data, isError } = jobReportsByRoleQuery;
    
    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          <span>Loading job reports by role...</span>
        </div>
      );
    }

    if (isError || error) {
      return (
        <div className="text-center py-8">
          <p className="text-red-600 mb-2">Error loading reports</p>
          <p className="text-sm text-gray-600 mb-4">{error?.message || 'Unknown error occurred'}</p>
          <Button onClick={() => jobReportsByRoleQuery.refetch()}>Retry</Button>
        </div>
      );
    }

    if (!data?.data?.results || data.data.results.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500">
          <p>No data available</p>
          <p className="text-sm mt-2">Response: {JSON.stringify(data, null, 2)}</p>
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
                       <TableHead className="font-semibold text-foreground px-4 py-3">Project</TableHead>
                       <TableHead className="font-semibold text-foreground px-4 py-3">Job Type</TableHead>
                       <TableHead className="font-semibold text-foreground px-4 py-3">Employment Type</TableHead>
                       <TableHead className="font-semibold text-foreground px-4 py-3">Job Status</TableHead>
                     </TableRow>
                   </TableHeader>
                   <TableBody>
                     {results.map((job: any, index: number) => (
                       <TableRow 
                         key={index} 
                         className={cn(
                           "hover:bg-muted/50 transition-colors",
                           index % 2 === 0 ? "bg-muted/20" : "bg-background"
                         )}
                       >
                         <TableCell className="text-gray-600 px-4 py-2">
                           {job.jobRole?.name || job.jobRole || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                           {job.project?.name || job.project || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                           {job.jobType?.name || job.jobType || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                           {job.employmentType?.name || job.employmentType || 'N/A'}
                         </TableCell>
                         <TableCell className="px-4 py-2">
                           <Badge variant="outline" className="border-primary/20 text-primary">
                             {job.currentStatus?.status || job.jobStatus || 'N/A'}
                           </Badge>
                         </TableCell>
                       </TableRow>
                     ))}
                   </TableBody>
                 </Table>
               </div>
             </div>
             {renderPagination(data.data)}
           </>
         );
  };

     // Render Candidate Evaluation Summary with dummy data
   const renderCandidateEvaluationSummary = () => {
     // Dummy data for candidate evaluation summary
     const evaluationData = [
       {
         candidateId: "C001",
         candidateName: "John Smith",
         email: "john.smith@email.com",
         evaluationScore: 85,
         status: "Pass",
         jobRole: "Senior Software Developer",
         project: "EZCorp",
         testDate: "2025-09-01",
         skills: ["JavaScript", "React", "Node.js"],
         experience: "5 years"
       },
       {
         candidateId: "C002",
         candidateName: "Sarah Johnson",
         email: "sarah.johnson@email.com",
         evaluationScore: 92,
         status: "Pass",
         jobRole: "Engineering Manager",
         project: "JCP",
         testDate: "2025-09-02",
         skills: ["Leadership", "Agile", "System Design"],
         experience: "8 years"
       },
       {
         candidateId: "C003",
         candidateName: "Mike Chen",
         email: "mike.chen@email.com",
         evaluationScore: 78,
         status: "Fail",
         jobRole: "Software Developer",
         project: "EZCorp",
         testDate: "2025-09-01",
         skills: ["Python", "Django", "SQL"],
         experience: "3 years"
       },
       {
         candidateId: "C004",
         candidateName: "Emily Davis",
         email: "emily.davis@email.com",
         evaluationScore: 88,
         status: "Pass",
         jobRole: "Senior Software Developer",
         project: "Tonic",
         testDate: "2025-09-03",
         skills: ["Java", "Spring", "Microservices"],
         experience: "6 years"
       },
       {
         candidateId: "C005",
         candidateName: "Alex Rodriguez",
         email: "alex.rodriguez@email.com",
         evaluationScore: 95,
         status: "Pass",
         jobRole: "Engineering Manager",
         project: "EZCorp",
         testDate: "2025-09-02",
         skills: ["Architecture", "DevOps", "Team Leadership"],
         experience: "10 years"
       }
     ];

     return (
       <>
         <div className="rounded-lg border border-border bg-card shadow-sm">
           <div className="overflow-hidden">
             <Table>
               <TableHeader className="sticky top-0 bg-green-100 backdrop-blur-sm border-b border-border shadow-sm">
                 <TableRow className="hover:bg-transparent">
                   <TableHead className="font-semibold text-foreground px-4 py-3">Full Name</TableHead>
                   <TableHead className="font-semibold text-foreground px-4 py-3">Email</TableHead>
                   <TableHead className="font-semibold text-foreground px-4 py-3">Evaluation Score</TableHead>
                   <TableHead className="font-semibold text-foreground px-4 py-3">Job Role</TableHead>
                   <TableHead className="font-semibold text-foreground px-4 py-3">Status</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                 {evaluationData.map((candidate, index) => (
                   <TableRow 
                     key={index} 
                     className={cn(
                       "hover:bg-muted/50 transition-colors",
                       index % 2 === 0 ? "bg-muted/20" : "bg-background"
                     )}
                   >
                     <TableCell className="text-gray-600 px-4 py-2">{candidate.candidateName}</TableCell>
                     <TableCell className="text-gray-600 px-4 py-2">{candidate.email}</TableCell>
                     <TableCell className="px-4 py-2">
                       <div className="flex items-center gap-2">
                         <span className="text-gray-600">{candidate.evaluationScore}%</span>
                         <div className="w-16 bg-gray-200 rounded-full h-2">
                           <div 
                             className={`h-2 rounded-full ${
                               candidate.evaluationScore >= 90 ? 'bg-green-500' :
                               candidate.evaluationScore >= 80 ? 'bg-blue-500' :
                               candidate.evaluationScore >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                             }`}
                             style={{ width: `${candidate.evaluationScore}%` }}
                           />
                         </div>
                       </div>
                     </TableCell>
                     <TableCell className="text-gray-600 px-4 py-2">{candidate.jobRole}</TableCell>
                     <TableCell className="px-4 py-2">
                       <Badge variant={candidate.status === "Pass" ? "default" : "destructive"}>
                         {candidate.status}
                       </Badge>
                     </TableCell>
                   </TableRow>
                 ))}
               </TableBody>
             </Table>
           </div>
         </div>
       </>
     );
   };

   // Render Pass vs Fail Report with dummy data
   const renderPassFailReport = () => {
     // Dummy data for pass vs fail report
     const passFailData = [
       {
         candidateId: "C001",
         fullName: "John Smith",
         testScore: 85,
         status: "Pass",
         jobId: "J001",
         jobRole: "Senior Software Developer",
         jobTitle: "Senior Software Developer",
         testReportUrl: "https://example.com/reports/candidate-c001-test-report.pdf"
       },
       {
         candidateId: "C002",
         fullName: "Sarah Johnson",
         testScore: 92,
         status: "Pass",
         jobId: "J002",
         jobRole: "Engineering Manager",
         jobTitle: "Engineering Manager",
         testReportUrl: "https://example.com/reports/candidate-c002-test-report.pdf"
       },
       {
         candidateId: "C003",
         fullName: "Mike Chen",
         testScore: 78,
         status: "Fail",
         jobId: "J003",
         jobRole: "Software Developer",
         jobTitle: "Software Developer",
         testReportUrl: "https://example.com/reports/candidate-c003-test-report.pdf"
       },
       {
         candidateId: "C004",
         fullName: "Emily Davis",
         testScore: 88,
         status: "Pass",
         jobId: "J004",
         jobRole: "Senior Software Developer",
         jobTitle: "Senior Software Developer",
         testReportUrl: "https://example.com/reports/candidate-c004-test-report.pdf"
       },
       {
         candidateId: "C005",
         fullName: "Alex Rodriguez",
         testScore: 95,
         status: "Pass",
         jobId: "J005",
         jobRole: "Engineering Manager",
         jobTitle: "Engineering Manager",
         testReportUrl: "https://example.com/reports/candidate-c005-test-report.pdf"
       }
     ];

     return (
       <>
         <div className="rounded-lg border border-border bg-card shadow-sm">
           <div className="overflow-hidden">
             <Table>
               <TableHeader className="sticky top-0 bg-green-100 backdrop-blur-sm border-b border-border shadow-sm">
                 <TableRow className="hover:bg-transparent">
                   <TableHead className="font-semibold text-foreground px-4 py-3">Full Name</TableHead>
                   <TableHead className="font-semibold text-foreground px-4 py-3">Job Role</TableHead>
                   <TableHead className="font-semibold text-foreground px-4 py-3">Test Score</TableHead>
                   <TableHead className="font-semibold text-foreground px-4 py-3">Status</TableHead>
                   <TableHead className="font-semibold text-foreground px-4 py-3">Test Reports</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                 {passFailData.map((candidate, index) => (
                   <TableRow 
                     key={index} 
                     className={cn(
                       "hover:bg-muted/50 transition-colors",
                       index % 2 === 0 ? "bg-muted/20" : "bg-background"
                     )}
                   >
                     <TableCell className="text-gray-600 px-4 py-2">{candidate.fullName}</TableCell>
                     <TableCell className="text-gray-600 px-4 py-2">{candidate.jobRole}</TableCell>
                     <TableCell className="px-4 py-2">
                       <div className="flex items-center gap-2">
                         <span className="text-gray-600">{candidate.testScore}%</span>
                         <div className="w-16 bg-gray-200 rounded-full h-2">
                           <div 
                             className={`h-2 rounded-full ${
                               candidate.testScore >= 90 ? 'bg-green-500' :
                               candidate.testScore >= 80 ? 'bg-blue-500' :
                               candidate.testScore >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                             }`}
                             style={{ width: `${candidate.testScore}%` }}
                           />
                         </div>
                       </div>
                     </TableCell>
                     <TableCell className="px-4 py-2">
                       <Badge variant={candidate.status === "Pass" ? "default" : "destructive"}>
                         {candidate.status}
                       </Badge>
                     </TableCell>
                     <TableCell className="px-4 py-2">
                       <Button
                         variant="outline"
                         size="sm"
                         onClick={() => window.open(candidate.testReportUrl, '_blank')}
                         className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                       >
                         View Report
                       </Button>
                     </TableCell>
                   </TableRow>
                 ))}
               </TableBody>
             </Table>
           </div>
         </div>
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
               <CardTitle className="flex items-center gap-2 text-foreground">
                 <FileText className="h-5 w-5 text-primary" />
                 Job Reports
               </CardTitle>
             </CardHeader>
             <CardContent className="p-6">
              <Tabs value={activeJobReportTab} onValueChange={setActiveJobReportTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger 
                    value="by-project"
                    className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:font-semibold hover:bg-green-100 hover:text-green-800"
                  >
                    By Project
                  </TabsTrigger>
                  <TabsTrigger 
                    value="by-role"
                    className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:font-semibold hover:bg-green-100 hover:text-green-800"
                  >
                    By Job Role
                  </TabsTrigger>
                </TabsList>

                {/* Jobs by Project Tab */}
                <TabsContent value="by-project" className="mt-6">
                  {renderJobReportsByProject()}
                </TabsContent>

                {/* Jobs by Role Tab */}
                <TabsContent value="by-role" className="mt-6">
                  {renderJobReportsByRole()}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        );

             case 'candidate-reports':
         return (
           <Card className="w-full border-border bg-card shadow-sm">
             <CardHeader className="border-b border-border">
               <CardTitle className="flex items-center gap-2 text-foreground">
                 <Users className="h-5 w-5 text-primary" />
                 Candidate Reports
               </CardTitle>
             </CardHeader>
             <CardContent className="p-6">
               <Tabs value={activeCandidateReportTab} onValueChange={setActiveCandidateReportTab} className="w-full">
                 <TabsList className="grid w-full grid-cols-2">
                   <TabsTrigger 
                     value="by-job-role"
                     className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:font-semibold hover:bg-green-100 hover:text-green-800"
                   >
                     By Job Role
                   </TabsTrigger>
                   <TabsTrigger 
                     value="work-type"
                     className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:font-semibold hover:bg-green-100 hover:text-green-800"
                   >
                     Work Type
                   </TabsTrigger>
                 </TabsList>

                 {/* Candidates by Job Role Tab */}
                 <TabsContent value="by-job-role" className="mt-6">
                   {renderCandidateReportsByRole()}
                 </TabsContent>

                 {/* Work Type Distribution Tab */}
                 <TabsContent value="work-type" className="mt-6">
                   {renderCandidateReportsWorkType()}
                 </TabsContent>
               </Tabs>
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
               <Tabs value={activeCandidateScoreTab} onValueChange={setActiveCandidateScoreTab} className="w-full">
                 <TabsList className="grid w-full grid-cols-2">
                   <TabsTrigger 
                     value="evaluation-summary"
                     className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:font-semibold hover:bg-green-100 hover:text-green-800"
                   >
                     Evaluation Summary
                   </TabsTrigger>
                   <TabsTrigger 
                     value="pass-fail"
                     className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:font-semibold hover:bg-green-100 hover:text-green-800"
                   >
                     Pass vs Fail Report
                   </TabsTrigger>
                 </TabsList>

                 {/* Candidate Evaluation Summary Tab */}
                 <TabsContent value="evaluation-summary" className="mt-6">
                   {renderCandidateEvaluationSummary()}
                 </TabsContent>

                 {/* Pass vs Fail Report Tab */}
                 <TabsContent value="pass-fail" className="mt-6">
                   {renderPassFailReport()}
                 </TabsContent>
               </Tabs>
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
             <Card className="border-border bg-card shadow-sm">
               <CardHeader className="border-b border-border">
                 <CardTitle className="flex items-center gap-2 text-foreground">
                   <Search className="h-5 w-5 text-primary" />
                   Search & Filters
                 </CardTitle>
               </CardHeader>
               <CardContent className="space-y-4 p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
            </div>
            <Select value={selectedField} onValueChange={setSelectedField}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Search Field" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Fields</SelectItem>
                <SelectItem value="jobRole">Job Role</SelectItem>
                <SelectItem value="project">Project</SelectItem>
                <SelectItem value="status">Status</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center gap-2 bg-primary text-primary-foreground border-primary hover:bg-primary/90"
            >
              <Filter className="h-4 w-4" />
              {showAdvanced ? 'Hide' : 'Show'} Advanced
            </Button>
            <Button 
              variant="outline" 
              onClick={handleClearAll}
              className="bg-primary text-primary-foreground border-primary hover:bg-primary/90"
            >
              Clear All
            </Button>
          </div>

          {showAdvanced && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t">
              <Select value={selectedProject} onValueChange={setSelectedProject}>
                <SelectTrigger>
                  <SelectValue placeholder="Project" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Projects</SelectItem>
                  <SelectItem value="EZCorp">EZCorp</SelectItem>
                  <SelectItem value="JCP">JCP</SelectItem>
                  <SelectItem value="Tonic">Tonic</SelectItem>
                </SelectContent>
              </Select>

              {reportType === 'job-reports' && (
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Statuses</SelectItem>
                    <SelectItem value="OPEN">Open</SelectItem>
                    <SelectItem value="DRAFT">Draft</SelectItem>
                    <SelectItem value="CLOSED">Closed</SelectItem>
                  </SelectContent>
                </Select>
              )}

              {(reportType === 'candidate-reports') && (
                <Select value={selectedWorkType} onValueChange={setSelectedWorkType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Work Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Work Types</SelectItem>
                    <SelectItem value="Hybrid">Hybrid</SelectItem>
                    <SelectItem value="Remote">Remote</SelectItem>
                    <SelectItem value="OnSite">OnSite</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reports Content */}
      {renderContent()}

    </div>
  );
}

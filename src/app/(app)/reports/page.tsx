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

import { Search, Users, FileText, TrendingUp, Loader2, ChevronLeft, ChevronRight, Download, X, ChevronDown, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';
import { api, getBaseUrl } from '@/lib/api';

import { jobsMetaAPI } from '@/lib/api-services';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput } from "@/components/ui/command";
import { Checkbox } from "@/components/ui/checkbox";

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
  totalPositions: number;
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

  totalApplied: number;
  applications: Array<{
    id: string;
    status: string;
    currentStatus: {
      id: string;
      status: string;
      createdAt: string;
    };
    testLink: string | null;
    testSentAt: string | null;
    testCompletedAt: string | null;
    createdAt: string;
    updatedAt: string;
    job: {
      id: string;
      jobId: string;
      description: string | null;
      jobSummary: string;
      isTestRequired: boolean;
      jobRole: {
        id: string;
        name: string;
      };
      customer: {
        id: string;
        name: string;
        projects: Array<{
          id: string;
          name: string;
        }>;
      };
      jobType: {
        id: string;
        name: string;
      };
      country: {
        id: string;
        name: string;
        currency: string;
        currencySymbol: string;
      };
      employmentType: {
        id: string;
        name: string;
      };
      workingCondition: any;
      currentStatus: {
        status: string;
      };
      salary: {
        minSalary: number | null;
        maxSalary: number | null;
        workingConditionNote: string | null;
      };
    };
    testReports: any[];
  }>;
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


interface Project {
  id: string;
  name: string;
}

interface Customer {
  id: string;
  name: string;
}

// Candidate Test Report interfaces
interface CandidateTestReport {
  candidateTestReportId: string;
  candidateJobId: string;
  fullName: string;
  email: string;
  jobRole: {
    id: string;
    name: string;
  };
  customer: {
    id: string;
    name: string;
  };
  testTaken: boolean;
  status: string;
  testStatus: string;
  score: number | null;
  pdfReportUrl: string | null;
  reportData: {
    score: number | null;
    maxScore: number | null;
    pdfReport: string | null;
    htmlReport: string | null;
    percentile: number | null;
    performance: string | null;
  };
  createdAt: string;
  updatedAt: string;
}

interface CandidateTestReportResponse {
  success: boolean;
  data: {
    page: number;
    totalPages: number;
    totalItems: number;
    pageSize: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
    reports: CandidateTestReport[];
  };
  message: string;
  error: Record<string, unknown>;
}

// Helper function to format status display
const formatStatus = (status: string | undefined): string => {
  if (!status) return 'N/A';
  return status.replace(/_/g, ' ');
};

// Helper function to convert status format
const convertStatusFormat = (statuses: string[]): string[] => {
  return statuses.map(status => status.replace(/\s+/g, '_'));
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

  customerIds?: string[];
  statuses?: string[];
  projectIds?: string[];
  workTypeIds?: string[];
  jobRoleIds?: string[];
  countryIds?: string[];
  employmentTypeIds?: string[];
  qualificationIds?: string[];
  skillIds?: string[];
  skillLevelIds?: string[];
  minSalary?: number;
  maxSalary?: number;
  isTestRequired?: boolean | null;
}): Promise<CandidateReportResponse> => {

  const requestBody = {
    page: params.page,
    limit: params.limit,
    search: params.search || '',
    customerIds: params.customerIds || [],
    statuses: params.statuses ? convertStatusFormat(params.statuses) : [],
    projectIds: params.projectIds || [],
    workTypeIds: params.workTypeIds || [],
    jobRoleIds: params.jobRoleIds || [],
    countryIds: params.countryIds || [],
    employmentTypeIds: params.employmentTypeIds || [],
    qualificationIds: params.qualificationIds || [],
    skillIds: params.skillIds || [],
    skillLevelIds: params.skillLevelIds || [],
    minSalary: params.minSalary || null,
    maxSalary: params.maxSalary || null,
    isTestRequired: params.isTestRequired
  };
  
  try {
    const data = await api.post<CandidateReportResponse>('/api/reports/candidates', requestBody);
    return data;
  } catch (error) {

    console.error('Candidate Reports API Error:', error);
    throw error;
  }
};

const fetchJobReports = async (params: {
  search?: string;
  page: number;
  limit: number;

  jobRoleIds?: string[];
  customerIds?: string[];
  jobTypeIds?: string[];
  statuses?: string[];
  projectIds?: string[];
  workingConditionIds?: string[];
  qualificationIds?: string[];
  skillIds?: string[];
  skillLevelIds?: string[];
}): Promise<JobReportResponse> => {

  const requestBody = {
    page: params.page,
    limit: params.limit,
    search: params.search || '',
    jobRoleIds: params.jobRoleIds || [],
    customerIds: params.customerIds || [],
    jobTypeIds: params.jobTypeIds || [],
    statuses: params.statuses || [],
    projectIds: params.projectIds || [],
    workingConditionIds: params.workingConditionIds || [],
    qualificationIds: params.qualificationIds || [],
    skillIds: params.skillIds || [],
    skillLevelIds: params.skillLevelIds || []
  };
  
  try {
    const data = await api.post<JobReportResponse>('/api/reports/jobs', requestBody);
    return data;
  } catch (error) {

    console.error('Job Reports API Error:', error);
    throw error;
  }
};

export default function ReportsPage() {
  const searchParams = useSearchParams();
  const reportType = searchParams.get('type') || 'job-reports';
  // State for search and filters
  const [searchQuery, setSearchQuery] = useState('');

  
  // Filter states for Job Reports
  const [jobRoleFilter, setJobRoleFilter] = useState<string[]>([]);
  const [customerFilter, setCustomerFilter] = useState<string[]>([]);
  const [jobTypeFilter, setJobTypeFilter] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [projectFilter, setProjectFilter] = useState<string[]>([]);
  const [workingConditionFilter, setWorkingConditionFilter] = useState<string[]>([]);
  const [qualificationFilter, setQualificationFilter] = useState<string[]>([]);
  const [skillFilter, setSkillFilter] = useState<string[]>([]);
  const [skillLevelFilter, setSkillLevelFilter] = useState<string[]>([]);
  
  // Filter states for Candidate Reports
  const [candidateCustomerFilter, setCandidateCustomerFilter] = useState<string[]>([]);
  const [candidateStatusFilter, setCandidateStatusFilter] = useState<string[]>([]);
  const [candidateProjectFilter, setCandidateProjectFilter] = useState<string[]>([]);
  const [candidateWorkTypeFilter, setCandidateWorkTypeFilter] = useState<string[]>([]);
  
  // Filter states for Candidate Score Reports
  const [scoreJobRoleFilter, setScoreJobRoleFilter] = useState<string[]>([]);
  const [scoreCustomerFilter, setScoreCustomerFilter] = useState<string[]>([]);
  const [scoreStatusFilter, setScoreStatusFilter] = useState<string[]>([]);
  const [scoreTestStatusFilter, setScoreTestStatusFilter] = useState<string[]>([]);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  
  // Export state
  const [isExporting, setIsExporting] = useState(false);
  const [isJobExporting, setIsJobExporting] = useState(false);
  const [isEvaluationExporting, setIsEvaluationExporting] = useState(false);

  // Removed candidate score toggle state - using single table now

  // Client-side only state to prevent hydration mismatch
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, [reportType]);


  // Fetch metadata for filters
  const { data: jobRolesResponse } = useQuery({
    queryKey: ["job-roles"],
    queryFn: () => jobsMetaAPI.getJobRoles(),
  });


  const { data: customersResponse } = useQuery({
    queryKey: ["customers"],
    queryFn: () => jobsMetaAPI.getCustomers(),
  });


  const { data: jobTypesResponse } = useQuery({
    queryKey: ["jobTypes"],
    queryFn: () => jobsMetaAPI.getJobTypes(),
  });

  const { data: workingConditionsResponse } = useQuery({
    queryKey: ["working-conditions"],
    queryFn: () => jobsMetaAPI.getWorkingConditions(),
  });

  const { data: qualificationsResponse } = useQuery({
    queryKey: ["qualifications"],
    queryFn: () => jobsMetaAPI.getQualifications(),
  });

  const { data: skillsResponse } = useQuery({
    queryKey: ["skills"],
    queryFn: () => jobsMetaAPI.getSkills(),
  });

  const { data: skillLevelsResponse } = useQuery({
    queryKey: ["skill-levels"],
    queryFn: () => jobsMetaAPI.getSkillLevels(),
  });

  const { data: jobStatusesResponse } = useQuery({
    queryKey: ["job-statuses"],
    queryFn: () => jobsMetaAPI.getJobStatuses(),
  });

  const { data: testStatusesResponse } = useQuery({
    queryKey: ["test-statuses"],
    queryFn: () => jobsMetaAPI.getTestStatuses(),
  });

  // Extract data from responses with proper type handling
  const jobRoles: any[] = (() => {
    const data = jobRolesResponse?.data;
    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data)) return data;
    return [];
  })();
    
    
  const customers: any[] = (() => {
    const data = customersResponse?.data;
    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data)) return data;
    return [];
  })();
    
    
  const jobTypes: any[] = (() => {
    const data = jobTypesResponse?.data as any;
    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data)) return data;
    return [];
  })();

  const jobStatuses: any[] = (() => {
    const data = jobStatusesResponse?.data;
    if (Array.isArray(data)) return data;
    return [];
  })();

  const testStatuses: any[] = (() => {
    const data = testStatusesResponse?.data;
    if (Array.isArray(data)) return data;
    return [];
  })();

  const { data: projectsResponse } = useQuery({
    queryKey: ["projects"],
    queryFn: () => jobsMetaAPI.getProjects(),
  });

  const projects: any[] = (() => {
    const data = (projectsResponse as any)?.data;
    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data)) return data;
    return [];
  })();

  const workingConditions: any[] = (() => {
    const data = workingConditionsResponse;
    if (Array.isArray(data)) return data;
    return [];
  })();

  const qualifications: any[] = (() => {
    const data = qualificationsResponse;
    if (Array.isArray(data)) return data;
    return [];
  })();

  const skills: any[] = (() => {
    const data = skillsResponse;
    if (Array.isArray(data)) return data;
    return [];
  })();

  const skillLevels: any[] = (() => {
    const data = skillLevelsResponse;
    if (Array.isArray(data)) return data;
    return [];
  })();

  // Auto-fetch data when switching to specific tabs
  useEffect(() => {
    if (isClient) {
      
      // Reset pagination when switching tabs
      setCurrentPage(1);
    }
  }, [reportType, isClient]);

  // Candidate Reports Query
  const candidateReportsQuery = useQuery({

    queryKey: ['candidate-reports', searchQuery, currentPage, pageSize, candidateCustomerFilter, candidateStatusFilter, candidateProjectFilter, candidateWorkTypeFilter],
    queryFn: () => fetchCandidateReports({
      search: searchQuery || undefined,
      page: currentPage,
      limit: pageSize,

      customerIds: candidateCustomerFilter.length > 0 ? candidateCustomerFilter : undefined,
      statuses: candidateStatusFilter.length > 0 ? candidateStatusFilter : undefined,
      projectIds: candidateProjectFilter.length > 0 ? candidateProjectFilter : undefined,
      workTypeIds: candidateWorkTypeFilter.length > 0 ? candidateWorkTypeFilter : undefined,
    }),
    enabled: reportType === 'candidate-reports',
    staleTime: 5 * 60 * 1000,
    retry: 3,
    retryDelay: 1000,
  });

  // Job Reports Query
  const jobReportsQuery = useQuery({

    queryKey: ['job-reports', searchQuery, currentPage, pageSize, jobRoleFilter, customerFilter, jobTypeFilter, statusFilter, projectFilter, workingConditionFilter, qualificationFilter, skillFilter, skillLevelFilter],
    queryFn: () => fetchJobReports({
      search: searchQuery || undefined,
      page: currentPage,
      limit: pageSize,

      jobRoleIds: jobRoleFilter.length > 0 ? jobRoleFilter : undefined,
      customerIds: customerFilter.length > 0 ? customerFilter : undefined,
      jobTypeIds: jobTypeFilter.length > 0 ? jobTypeFilter : undefined,
      statuses: statusFilter.length > 0 ? statusFilter : undefined,
      projectIds: projectFilter.length > 0 ? projectFilter : undefined,
      workingConditionIds: workingConditionFilter.length > 0 ? workingConditionFilter : undefined,
      qualificationIds: qualificationFilter.length > 0 ? qualificationFilter : undefined,
      skillIds: skillFilter.length > 0 ? skillFilter : undefined,
      skillLevelIds: skillLevelFilter.length > 0 ? skillLevelFilter : undefined,
    }),
    enabled: reportType === 'job-reports',
    staleTime: 5 * 60 * 1000,
    retry: 3,
    retryDelay: 1000,
  });


  // Candidate Test Reports Query
  const candidateTestReportsQuery = useQuery({
    queryKey: ['candidate-test-reports', searchQuery, currentPage, pageSize, scoreJobRoleFilter, scoreCustomerFilter, scoreTestStatusFilter, scoreStatusFilter],
    queryFn: async () => {
      
      // Use POST request with request body as per your API example
      const convertStatusFormat = (statuses: string[]): string[] => {
        return statuses.map(status => status.replace(/\s+/g, '_'));
      };
      const requestBody = {
        page: currentPage,
        limit: pageSize,
        search: searchQuery || '',
        jobRoleIds: scoreJobRoleFilter.length > 0 ? scoreJobRoleFilter : [],
        customerIds: scoreCustomerFilter.length > 0 ? scoreCustomerFilter : [],
        testStatuses: scoreTestStatusFilter.length > 0 ? convertStatusFormat(scoreTestStatusFilter) : [],
        statuses: scoreStatusFilter.length > 0 ? scoreStatusFilter : [],
        passes: '',
      };
      
      
      try {
        const response = await api.post<{
          success: boolean;
          data: {
            page: number;
            totalPages: number;
            totalItems: number;
            pageSize: number;
            hasNextPage: boolean;
            hasPrevPage: boolean;
            reports: Array<{
              candidateTestReportId: string;
              candidateJobId: string;
              fullName: string;
              email: string;
              jobRole: {
                id: string;
                name: string;
              };
              customer: {
                id: string;
                name: string;
              };
              testTaken: boolean;
              status: string;
              testStatus: string;
              score: number | null;
              pdfReportUrl: string | null;
              reportData: {
                score: number | null;
                maxScore: number | null;
                pdfReport: string | null;
                htmlReport: string | null;
                percentile: number | null;
                performance: string | null;
              };
              createdAt: string;
              updatedAt: string;
            }>;
          };
          message: string;
          error: Record<string, unknown>;
        }>('/api/reports/candidate-test/', requestBody);
        
        return response;
      } catch (error) {
        console.error('Error fetching candidate test reports:', error);
        throw error;
      }
    },
    enabled: reportType === 'candidate-score',
    staleTime: 5 * 60 * 1000,
    retry: 3,
    retryDelay: 1000,
  });

  // Handle clear all filters
  const handleClearAll = () => {
    setSearchQuery('');
    setCurrentPage(1);

    
    // Clear Job Reports filters
    setJobRoleFilter([]);
    setCustomerFilter([]);
    setJobTypeFilter([]);
    setStatusFilter([]);
    setProjectFilter([]);
    setWorkingConditionFilter([]);
    setQualificationFilter([]);
    setSkillFilter([]);
    setSkillLevelFilter([]);
    
    // Clear Candidate Reports filters
    setCandidateCustomerFilter([]);
    setCandidateStatusFilter([]);
    setCandidateProjectFilter([]);
    setCandidateWorkTypeFilter([]);
    
    // Clear Candidate Score Reports filters
    setScoreJobRoleFilter([]);
    setScoreCustomerFilter([]);
    setScoreStatusFilter([]);
    setScoreTestStatusFilter([]);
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
      
    } catch (error) {
      // Show error message (you can replace this with your toast/notification system)
      alert('Failed to export jobs CSV. Please try again.');
    } finally {
      setIsJobExporting(false);
    }
  };

  // Handle Evaluation Reports CSV export
  const handleEvaluationExportCSV = async () => {
    try {
      setIsEvaluationExporting(true);
      
      // Get current filters/search from the table state
      const currentFilters = {
        search: searchQuery || undefined,
        jobRoleIds: scoreJobRoleFilter.length > 0 ? scoreJobRoleFilter : undefined,
        customerIds: scoreCustomerFilter.length > 0 ? scoreCustomerFilter : undefined,
        testStatuses: scoreTestStatusFilter.length > 0 ? scoreTestStatusFilter.map(status => status.replace(/\s+/g, '_')) : undefined,
        statuses: scoreStatusFilter.length > 0 ? scoreStatusFilter : undefined,
      };
      
      // Build query string from current filters
      const queryParams = new URLSearchParams();
      Object.entries(currentFilters).forEach(([key, value]) => {
        if (value && Array.isArray(value) && value.length > 0) {
          value.forEach(v => queryParams.append(key, v));
        } else if (value && !Array.isArray(value) && value !== '') {
          queryParams.append(key, value);
        }
      });
      
      // Make API call to export endpoint
      const endpoint = `/api/reports/candidate-test/export-csv?${queryParams.toString()}`;
      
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
        : `evaluation_reports_export_${new Date().toISOString().split('T')[0]}.csv`;
      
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
      // Show error message (you can replace this with your toast/notification system)
      alert('Failed to export evaluation reports CSV. Please try again.');
    } finally {
      setIsEvaluationExporting(false);
    }
  };


  // Filter component for different report types
  const renderFilters = (reportType: string) => {
    const getActiveFilters = () => {
      switch (reportType) {
        case 'job-reports':
          return [
            ...jobRoleFilter.map(id => ({ type: 'Job Role', value: jobRoles.find(r => r.id === id)?.name || id, onRemove: () => setJobRoleFilter(jobRoleFilter.filter(f => f !== id)) })),
            ...customerFilter.map(id => ({ type: 'Customer', value: customers.find(c => c.id === id)?.name || id, onRemove: () => setCustomerFilter(customerFilter.filter(f => f !== id)) })),
            ...jobTypeFilter.map(id => ({ type: 'Job Type', value: jobTypes.find(j => j.id === id)?.name || id, onRemove: () => setJobTypeFilter(jobTypeFilter.filter(f => f !== id)) })),
            ...statusFilter.map(status => ({ type: 'Status', value: status, onRemove: () => setStatusFilter(statusFilter.filter(f => f !== status)) })),
            ...projectFilter.map(id => ({ type: 'Project', value: projects.find(p => p.id === id)?.name || id, onRemove: () => setProjectFilter(projectFilter.filter(f => f !== id)) })),
            ...workingConditionFilter.map(id => ({ type: 'Working Condition', value: workingConditions.find(w => w.id === id)?.name || id, onRemove: () => setWorkingConditionFilter(workingConditionFilter.filter(f => f !== id)) })),
            ...qualificationFilter.map(id => ({ type: 'Qualification', value: qualifications.find(q => q.id === id)?.name || id, onRemove: () => setQualificationFilter(qualificationFilter.filter(f => f !== id)) })),
            ...skillFilter.map(id => ({ type: 'Skill', value: skills.find(s => s.id === id)?.name || id, onRemove: () => setSkillFilter(skillFilter.filter(f => f !== id)) })),
            ...skillLevelFilter.map(id => ({ type: 'Skill Level', value: skillLevels.find(s => s.id === id)?.name || id, onRemove: () => setSkillLevelFilter(skillLevelFilter.filter(f => f !== id)) })),
          ];
         case 'candidate-reports':
           return [
             ...candidateCustomerFilter.map(id => ({ type: 'Customer', value: customers.find(c => c.id === id)?.name || id, onRemove: () => setCandidateCustomerFilter(candidateCustomerFilter.filter(f => f !== id)) })),
             ...candidateStatusFilter.map(status => ({ type: 'Status', value: status, onRemove: () => setCandidateStatusFilter(candidateStatusFilter.filter(f => f !== status)) })),
             ...candidateProjectFilter.map(id => ({ type: 'Project', value: projects.find(p => p.id === id)?.name || id, onRemove: () => setCandidateProjectFilter(candidateProjectFilter.filter(f => f !== id)) })),
             ...candidateWorkTypeFilter.map(workType => ({ type: 'WorkType', value: workType, onRemove: () => setCandidateWorkTypeFilter(candidateWorkTypeFilter.filter(f => f !== workType)) }))
           ];
        case 'candidate-score':
          return [
            ...scoreJobRoleFilter.map(id => ({ type: 'Job Role', value: jobRoles.find(r => r.id === id)?.name || id, onRemove: () => setScoreJobRoleFilter(scoreJobRoleFilter.filter(f => f !== id)) })),
            ...scoreCustomerFilter.map(id => ({ type: 'Customer', value: customers.find(c => c.id === id)?.name || id, onRemove: () => setScoreCustomerFilter(scoreCustomerFilter.filter(f => f !== id)) })),
            ...scoreStatusFilter.map(status => ({ type: 'Status', value: status, onRemove: () => setScoreStatusFilter(scoreStatusFilter.filter(f => f !== status)) })),
            ...scoreTestStatusFilter.map(status => ({ type: 'Test Status', value: status, onRemove: () => setScoreTestStatusFilter(scoreTestStatusFilter.filter(f => f !== status)) }))
          ];
        default:
          return [];
      }
    };

    const activeFilters = getActiveFilters();

    return (
      <Card className="p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-medium">Search & Filters</h3>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleClearAll}
            className="h-7 px-2 text-xs"
          >
            Clear All
          </Button>
        </div>
        
        {/* Search and Quick Filters Row */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 mb-3">
          <div className="relative flex-1 sm:flex-none sm:w-64">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
            <Input
              placeholder="Search reports..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-7 h-8 text-sm"
            />
          </div>

          {reportType === 'job-reports' && (
            <>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full sm:w-auto min-w-[120px] h-8 justify-between"
                  >
                    {jobRoleFilter.length === 0
                      ? "Job Role"
                      : jobRoleFilter.length === 1
                      ? jobRoles.find((role) => role.id === jobRoleFilter[0])?.name
                      : `${jobRoleFilter.length} selected`}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0">
                  <Command>
                    <CommandInput placeholder="Search roles..." />
                    <CommandGroup>
                      {Array.isArray(jobRoles) && jobRoles.length > 0 ? jobRoles.map((role) => (
                        <div
                          key={role.id}
                          className="flex items-center space-x-2 px-2 py-1.5 cursor-pointer hover:bg-accent"
                          onClick={() => {
                            if (jobRoleFilter.includes(role.id)) {
                              setJobRoleFilter(jobRoleFilter.filter(id => id !== role.id));
                            } else {
                              setJobRoleFilter([...jobRoleFilter, role.id]);
                            }
                          }}
                        >
                          <Checkbox
                            checked={jobRoleFilter.includes(role.id)}
                            onChange={() => {}}
                          />
                          <span className="text-sm">{role.name}</span>
                        </div>
                      )) : (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                          No roles available
                        </div>
                      )}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full sm:w-auto min-w-[120px] h-8 justify-between"
                  >
                    {customerFilter.length === 0
                      ? "Customer"
                      : customerFilter.length === 1
                      ? customers.find((customer) => customer.id === customerFilter[0])?.name
                      : `${customerFilter.length} selected`}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0">
                  <Command>
                    <CommandInput placeholder="Search customers..." />
                    <CommandGroup>
                      {Array.isArray(customers) && customers.length > 0 ? customers.map((customer) => (
                        <div
                          key={customer.id}
                          className="flex items-center space-x-2 px-2 py-1.5 cursor-pointer hover:bg-accent"
                          onClick={() => {
                            if (customerFilter.includes(customer.id)) {
                              setCustomerFilter(customerFilter.filter(id => id !== customer.id));
                            } else {
                              setCustomerFilter([...customerFilter, customer.id]);
                            }
                          }}
                        >
                          <Checkbox
                            checked={customerFilter.includes(customer.id)}
                            onChange={() => {}}
                          />
                          <span className="text-sm">{customer.name}</span>
                        </div>
                      )) : (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                          No customers available
                        </div>
                      )}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full sm:w-auto min-w-[120px] h-8 justify-between"
                  >
                    {jobTypeFilter.length === 0
                      ? "Job Type"
                      : jobTypeFilter.length === 1
                      ? jobTypeFilter[0]
                      : `${jobTypeFilter.length} selected`}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0">
                  <Command>
                    <CommandInput placeholder="Search job types..." />
                    <CommandGroup>
                      {["Flexible", "OnSite", "Hybrid", "Remote"].map((jobType) => (
                        <div
                          key={jobType}
                          className="flex items-center space-x-2 px-2 py-1.5 cursor-pointer hover:bg-accent"
                          onClick={() => {
                            if (jobTypeFilter.includes(jobType)) {
                              setJobTypeFilter(jobTypeFilter.filter(type => type !== jobType));
                            } else {
                              setJobTypeFilter([...jobTypeFilter, jobType]);
                            }
                          }}
                        >
                          <Checkbox
                            checked={jobTypeFilter.includes(jobType)}
                            onChange={() => {}}
                          />
                          <span className="text-sm">{jobType}</span>
                        </div>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full sm:w-auto min-w-[120px] h-8 justify-between"
                  >
                    {statusFilter.length === 0
                      ? "Status"
                      : statusFilter.length === 1
                      ? statusFilter[0]
                      : `${statusFilter.length} selected`}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0">
                  <Command>
                    <CommandInput placeholder="Search status..." />
                    <CommandGroup>
                      {["CLOSED", "DRAFT", "OPEN"].map((status) => (
                        <div
                          key={status}
                          className="flex items-center space-x-2 px-2 py-1.5 cursor-pointer hover:bg-accent"
                          onClick={() => {
                            if (statusFilter.includes(status)) {
                              setStatusFilter(statusFilter.filter(s => s !== status));
                            } else {
                              setStatusFilter([...statusFilter, status]);
                            }
                          }}
                        >
                          <Checkbox
                            checked={statusFilter.includes(status)}
                            onChange={() => {}}
                          />
                          <span className="text-sm">{status}</span>
                        </div>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full sm:w-auto min-w-[120px] h-8 justify-between"
                  >
                    {projectFilter.length === 0
                      ? "Project"
                      : projectFilter.length === 1
                      ? projects.find((project) => project.id === projectFilter[0])?.name
                      : `${projectFilter.length} selected`}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0">
                  <Command>
                    <CommandInput placeholder="Search projects..." />
                    <CommandGroup>
                      {Array.isArray(projects) && projects.length > 0 ? projects.map((project) => (
                        <div
                          key={project.id}
                          className="flex items-center space-x-2 px-2 py-1.5 cursor-pointer hover:bg-accent"
                          onClick={() => {
                            if (projectFilter.includes(project.id)) {
                              setProjectFilter(projectFilter.filter(id => id !== project.id));
                            } else {
                              setProjectFilter([...projectFilter, project.id]);
                            }
                          }}
                        >
                          <Checkbox
                            checked={projectFilter.includes(project.id)}
                            onChange={() => {}}
                          />
                          <span className="text-sm">{project.name}</span>
                        </div>
                      )) : (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                          No projects available
                        </div>
                      )}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>

              {/* Advanced Filters */}
              <>



                </>
            </>
          )}

           {reportType === 'candidate-reports' && (
             <>
               <Popover>
                 <PopoverTrigger asChild>
                   <Button
                     variant="outline"
                     role="combobox"
                     className="w-full sm:w-auto min-w-[120px] h-8 justify-between"
                   >
                     {candidateCustomerFilter.length === 0
                       ? "Customer"
                       : candidateCustomerFilter.length === 1
                       ? customers.find((customer) => customer.id === candidateCustomerFilter[0])?.name
                       : `${candidateCustomerFilter.length} selected`}
                     <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                   </Button>
                 </PopoverTrigger>
                 <PopoverContent className="w-[200px] p-0">
                   <Command>
                     <CommandInput placeholder="Search customers..." />
                     <CommandGroup>
                       {Array.isArray(customers) && customers.length > 0 ? customers.map((customer) => (
                         <div
                           key={customer.id}
                           className="flex items-center space-x-2 px-2 py-1.5 cursor-pointer hover:bg-accent"
                           onClick={() => {
                             if (candidateCustomerFilter.includes(customer.id)) {
                               setCandidateCustomerFilter(candidateCustomerFilter.filter(id => id !== customer.id));
                             } else {
                               setCandidateCustomerFilter([...candidateCustomerFilter, customer.id]);
                             }
                           }}
                         >
                           <Checkbox
                             checked={candidateCustomerFilter.includes(customer.id)}
                             onChange={() => {}}
                           />
                           <span className="text-sm">{customer.name}</span>
                         </div>
                       )) : (
                         <div className="px-2 py-1.5 text-sm text-muted-foreground">
                           No customers available
                         </div>
                       )}
                     </CommandGroup>
                   </Command>
                 </PopoverContent>
               </Popover>

               <Popover>
                 <PopoverTrigger asChild>
                   <Button
                     variant="outline"
                     role="combobox"
                     className="w-full sm:w-auto min-w-[120px] h-8 justify-between"
                   >
                     {candidateStatusFilter.length === 0
                       ? "Status"
                       : candidateStatusFilter.length === 1
                       ? candidateStatusFilter[0]
                       : `${candidateStatusFilter.length} selected`}
                     <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                   </Button>
                 </PopoverTrigger>
                 <PopoverContent className="w-[200px] p-0">
                   <Command>
                     <CommandInput placeholder="Search statuses..." />
                     <CommandGroup>
                       {["APPLIED", "TEST SENT", "TEST COMPLETED", "TEST PASSED", "TEST FAILED", "HIRED", "OFFER SENT", "OFFER ACCEPTED", "OFFER DECLINED", "REJECTED", "ON HOLD", "CLOSED"].map((status) => (
                         <div
                           key={status}
                           className="flex items-center space-x-2 px-2 py-1.5 cursor-pointer hover:bg-accent"
                           onClick={() => {
                             if (candidateStatusFilter.includes(status)) {
                               setCandidateStatusFilter(candidateStatusFilter.filter(s => s !== status));
                             } else {
                               setCandidateStatusFilter([...candidateStatusFilter, status]);
                             }
                           }}
                         >
                           <Checkbox
                             checked={candidateStatusFilter.includes(status)}
                             onChange={() => {}}
                           />
                           <span className="text-sm">{status}</span>
                         </div>
                       ))}
                     </CommandGroup>
                   </Command>
                 </PopoverContent>
               </Popover>

               <Popover>
                 <PopoverTrigger asChild>
                   <Button
                     variant="outline"
                     role="combobox"
                     className="w-full sm:w-auto min-w-[120px] h-8 justify-between"
                   >
                     {candidateProjectFilter.length === 0
                       ? "Project"
                       : candidateProjectFilter.length === 1
                       ? projects.find((project) => project.id === candidateProjectFilter[0])?.name
                       : `${candidateProjectFilter.length} selected`}
                     <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                   </Button>
                 </PopoverTrigger>
                 <PopoverContent className="w-[200px] p-0">
                   <Command>
                     <CommandInput placeholder="Search projects..." />
                     <CommandGroup>
                       {Array.isArray(projects) && projects.length > 0 ? projects.map((project) => (
                         <div
                           key={project.id}
                           className="flex items-center space-x-2 px-2 py-1.5 cursor-pointer hover:bg-accent"
                           onClick={() => {
                             if (candidateProjectFilter.includes(project.id)) {
                               setCandidateProjectFilter(candidateProjectFilter.filter(id => id !== project.id));
                             } else {
                               setCandidateProjectFilter([...candidateProjectFilter, project.id]);
                             }
                           }}
                         >
                           <Checkbox
                             checked={candidateProjectFilter.includes(project.id)}
                             onChange={() => {}}
                           />
                           <span className="text-sm">{project.name}</span>
                         </div>
                       )) : (
                         <div className="px-2 py-1.5 text-sm text-muted-foreground">
                           No projects available
                         </div>
                       )}
                     </CommandGroup>
                   </Command>
                 </PopoverContent>
               </Popover>

               <Popover>
                 <PopoverTrigger asChild>
                   <Button
                     variant="outline"
                     role="combobox"
                     className="w-full sm:w-auto min-w-[120px] h-8 justify-between"
                   >
                     {candidateWorkTypeFilter.length === 0
                       ? "WorkType"
                       : candidateWorkTypeFilter.length === 1
                       ? candidateWorkTypeFilter[0]
                       : `${candidateWorkTypeFilter.length} selected`}
                     <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                   </Button>
                 </PopoverTrigger>
                 <PopoverContent className="w-[200px] p-0">
                   <Command>
                     <CommandInput placeholder="Search work types..." />
                     <CommandGroup>
                       {["Flexible", "OnSite", "Hybrid", "Remote"].map((workType) => (
                         <div
                           key={workType}
                           className="flex items-center space-x-2 px-2 py-1.5 cursor-pointer hover:bg-accent"
                           onClick={() => {
                             if (candidateWorkTypeFilter.includes(workType)) {
                               setCandidateWorkTypeFilter(candidateWorkTypeFilter.filter(type => type !== workType));
                             } else {
                               setCandidateWorkTypeFilter([...candidateWorkTypeFilter, workType]);
                             }
                           }}
                         >
                           <Checkbox
                             checked={candidateWorkTypeFilter.includes(workType)}
                             onChange={() => {}}
                           />
                           <span className="text-sm">{workType}</span>
                         </div>
                       ))}
                     </CommandGroup>
                   </Command>
                 </PopoverContent>
               </Popover>
             </>
           )}

          {reportType === 'candidate-score' && (
            <>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full sm:w-auto min-w-[120px] h-8 justify-between"
                  >
                    {scoreJobRoleFilter.length === 0
                      ? "Job Role"
                      : scoreJobRoleFilter.length === 1
                      ? jobRoles.find((role) => role.id === scoreJobRoleFilter[0])?.name
                      : `${scoreJobRoleFilter.length} selected`}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0">
                  <Command>
                    <CommandInput placeholder="Search roles..." />
                    <CommandGroup>
                      {Array.isArray(jobRoles) && jobRoles.length > 0 ? jobRoles.map((role) => (
                        <div
                          key={role.id}
                          className="flex items-center space-x-2 px-2 py-1.5 cursor-pointer hover:bg-accent"
                          onClick={() => {
                            if (scoreJobRoleFilter.includes(role.id)) {
                              setScoreJobRoleFilter(scoreJobRoleFilter.filter(id => id !== role.id));
                            } else {
                              setScoreJobRoleFilter([...scoreJobRoleFilter, role.id]);
                            }
                          }}
                        >
                          <Checkbox
                            checked={scoreJobRoleFilter.includes(role.id)}
                            onChange={() => {}}
                          />
                          <span className="text-sm">{role.name}</span>
                        </div>
                      )) : (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                          No roles available
                        </div>
                      )}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full sm:w-auto min-w-[120px] h-8 justify-between"
                  >
                    {scoreCustomerFilter.length === 0
                      ? "Customer"
                      : scoreCustomerFilter.length === 1
                      ? customers.find((customer) => customer.id === scoreCustomerFilter[0])?.name
                      : `${scoreCustomerFilter.length} selected`}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0">
                  <Command>
                    <CommandInput placeholder="Search customers..." />
                    <CommandGroup>
                      {Array.isArray(customers) && customers.length > 0 ? customers.map((customer) => (
                        <div
                          key={customer.id}
                          className="flex items-center space-x-2 px-2 py-1.5 cursor-pointer hover:bg-accent"
                          onClick={() => {
                            if (scoreCustomerFilter.includes(customer.id)) {
                              setScoreCustomerFilter(scoreCustomerFilter.filter(id => id !== customer.id));
                            } else {
                              setScoreCustomerFilter([...scoreCustomerFilter, customer.id]);
                            }
                          }}
                        >
                          <Checkbox
                            checked={scoreCustomerFilter.includes(customer.id)}
                            onChange={() => {}}
                          />
                          <span className="text-sm">{customer.name}</span>
                        </div>
                      )) : (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                          No customers available
                        </div>
                      )}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full sm:w-auto min-w-[120px] h-8 justify-between"
                  >
                    {scoreStatusFilter.length === 0
                      ? "Status"
                      : scoreStatusFilter.length === 1
                      ? scoreStatusFilter[0]
                      : `${scoreStatusFilter.length} selected`}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0">
                  <Command>
                    <CommandInput placeholder="Search status..." />
                    <CommandGroup>
                      {["FAIL", "PASS"].map((status) => (
                        <div
                          key={status}
                          className="flex items-center space-x-2 px-2 py-1.5 cursor-pointer hover:bg-accent"
                          onClick={() => {
                            if (scoreStatusFilter.includes(status)) {
                              setScoreStatusFilter(scoreStatusFilter.filter(s => s !== status));
                            } else {
                              setScoreStatusFilter([...scoreStatusFilter, status]);
                            }
                          }}
                        >
                          <Checkbox
                            checked={scoreStatusFilter.includes(status)}
                            onChange={() => {}}
                          />
                          <span className="text-sm">{status}</span>
                        </div>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full sm:w-auto min-w-[120px] h-8 justify-between"
                  >
                    {scoreTestStatusFilter.length === 0
                      ? "Test Status"
                      : scoreTestStatusFilter.length === 1
                      ? scoreTestStatusFilter[0]
                      : `${scoreTestStatusFilter.length} selected`}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0">
                  <Command>
                    <CommandInput placeholder="Search test status..." />
                    <CommandGroup>
                      {["APPLIED", "TEST SENT", "TEST COMPLETED", "TEST PASSED", "TEST FAILED", "HIRED", "OFFER SENT", "OFFER ACCEPTED", "OFFER DECLINED", "REJECTED", "ON HOLD", "CLOSED"].map((testStatus) => (
                        <div
                          key={testStatus}
                          className="flex items-center space-x-2 px-2 py-1.5 cursor-pointer hover:bg-accent"
                          onClick={() => {
                            if (scoreTestStatusFilter.includes(testStatus)) {
                              setScoreTestStatusFilter(scoreTestStatusFilter.filter(s => s !== testStatus));
                            } else {
                              setScoreTestStatusFilter([...scoreTestStatusFilter, testStatus]);
                            }
                          }}
                        >
                          <Checkbox
                            checked={scoreTestStatusFilter.includes(testStatus)}
                            onChange={() => {}}
                          />
                          <span className="text-sm">{testStatus}</span>
                        </div>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
            </>
          )}
        </div>

        {/* Active Filters */}
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {activeFilters.map((filter, index) => (
              <Badge
                key={index}
                variant="secondary"
                className="bg-green-100 text-green-800 border-green-200 hover:bg-green-200"
              >
                {filter.type}: {filter.value}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0 ml-1 hover:bg-green-300"
                  onClick={filter.onRemove}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            ))}
          </div>
        )}
      </Card>
    );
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

                  <TableHead className="font-semibold text-foreground px-4 py-3">Total Positions</TableHead>
                  <TableHead className="font-semibold text-foreground px-4 py-3">Total Candidate</TableHead>
                  <TableHead className="font-semibold text-foreground px-4 py-3">Status</TableHead>
                     </TableRow>
                   </TableHeader>
                   <TableBody>
                {results.map((job: JobResult, index: number) => {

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
                        {job.customer?.projects && job.customer.projects.length > 0 
                          ? job.customer.projects.map((project: any) => project.name).join(', ')
                          : 'N/A'
                        }
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                        {job.totalPositions || 0}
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

                {results.map((candidate: any, index: number) => {
                  const firstApplication = candidate.applications?.[0];
                  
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

                        {firstApplication?.job?.customer?.name || 'N/A'}
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">
                        {firstApplication?.job?.customer?.projects && firstApplication.job.customer.projects.length > 0 
                          ? firstApplication.job.customer.projects.map((project: any) => project.name).join(', ')
                          : 'N/A'
                        }
                         </TableCell>
                         <TableCell className="text-gray-600 px-4 py-2">

                        {firstApplication?.job?.jobType?.name || 'N/A'}
                         </TableCell>
                         <TableCell className="px-4 py-2">
                           <Badge 

                             variant={getStatusBadgeStyle(firstApplication?.currentStatus?.status).variant}
                             className={getStatusBadgeStyle(firstApplication?.currentStatus?.status).className}
                           >

                          {formatStatus(firstApplication?.currentStatus?.status)}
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



  // Render Candidate Test Reports with real API data
  const renderCandidateScoreReport = () => {

    const { data, isLoading, error } = candidateTestReportsQuery;
    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Loading candidate test reports...</span>
        </div>
      );
    }

    if (error) {
      console.error('Candidate test reports error:', error);
      return (
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <p className="text-red-600 mb-2">Failed to load candidate test reports</p>
            <p className="text-sm text-muted-foreground">Please try again later</p>
            <p className="text-xs text-gray-500 mt-2">Error: {error.message || 'Unknown error'}</p>
          </div>
        </div>
      );
    }

    if (!data?.data?.reports || data.data.reports.length === 0) {
      return (
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <p className="text-muted-foreground">No candidate test reports found</p>
          </div>
        </div>
      );
    }

    const reports = data.data.reports;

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

                {reports.map((report: CandidateTestReport, index: number) => (
                   <TableRow 

                    key={report.candidateTestReportId} 
                     className={cn(
                       "hover:bg-muted/50 transition-colors",
                       index % 2 === 0 ? "bg-muted/20" : "bg-background"
                     )}
                   >

                    <TableCell className="text-gray-600 px-4 py-2">{report.fullName}</TableCell>
                    <TableCell className="text-gray-600 px-4 py-2">{report.email}</TableCell>
                    <TableCell className="text-gray-600 px-4 py-2">{report.jobRole.name}</TableCell>
                    <TableCell className="text-gray-600 px-4 py-2">{report.customer.name}</TableCell>
                     <TableCell className="px-4 py-2">
                      <Badge 

                        variant={report.testTaken ? "default" : "secondary"}
                        className={report.testTaken ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}
                      >

                        {report.testTaken ? "Yes" : "No"}
                      </Badge>
                     </TableCell>
                     <TableCell className="px-4 py-2">

                      {report.status && (report.status === "PASS" || report.status === "FAIL" || report.status === "N/A") ? (
                        <Badge 
                          variant={report.status === "PASS" ? "default" : report.status === "FAIL" ? "destructive" : "secondary"}
                          className={report.status === "PASS" ? "bg-green-100 text-green-800" : report.status === "FAIL" ? "bg-red-100 text-red-800" : "bg-gray-100 text-gray-800"}
                        >
                          {report.status}
                       </Badge>
                      ) : (

                        <span className="text-gray-600">N/A</span>
                      )}
                     </TableCell>
                     <TableCell className="px-4 py-2">
                      <Badge 

                        variant={getStatusBadgeStyle(report.testStatus).variant}
                        className={getStatusBadgeStyle(report.testStatus).className}
                      >

                        {formatStatus(report.testStatus)}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-4 py-2">

                      {report.pdfReportUrl ? (
                       <Button
                         variant="outline"
                         size="sm"

                          onClick={() => report.pdfReportUrl && window.open(report.pdfReportUrl, '_blank')}
                         className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                       >
                         View Report
                       </Button>
                      ) : (
                        <span className="text-gray-600">N/A</span>
                      )}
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


   // Render pagination component
   const renderPagination = (data: any) => {

    if (!data) return null;

    const totalPages = data.totalPages;

    const totalRecords = data.totalRecords || data.totalItems; // Handle both API structures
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
               <div className="flex items-center justify-between">
                 <CardTitle className="flex items-center gap-2 text-foreground">
                   <TrendingUp className="h-5 w-5 text-primary" />
                   Candidate Score Reports
                 </CardTitle>
                 <Button
                   onClick={handleEvaluationExportCSV}
                   disabled={isEvaluationExporting}
                   className="bg-green-600 hover:bg-green-700 text-white border-0"
                   size="sm"
                 >
                   {isEvaluationExporting ? (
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

             {renderFilters(reportType)}

      {/* Reports Content */}
      {renderContent()}

    </div>
  );
}


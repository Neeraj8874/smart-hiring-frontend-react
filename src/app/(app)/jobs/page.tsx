"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput } from "@/components/ui/command";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronDown, GraduationCap, Mail, Phone } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Edit,
  Plus,
  MapPin,
  Briefcase,
  DollarSign,
  Calendar,
  Users,
  CheckCircle,
  Clock,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  FileText,
  Download,
  ExternalLink,
  Circle,
  TrendingUp,
  TrendingDown,
  Upload,
  Send,
  ArrowUp,
  Star,
  Check,
  Globe,
  Code,
  Minus,
  X
} from "lucide-react";
import { jobsAPI, jobsMetaAPI, candidatesAPI, type Job, type CandidatesResponse } from "@/lib/api-services";
import { usePageTitle } from "@/hooks/usePageTitle";

// Utility function to format status by removing underscores and capitalizing
const formatStatus = (status: string): string => {
  if (!status) return 'Unknown';
  return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
};
import ResumeUploader from "@/components/resume/ResumeUploader";
import OfferLetterUploader from "@/app/(app)/candidates/uploadOfferLetter";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { success } from "zod";
import { useNotify } from "@/components/ui/NotificationProvider";
import { useUser } from "@/lib/user-context";
import React from "react";
import ConfirmationMessageToast from "@/components/ui/confirmationMessageToast";
import { statusColors } from "@/lib/theme-utils";


const JOB_STATUSES = [
  {
    value: 'DRAFT',
    label: 'Draft',
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    icon: Clock,
    bgColor: 'bg-yellow-50'
  },
  {
    value: 'OPEN',
    label: 'Open',
    color: 'bg-green-100 text-green-800 border-green-200',
    icon: CheckCircle,
    bgColor: 'bg-green-50'
  },
  {
    value: 'CLOSED',
    label: 'Closed',
    color: 'bg-red-100 text-red-800 border-red-200',
    icon: Circle,
    bgColor: 'bg-red-50'
  },
  {
    value: 'ON_HOLD',
    label: 'On Hold',
    color: 'bg-orange-100 text-orange-800 border-orange-200',
    icon: AlertCircle,
    bgColor: 'bg-orange-50'
  }
];

export default function JobsPage() {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const { user } = useUser();

  const searchParams = useSearchParams();
  const jobId = searchParams.get("jobId");

  // Set page title
  usePageTitle("Job Postings - Vrize Smart Hiring");
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [jobRoleFilter, setJobRoleFilter] = useState<string[]>([]);
  const [countryFilter, setCountryFilter] = useState<string[]>([]);
  const [customerFilter, setCustomerFilter] = useState<string[]>([]);
  const [jobTypeFilter, setJobTypeFilter] = useState<string[]>([]);
  const [employmentTypeFilter, setEmploymentTypeFilter] = useState<string[]>([]);
  const [testRequiredFilter, setTestRequiredFilter] = useState<string>("all");
  const [createdAfter, setCreatedAfter] = useState<string>("");
  const [createdBefore, setCreatedBefore] = useState<string>("");
  const [updatedAfter, setUpdatedAfter] = useState<string>("");
  const [updatedBefore, setUpdatedBefore] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showJobDetails, setShowJobDetails] = useState(false);
  const [showResumeUploader, setShowResumeUploader] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'candidates'>('overview');
  const { notify } = useNotify();
  // Candidates state
  const [candidateSearchTerm, setCandidateSearchTerm] = useState("");
  const [selectedCandidates, setSelectedCandidates] = useState<Set<string>>(new Set());
  const [isSendingTests, setIsSendingTests] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<any>(null);
  const [showCandidateDetails, setShowCandidateDetails] = useState(false);
  const [candidateActiveTab, setCandidateActiveTab] = useState<'overview' | 'skills' | 'testResults' | 'history' | 'recommendation' | 'on-boarding'>('overview');
  const [showOfferLetterUploader, setShowOfferLetterUploader] = useState(false);
  const [selectedCandidateForOffer, setSelectedCandidateForOffer] = useState<any>(null);
  const [showCloseJobConfirmation, setShowCloseJobConfirmation] = useState(false);
  const [isClosingJob, setIsClosingJob] = useState(false);
  const [showIndividualTestConfirmation, setShowIndividualTestConfirmation] = useState(false);
  const [selectedCandidateForTest, setSelectedCandidateForTest] = useState<any>(null);
  const [selectedJobForTest, setSelectedJobForTest] = useState<Job | null>(null);
  const [isSendingIndividualTest, setIsSendingIndividualTest] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const queryClient = useQueryClient();

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchInput);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchTerm, statusFilter, jobRoleFilter, countryFilter, customerFilter, jobTypeFilter,
    employmentTypeFilter, testRequiredFilter,
    createdAfter, createdBefore, updatedAfter, updatedBefore, sortBy, sortOrder,
  ]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Fetch jobs data with pagination
  const { data: jobsResponse, isLoading, error, refetch } = useQuery({
    queryKey: ["jobs", "fetch", currentPage, pageSize, searchTerm, statusFilter, jobRoleFilter, countryFilter, customerFilter, jobTypeFilter, employmentTypeFilter, testRequiredFilter, createdAfter, createdBefore, updatedAfter, updatedBefore, sortBy, sortOrder],
    queryFn: () => jobsAPI.fetchAll({
      page: currentPage,
      limit: pageSize,
      search: searchTerm || undefined,
      statuses: statusFilter.length > 0 ? statusFilter : undefined,
      jobRoleIds: jobRoleFilter.length > 0 ? jobRoleFilter : undefined,
      countryIds: countryFilter.length > 0 ? countryFilter : undefined,
      customerIds: customerFilter.length > 0 ? customerFilter : undefined,
      jobTypeIds: jobTypeFilter.length > 0 ? jobTypeFilter : undefined,
      employmentTypeIds: employmentTypeFilter.length > 0 ? employmentTypeFilter : undefined,
      isTestRequired: testRequiredFilter !== "all" ? testRequiredFilter === "true" : undefined,
      createdAfter: createdAfter || undefined,
      createdBefore: createdBefore || undefined,
      updatedAfter: updatedAfter || undefined,
      updatedBefore: updatedBefore || undefined,
      sortBy: sortBy,
      order: sortOrder,
    }),
  });

  // Add this effect to fetch job details when jobId changes
  // Add this new effect for handling jobId parameter
  useEffect(() => {
    const fetchJobDetails = async () => {
      if (jobId) {
        try {
          // If jobs array is loaded, check if job exists in current list
          const currentJobs = jobsResponse?.data?.jobs || (jobsResponse?.data as any)?.data || [];
          if (currentJobs && currentJobs.length > 0) {
            const existingJob = currentJobs.find((j: Job) => j.id === jobId);

            if (existingJob) {
              setSelectedJob(existingJob);
              setShowJobDetails(true);
              return; // Early return to avoid API call
            }
          }

          // If not found in current list or jobs not loaded yet, fetch from API immediately
          const jobDetails = await jobsAPI.getById(jobId);
          setSelectedJob(jobDetails.data);
          setShowJobDetails(true);
        } catch (error) {
          console.error("Jobs page - Error fetching job details:", error);
          notify("Failed to load job details", "error");
          // Clear jobId from URL on error to prevent blank drawer
          router.replace('/jobs');
        }
      } else {
        setSelectedJob(null);
      }
    };

    fetchJobDetails();
  }, [jobId, jobsResponse, router]);

  // Fetch metadata for filters
  const { data: jobRolesResponse } = useQuery({
    queryKey: ["job-roles"],
    queryFn: () => jobsMetaAPI.getJobRoles(),
  });

  const { data: countriesResponse } = useQuery({
    queryKey: ["countries"],
    queryFn: () => jobsMetaAPI.getCountries(),
  });

  const { data: customersResponse } = useQuery({
    queryKey: ["customers"],
    queryFn: () => jobsMetaAPI.getCustomers(),
  });

  const { data: employmentTypesResponse } = useQuery({
    queryKey: ["employment-types"],
    queryFn: () => jobsMetaAPI.getEmploymentTypes(),
  });


  const { data: jobTypesResponse } = useQuery({
    queryKey: ["jobTypes"],
    queryFn: () => jobsMetaAPI.getJobTypes(),
  });


  // Fetch candidates for the selected job (non-blocking)
  // Add state for pagination
  const [candidatesPage, setCandidatesPage] = useState(1);
  const [candidatesLimit, setCandidatesLimit] = useState(50);

  // Update the query to include pagination
  const { data: candidatesResponse, isLoading: candidatesLoading, error: candidatesError, refetch: refetchCandidates } = useQuery<CandidatesResponse>({
    queryKey: ["candidates", selectedJob?.id, candidatesPage, candidatesLimit],
    queryFn: () => candidatesAPI.getByJobId(selectedJob!.id, {
      page: candidatesPage,
      limit: candidatesLimit,
    }),
    enabled: !!selectedJob,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 3,
    retryDelay: 1000,
  });

  const selectedCandidateJobId = selectedCandidate?.candidateJobId || selectedCandidate?.id;

  // Fetch candidate analysis data - only when drawer is open (client-side only)
  const { data: candidateAnalysisResponse, isLoading: isAnalysisLoading, refetch: refetchAnalysis } = useQuery({
    queryKey: ["candidateAnalysis", selectedCandidateJobId, selectedCandidate?.job?.id],
    queryFn: async () => {
      const jobId = selectedCandidate?.job?.id;
      if (!jobId || !selectedCandidateJobId) return null;

      const response = await candidatesAPI.getCandidatesWithAnalysis(jobId);
      const candidateData = response.data.candidates.find(
        (c: any) => c.candidateJobId === selectedCandidateJobId
      );
      return candidateData || null;
    },
    enabled: isMounted && !!selectedCandidate && !!selectedCandidate?.job?.id && !!selectedCandidateJobId,
    staleTime: 30000, // Cache for 30 seconds to reduce API calls
  });

  const getCandidateName = (candidate: any) => {
    const candidateData = candidate.candidate || candidate;
    return candidateData.fullName || `${candidateData.firstName || ''} ${candidateData.lastName || ''}`.trim();
  };

  const getCandidateEmail = (candidate: any) => {
    const candidateData = candidate.candidate || candidate;
    return candidateData.email || '';
  };
  const getCandidatePhone = (candidate: any) => {
    const candidateData = candidate.candidate || candidate;
    return candidateData.phone || '';
  };
  const getCandidateExperience = (candidate: any) => {
    const candidateData = candidate.candidate || candidate;
    return candidateData.experience || '';
  };
  const getCandidateEducation = (candidate: any) => {
    const candidateData = candidate.job || candidate;
    return candidateData.qualifications[0].name || '';
  };


  const getCandidateId = (candidate: any) => {
    if (!candidate) return ''; // safe fallback
    const candidateData = candidate.candidate || candidate;
    return candidateData?.candidateId || '';
  };

  const getCandidateJobId = (candidate: any) => {
    if (!candidate) return '';
    const candidateData = candidate.job || candidate;
    return candidateData?.id || '';
  };


  const getJobTitle = (candidate: any) => {
    const jobData = candidate.job || {};
    return jobData.jobRole?.name || 'Unknown Role';
  };
  const candidateJobId = getCandidateJobId(selectedCandidate);
  const candidateId = getCandidateId(selectedCandidate);


  const { data: testResultResponse } = useQuery({
    queryKey: ["testResult", candidateJobId, candidateId],
    queryFn: () =>
      candidatesAPI.getTestResult({
        jobId: candidateJobId!,
        candidateId: candidateId!,
      }),
    enabled: !!candidateJobId && !!candidateId, // ✅ only run when both exist
  });

  const { data: candidateHistoryResponse, refetch: refetchHistory } = useQuery({
    queryKey: ["history", candidateId],
    queryFn: () =>
      candidatesAPI.getCandidateHistory({
        candidateId: candidateId!
      }),
    enabled: !!candidateId,
  });

  const testResult = (testResultResponse as any)?.data?.result || [];
  const candidateHistory = (candidateHistoryResponse as any)?.data || [];
  const candidateAnalysis = candidateAnalysisResponse || null;

  // Helper function to get data from API responses
  const getDataFromResponse = (response: unknown): unknown[] => {
    if (Array.isArray(response)) return response;
    if (response && typeof response === 'object' && 'data' in response) {
      const data = (response as { data: unknown }).data;
      if (data && typeof data === 'object' && 'items' in data) {
        const items = (data as { items: unknown }).items;
        return Array.isArray(items) ? items : [];
      }
      if (data) return Array.isArray(data) ? data : [];
    }
    return [];
  };

  // Helper function to check if a job is editable
  const isJobEditable = (job: Job) => {
    const status = job.currentStatus?.status || 'DRAFT';
    return status !== 'OPEN';
  };

  // Helper function to get edit restriction message
  const getEditRestrictionMessage = (job: Job) => {
    const status = job.currentStatus?.status || 'DRAFT';
    if (status === 'OPEN') {
      return 'Cannot edit job while it is open. Close the job first to make it editable.';
    }
    return '';
  };

  // Extract data from nested responses
  interface MetadataItem {
    id: string;
    name: string;
  }

  const jobRoles = getDataFromResponse(jobRolesResponse) as MetadataItem[];
  const countries = getDataFromResponse(countriesResponse) as MetadataItem[];
  const customers = getDataFromResponse(customersResponse) as MetadataItem[];
  const employmentTypes = getDataFromResponse(employmentTypesResponse) as MetadataItem[];
  const jobTypes = getDataFromResponse(jobTypesResponse) as MetadataItem[];

  // Extract jobs from the nested response structure with better error handling
  const jobs = jobsResponse?.data?.jobs || (jobsResponse?.data as any)?.data || [];

  // Extract pagination data - handle both expected and actual API response structures
  const total = (jobsResponse?.data as any)?.totalItems || jobsResponse?.data?.pagination?.totalItems || 0;
  const totalPages = (jobsResponse?.data as any)?.totalPages || jobsResponse?.data?.pagination?.totalPages || 1;
  const currentPageData = (jobsResponse?.data as any)?.page || jobsResponse?.data?.pagination?.page || currentPage;



  // Jobs are now filtered server-side, so we use the jobs directly
  const filteredJobs = jobs;

  const getJobRoleName = (jobRoleId: string) => {
    if (!Array.isArray(jobRoles)) {
      return 'Unknown Role';
    }
    return jobRoles.find(role => role.id === jobRoleId)?.name || 'Unknown Role';
  };

  const getCustomerName = (customerId: string) => {
    if (!Array.isArray(customers)) {
      return 'Unknown Customer';
    }
    return customers.find(customer => customer.id === customerId)?.name || 'Unknown Customer';
  };

  const getCountryName = (countryId: string) => {
    if (!Array.isArray(countries)) {
      return 'Unknown Country';
    }
    return countries.find(country => country.id === countryId)?.name || 'Unknown Country';
  };


  const getStatusBadge = (status: string) => {
    const statusConfig = JOB_STATUSES.find(s => s.value === status);
    const Icon = statusConfig?.icon || Circle;

    return (
      <Badge
        variant="secondary"
        className={`${statusConfig?.color || 'bg-gray-100 text-gray-800'} flex items-center gap-1 px-3 py-1`}
      >
        <Icon className="h-3 w-3" />
        {statusConfig?.label || status}
      </Badge>
    );
  };

  const getSalaryRange = (job: Job) => {
    if (!job.jobDetails?.minSalary && !job.jobDetails?.maxSalary) return "Not specified";
    const min = job.jobDetails?.minSalary?.toLocaleString() || "0";
    const max = job.jobDetails?.maxSalary?.toLocaleString() || "∞";
    return `${job.country?.currencySymbol || "$"}${min} - ${max}`;
  };

  // JD File handlers
  const handleDownloadJD = async () => {
    if (!selectedJob?.descriptionUrl) {
      console.warn('No JD file URL available');
      return;
    }

    try {
      const response = await fetch(selectedJob.descriptionUrl);
      if (!response.ok) throw new Error('Failed to download file');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `JD_${selectedJob.jobRole?.name || 'Job'}_${selectedJob.id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading JD file:', error);
    }
  };

  const handleViewJD = (job: any) => {
    setSelectedJob(job)
    if (!selectedJob?.descriptionUrl) {
      console.warn('No JD file URL available');
      return;
    }
    window.open(selectedJob.descriptionUrl, '_blank', 'noopener,noreferrer');
  };

  const getSkillsDisplay = (job: Job) => {
    if (!job.jobSkills || job.jobSkills.length === 0) return "No skills specified";
    return job.jobSkills.slice(0, 3).map(skill => skill.skill.name).join(", ") +
      (job.jobSkills.length > 3 ? ` +${job.jobSkills.length - 3} more` : "");
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      // Static month names to avoid hydration issues
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const year = date.getFullYear();
      const month = monthNames[date.getMonth()];
      const day = date.getDate();
      return `${month} ${day}, ${year}`;
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const handleCloseJob = async () => {
    if (!selectedJob) return;

    setIsClosingJob(true);
    try {
      await jobsAPI.updateStatus(selectedJob.id, 'CLOSED', 'Job marked as closed by user');
      notify("Job has been successfully closed", "success");
      setShowCloseJobConfirmation(false);
      setSelectedJob(null); // Close the drawer
      refetch(); // Refresh the jobs list
    } catch (error: any) {
      notify(error.message || "Failed to close job", "error");
    } finally {
      setIsClosingJob(false);
    }
  };


  const handleSendIndividualTest = async () => {

    setShowIndividualTestConfirmation(false);
    if (!selectedCandidateForTest || !selectedJobForTest) {
      console.log("Missing required data - selectedCandidateForTest:", !!selectedCandidateForTest, "selectedJobForTest:", !!selectedJobForTest);
      return;
    }

    if (!user) {
      notify("User not found", "error");
      return;
    }

    setIsSendingIndividualTest(true);
    try {
      const candidateId = selectedCandidateForTest.candidateId || selectedCandidateForTest.id;

      const payload = [{
        jobId: selectedJobForTest.id,
        userId: user.id || "3e4316cf-859d-4930-8459-47bd6c553650", // Fallback user ID
        candidateIds: [candidateId]
      }];

      await candidatesAPI.sendTestLinks(payload);
      refetchCandidates();
      setShowIndividualTestConfirmation(false);
      setSelectedCandidateForTest(null);
      setSelectedJobForTest(null);

      // Show success notification
      notify(`Test link has been sent to ${selectedCandidateForTest.firstName} ${selectedCandidateForTest.lastName}`, "success");
    } catch (error: any) {
      console.error("Error sending test link:", error);
      notify(error.message || "Failed to send test link", "error");
    } finally {
      setIsSendingIndividualTest(false);
    }
  };

  return (
    <div className="container mx-auto p-3 sm:p-4 md:p-6 space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">All Jobs</h1>
          <p className="text-sm md:text-base text-muted-foreground">
            Manage your job postings and track applications
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          {/* TODO: Add refresh button if required */}
          {/* <Button onClick={() => refetch()} className="flex-1 sm:flex-none">
            <RefreshCw className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Refresh</span>
          </Button> */}
          <Button
            onClick={() => router.push('/jobs/create')}
            className="bg-primary hover:bg-primary/90 text-primary-foreground flex-1 sm:flex-none"
          >
            <Plus className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Create Job</span>
          </Button>
        </div>
      </div>

      {/* Compact Search and Filters */}
      <Card className="p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-medium">Search & Filters</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="h-7 px-2 text-xs"
            >
              <Filter className="h-3 w-3 mr-1" />
              {showFilters ? "Hide" : "Show"} Advanced
            </Button>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchInput("");
              setSearchTerm("");
              setStatusFilter([]);
              setJobRoleFilter([]);
              setCountryFilter([]);
              setCustomerFilter([]);
              setJobTypeFilter([]);
              setEmploymentTypeFilter([]);
              setTestRequiredFilter("all");
              setCreatedAfter("");
              setCreatedBefore("");
              setUpdatedAfter("");
              setUpdatedBefore("");
              setSortBy("createdAt");
              setSortOrder("desc");
            }}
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
              placeholder="Search jobs..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-7 h-8 text-sm"
            />
          </div>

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
                        onChange={() => { }}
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
                {countryFilter.length === 0
                  ? "Country"
                  : countryFilter.length === 1
                    ? countries.find((country) => country.id === countryFilter[0])?.name
                    : `${countryFilter.length} selected`}
                <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[200px] p-0">
              <Command>
                <CommandInput placeholder="Search countries..." />
                <CommandGroup>
                  {Array.isArray(countries) && countries.length > 0 ? countries.map((country) => (
                    <div
                      key={country.id}
                      className="flex items-center space-x-2 px-2 py-1.5 cursor-pointer hover:bg-accent"
                      onClick={() => {
                        if (countryFilter.includes(country.id)) {
                          setCountryFilter(countryFilter.filter(id => id !== country.id));
                        } else {
                          setCountryFilter([...countryFilter, country.id]);
                        }
                      }}
                    >
                      <Checkbox
                        checked={countryFilter.includes(country.id)}
                        onChange={() => { }}
                      />
                      <span className="text-sm">{country.name}</span>
                    </div>
                  )) : (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">
                      No countries available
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
                        onChange={() => { }}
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
                    ? jobTypes.find((jobType) => jobType.id === jobTypeFilter[0])?.name
                    : `${jobTypeFilter.length} selected`}
                <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[200px] p-0">
              <Command>
                <CommandInput placeholder="Search job types..." />
                <CommandGroup>
                  {Array.isArray(jobTypes) && jobTypes.length > 0 ? jobTypes.map((jobType) => (
                    <div
                      key={jobType.id}
                      className="flex items-center space-x-2 px-2 py-1.5 cursor-pointer hover:bg-accent"
                      onClick={() => {
                        if (jobTypeFilter.includes(jobType.id)) {
                          setJobTypeFilter(jobTypeFilter.filter(id => id !== jobType.id));
                        } else {
                          setJobTypeFilter([...jobTypeFilter, jobType.id]);
                        }
                      }}
                    >
                      <Checkbox
                        checked={jobTypeFilter.includes(jobType.id)}
                        onChange={() => { }}
                      />
                      <span className="text-sm">{jobType.name}</span>
                    </div>
                  )) : (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">
                      No job types available
                    </div>
                  )}
                </CommandGroup>
              </Command>
            </PopoverContent>
          </Popover>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full sm:w-auto min-w-[120px] h-8">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">Date Created</SelectItem>
              <SelectItem value="updatedAt">Last Updated</SelectItem>
              <SelectItem value="jobRole">Job Role</SelectItem>
              <SelectItem value="country">Country</SelectItem>
              <SelectItem value="customer">Customer</SelectItem>
              <SelectItem value="jobType">Job Type</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="h-8 px-2"
          >
            {sortOrder === 'asc' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          </Button>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pt-3 border-t">

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Created After</label>
              <Input
                type="date"
                value={createdAfter}
                onChange={(e) => setCreatedAfter(e.target.value)}
                className="h-8"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Created Before</label>
              <Input
                type="date"
                value={createdBefore}
                onChange={(e) => setCreatedBefore(e.target.value)}
                className="h-8"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Updated After</label>
              <Input
                type="date"
                value={updatedAfter}
                onChange={(e) => setUpdatedAfter(e.target.value)}
                className="h-8"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Updated Before</label>
              <Input
                type="date"
                value={updatedBefore}
                onChange={(e) => setUpdatedBefore(e.target.value)}
                className="h-8"
              />
            </div>

          </div>
        )}
      </Card>

      {/* Results Summary */}
      {(searchTerm || statusFilter.length > 0 || jobRoleFilter.length > 0 || countryFilter.length > 0 || customerFilter.length > 0 || jobTypeFilter.length > 0 || employmentTypeFilter.length > 0 || testRequiredFilter !== "all" || createdAfter || createdBefore || updatedAfter || updatedBefore) && (
        <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Showing {filteredJobs.length} of {total} jobs</span>
            {searchTerm && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Search: "{searchTerm}"
              </Badge>
            )}
            {statusFilter.length > 0 && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Status: {statusFilter.length === 1 ? JOB_STATUSES.find(s => s.value === statusFilter[0])?.label : `${statusFilter.length} selected`}
              </Badge>
            )}
            {jobRoleFilter.length > 0 && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Role: {jobRoleFilter.length === 1 ? getJobRoleName(jobRoleFilter[0]) : `${jobRoleFilter.length} selected`}
              </Badge>
            )}
            {countryFilter.length > 0 && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Country: {countryFilter.length === 1 ? getCountryName(countryFilter[0]) : `${countryFilter.length} selected`}
              </Badge>
            )}
            {customerFilter.length > 0 && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Customer: {customerFilter.length === 1 ? getCustomerName(customerFilter[0]) : `${customerFilter.length} selected`}
              </Badge>
            )}
            {jobTypeFilter.length > 0 && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Job Type: {jobTypeFilter.length === 1 ? jobTypes.find((t: any) => t.id === jobTypeFilter[0])?.name : `${jobTypeFilter.length} selected`}
              </Badge>
            )}
            {employmentTypeFilter.length > 0 && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Type: {employmentTypeFilter.length === 1 ? employmentTypes.find((t: any) => t.id === employmentTypeFilter[0])?.name : `${employmentTypeFilter.length} selected`}
              </Badge>
            )}
            {createdAfter && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Created After: {createdAfter}
              </Badge>
            )}
            {createdBefore && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Created Before: {createdBefore}
              </Badge>
            )}
            {updatedAfter && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Updated After: {updatedAfter}
              </Badge>
            )}
            {updatedBefore && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Updated Before: {updatedBefore}
              </Badge>
            )}
            {testRequiredFilter !== "all" && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Test: {testRequiredFilter === "true" ? "Required" : "Not Required"}
              </Badge>
            )}
          </div>
          <div className="text-sm text-muted-foreground">
            Sorted by {sortBy.replace('.', ' ')} ({sortOrder})
          </div>
        </div>
      )}

      {/* Jobs Grid */}
      <Card>
        <CardHeader>
          <CardTitle>Job Postings</CardTitle>
          <CardDescription>
            {isLoading ? (
              'Loading job postings...'
            ) : total > 0 ? (
              <>
                {total} job posting{total !== 1 ? 's' : ''} found
                {totalPages > 1 && ` • Page ${currentPageData} of ${totalPages}`}
                {pageSize !== 10 && ` • Showing ${pageSize} per page`}
              </>
            ) : (
              'No job postings found'
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-24 bg-muted rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <p className="text-destructive">Failed to load jobs</p>
              <Button onClick={() => refetch()} className="mt-2">
                Try Again
              </Button>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="text-center py-8">
              <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No jobs found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredJobs.map((job: Job) => {
                const statusConfig = JOB_STATUSES.find(s => s.value === (job.currentStatus?.status || 'DRAFT'));

                return (
                  <Sheet
                    key={`sheet-${job.id}`}
                    open={showJobDetails && selectedJob?.id === job.id}
                    onOpenChange={(open) => {
                      if (!open) {
                        setShowJobDetails(false);
                        setSelectedJob(null);
                        // Clear the jobId from URL when closing
                        if (jobId) {
                          router.replace('/jobs');
                        }
                      }
                    }}
                  >
                    <SheetTrigger asChild>
                      <Card
                        className="group hover:bg-accent/50 transition-colors duration-200 border border-border rounded-lg !py-0 cursor-pointer"
                        onClick={() => {
                          setSelectedJob(job);
                          setShowJobDetails(true);
                        }}
                      >
                        <CardContent className="p-3 sm:p-4">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            {/* Left side - Job info */}
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 mb-1">
                                <h3 className="font-semibold text-base truncate">
                                  {job.jobRole?.name || getJobRoleName(job.jobRoleId)}
                                </h3>
                                {getStatusBadge(job.currentStatus?.status || 'DRAFT')}
                              </div>

                              <div className="flex flex-col gap-1 text-xs text-muted-foreground mb-1">
                                <div className="flex items-center gap-4">
                                  <span className="flex items-center gap-1">
                                    <Globe className="h-3 w-3 flex-shrink-0" />
                                    <span className="truncate">
                                      {job.domain?.name || 'Domain not specified'}
                                    </span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3 flex-shrink-0" />
                                    <span className="truncate">{job.country?.name || getCountryName(job.countryId)}</span>
                                  </span>
                                </div>
                                {job.createdAt && (
                                  <span className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3 flex-shrink-0" />
                                    <span className="truncate">Posted {formatDate(job.createdAt)}</span>
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-xs text-muted-foreground">
                                <div className="flex items-center gap-3">
                                  <span>{job.candidateAnalytics?.totalCandidates || 0} applications</span>
                                  <span className="hidden sm:inline">•</span>
                                  <span>{job.candidateAnalytics?.interviewed || 0} interviews</span>
                                  <span className="hidden sm:inline">•</span>
                                  <span>{job.openPositions || 0} open positions</span>
                                </div>
                              </div>
                            </div>

                            {/* Right side - Actions */}
                            <div className="flex items-center justify-center sm:justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedJob(job);
                                  setShowResumeUploader(true);
                                  // Don't set showJobDetails to prevent job details drawer from opening
                                }}
                                className="h-8 px-3 text-xs flex-1 sm:flex-none justify-center"
                              >
                                <Upload className="h-3 w-3 mr-1" />
                                <span className="hidden sm:inline">Upload Resumes</span>
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedJob(job);
                                  // Don't set showJobDetails to prevent job details drawer from opening
                                  if (job?.descriptionUrl) {
                                    window.open(job.descriptionUrl, '_blank', 'noopener,noreferrer');
                                  } else {
                                    console.warn('No JD file URL available');
                                  }
                                }}

                                className="h-8 px-3 text-xs flex-1 sm:flex-none justify-center"
                              >
                                <FileText className="h-3 w-3 mr-1" />
                                <span className="hidden sm:inline">View JD</span>
                              </Button>
                              {/* TODO: Add send tests button */}
                              {/* <Button
                                variant="outline"
                                size="sm"
                                className="h-8 px-3 text-xs flex-1 sm:flex-none justify-center"
                              >
                                <Send className="h-3 w-3 mr-1" />
                                <span className="hidden sm:inline">Send Tests</span>
                              </Button> */}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </SheetTrigger>
                    <SheetContent
                      side="right"
                      className="w-full sm:w-[65vw] md:w-[55vw] lg:w-[50vw] xl:w-[40vw] !max-w-[700px] !sm:max-w-[65vw] !md:max-w-[55vw] !lg:max-w-[50vw] !xl:max-w-[40vw] p-0 job-details-drawer transition-all duration-300 ease-in-out"
                      style={{
                        maxWidth: '700px !important',
                        width: '65vw !important'
                      }}
                    >
                      <SheetTitle className="sr-only">
                        Job Details - {selectedJob?.jobRole?.name || 'Untitled Job'}
                      </SheetTitle>
                      {!selectedJob ? (
                        <div className="flex items-center justify-center h-full p-6">
                          <div className="text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0d9488] mx-auto mb-4"></div>
                            <p className="text-muted-foreground">Loading job details...</p>
                          </div>
                        </div>
                      ) : selectedJob && (
                        <div className="flex flex-col h-full">
                          {/* Header */}
                          <div className="p-3 sm:p-4 border-b flex-shrink-0">
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                      <h2 className="text-xl sm:text-2xl font-bold">
                                        {selectedJob.jobRole?.name || getJobRoleName(selectedJob.jobRoleId) || 'Untitled Job'}
                                      </h2>
                                      <Badge className={`px-3 py-1 text-sm font-medium ${selectedJob.currentStatus?.status === 'OPEN' ? 'bg-green-100 text-green-800 border-green-200' :
                                        selectedJob.currentStatus?.status === 'DRAFT' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                                          selectedJob.currentStatus?.status === 'CLOSED' ? 'bg-red-100 text-red-800 border-red-200' :
                                            'bg-orange-100 text-orange-800 border-orange-200'
                                        }`}>
                                        {selectedJob.currentStatus?.status || 'DRAFT'}
                                      </Badge>
                                      {/* Edit Job Button - Only show for Draft and Reopened status */}
                                      {(selectedJob.currentStatus?.status === 'DRAFT' || selectedJob.currentStatus?.status === 'REOPEN') && (
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => {
                                            router.push(`/jobs/create/${selectedJob.id}`);
                                          }}
                                          className="h-8 px-3 text-xs"
                                        >
                                          <Edit className="h-3 w-3 mr-1" />
                                          Edit Job
                                        </Button>
                                      )}

                                      {/* Mark as Closed Button - Only show for Open status */}
                                      {/* {selectedJob.currentStatus?.status === 'OPEN' && (
                                        <Button
                                          variant="destructive"
                                          size="sm"
                                          onClick={() => setShowCloseJobConfirmation(true)}
                                          className="h-8 px-3 text-xs"
                                          disabled={isClosingJob}
                                        >
                                          <X className="h-3 w-3 mr-1" />
                                          {isClosingJob ? 'Closing...' : 'Mark as Closed'}
                                        </Button>
                                      )} */}
                                    </div>
                                    <div className="flex items-center gap-3 text-muted-foreground text-base sm:text-lg">
                                      <span>{selectedJob.customer?.name || getCustomerName(selectedJob.customerId) || 'No customer'}</span>
                                      <span>•</span>
                                      <span>{selectedJob.jobType?.name || 'Full-time'}</span>
                                      <span>•</span>
                                      <span className="font-mono font-bold text-[#0d9488]">
                                        {candidatesResponse?.data?.job?.jobId || selectedJob.jobId}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Navigation Tabs */}
                          <div className="border-b flex-shrink-0">
                            <div className="flex items-center px-4 sm:px-6">
                              <button
                                className={`px-3 sm:px-4 py-3 text-sm font-medium relative flex-1 sm:flex-none ${activeTab === 'overview'
                                  ? 'text-[#0d9488] border-b-2 border-[#0d9488]'
                                  : 'text-muted-foreground'
                                  }`}
                                onClick={() => setActiveTab('overview')}
                              >
                                <span className="hidden sm:inline">Job Overview</span>
                                <span className="sm:hidden">Overview</span>
                              </button>
                              <button
                                className={`px-3 sm:px-4 py-3 text-sm font-medium relative flex-1 sm:flex-none ${activeTab === 'candidates'
                                  ? 'text-[#0d9488] border-b-2 border-[#0d9488]'
                                  : 'text-muted-foreground'
                                  }`}
                                onClick={() => setActiveTab('candidates')}
                              >
                                <span className="hidden sm:inline">Candidates</span>
                                <span className="sm:hidden">Candidates</span>
                                <Badge className="ml-2 h-5 w-5 rounded-full p-0 text-xs bg-[#0d9488] text-white">
                                  {selectedJob.candidateAnalytics?.totalCandidates || 0}
                                </Badge>
                              </button>
                            </div>
                          </div>

                          {/* Content */}
                          <div className="flex-1 overflow-y-auto p-3 sm:p-4">
                            {activeTab === 'overview' ? (
                              <>

                                {/* Key Metrics Grid */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
                                  <Card className="p-3 bg-muted/50 border-border">
                                    <div className="flex items-center gap-2">
                                      <div className="p-1.5 bg-primary/10 rounded-lg">
                                        <Users className="h-4 w-4 text-primary" />
                                      </div>
                                      <div>
                                        <p className="text-xs text-muted-foreground font-medium">Applications</p>
                                        <p className="text-lg font-bold text-foreground">
                                          {selectedJob.candidateAnalytics?.totalCandidates || 0}
                                        </p>
                                      </div>
                                    </div>
                                  </Card>

                                  <Card className="p-3 bg-muted/50 border-border">
                                    <div className="flex items-center gap-2">
                                      <div className="p-1.5 bg-primary/10 rounded-lg">
                                        <Briefcase className="h-4 w-4 text-primary" />
                                      </div>
                                      <div>
                                        <p className="text-xs text-muted-foreground font-medium">Open Positions</p>
                                        <p className="text-lg font-bold text-foreground">
                                          {selectedJob.openPositions || 0}
                                        </p>
                                      </div>
                                    </div>
                                  </Card>

                                  <Card className="p-3 bg-muted/50 border-border">
                                    <div className="flex items-center gap-2">
                                      <div className="p-1.5 bg-primary/10 rounded-lg">
                                        <Calendar className="h-4 w-4 text-primary" />
                                      </div>
                                      <div>
                                        <p className="text-xs text-muted-foreground font-medium">Posted</p>
                                        <p className="text-lg font-bold text-foreground">
                                          {selectedJob.createdAt ? new Date(selectedJob.createdAt).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'short',
                                            day: 'numeric'
                                          }) : 'N/A'}
                                        </p>
                                      </div>
                                    </div>
                                  </Card>

                                </div>


                                {/* Job Details Section */}
                                <div className="mb-6">
                                  <h3 className="text-lg font-semibold mb-3 text-foreground border-b border-border pb-2">Job Details</h3>
                                  <div className="space-y-3">
                                    <div className="bg-muted/30 rounded-lg p-3">
                                      <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                                        <Briefcase className="h-4 w-4 text-primary" />
                                        Position Information
                                      </h4>
                                      <div className="space-y-3">
                                        <div className="flex justify-between items-center py-2 border-b border-border">
                                          <span className="text-sm text-muted-foreground">Job Role</span>
                                          <span className="text-sm font-medium text-foreground">{selectedJob.jobRole?.name || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-border">
                                          <span className="text-sm text-muted-foreground">Job Type</span>
                                          <span className="text-sm font-medium text-foreground">{selectedJob.jobType?.name || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-border">
                                          <span className="text-sm text-muted-foreground">Employment Type</span>
                                          <span className="text-sm font-medium text-foreground">{selectedJob.employmentType?.name || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2">
                                          <span className="text-sm text-muted-foreground">Test Required</span>
                                          <Badge variant={"default"} className="text-xs">
                                            {selectedJob.isTestRequired ? 'Yes' : 'No'}
                                          </Badge>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="bg-muted/30 rounded-lg p-3">
                                      <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                                        <MapPin className="h-4 w-4 text-primary" />
                                        Location & Company
                                      </h4>
                                      <div className="space-y-3">
                                        <div className="flex justify-between items-center py-2 border-b border-border">
                                          <span className="text-sm text-muted-foreground">Country</span>
                                          <span className="text-sm font-medium text-foreground">{selectedJob.country?.name || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-border">
                                          <span className="text-sm text-muted-foreground">Customer</span>
                                          <span className="text-sm font-medium text-foreground">{selectedJob.customer?.name || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2">
                                          <span className="text-sm text-muted-foreground">Domain</span>
                                          <span className="text-sm font-medium text-foreground">{selectedJob.domain?.name || 'N/A'}</span>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="bg-muted/30 rounded-lg p-3">
                                      <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                                        <Users className="h-4 w-4 text-primary" />
                                        Requirements
                                      </h4>
                                      <div className="space-y-3">
                                        <div className="flex justify-between items-center py-2 border-b border-border">
                                          <span className="text-sm text-muted-foreground">Department</span>
                                          <span className="text-sm font-medium text-foreground">{selectedJob.department?.name || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-border">
                                          <span className="text-sm text-muted-foreground">Seniority Level</span>
                                          <span className="text-sm font-medium text-foreground">{selectedJob.seniorityLevel?.name || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2">
                                          <span className="text-sm text-muted-foreground">Salary Range</span>
                                          <span className="text-sm font-medium text-foreground">{getSalaryRange(selectedJob) || 'Competitive'}</span>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="bg-muted/30 rounded-lg p-3">
                                      <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                                        <Star className="h-4 w-4 text-primary" />
                                        Benefits & Perks
                                      </h4>
                                      <div className="space-y-3">
                                        {selectedJob.jobDetails?.jobDetailBenefitsPerks && selectedJob.jobDetails.jobDetailBenefitsPerks.length > 0 ? (
                                          <div className="flex flex-wrap gap-2">
                                            {selectedJob.jobDetails.jobDetailBenefitsPerks.map((benefit: any, index: number) => (
                                              <Badge key={index} variant="outline" className="px-3 py-1 bg-muted/50 border-border text-foreground">
                                                {benefit.benefitsPerks?.name || 'Unknown Benefit'}
                                              </Badge>
                                            ))}
                                          </div>
                                        ) : (
                                          <span className="text-sm text-muted-foreground">No benefits specified</span>
                                        )}
                                      </div>
                                    </div>

                                    <div className="bg-muted/30 rounded-lg p-3">
                                      <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                                        <Code className="h-4 w-4 text-primary" />
                                        Projects
                                      </h4>
                                      <div className="space-y-3">
                                        {selectedJob.jobProjects && selectedJob.jobProjects.length > 0 ? (
                                          <div className="flex flex-wrap gap-2">
                                            {selectedJob.jobProjects.map((jobProject: any, index: number) => (
                                              <Badge key={index} variant="outline" className="px-3 py-1 bg-muted/50 border-border text-foreground">
                                                {jobProject.project?.name || 'Unknown Project'}
                                              </Badge>
                                            ))}
                                          </div>
                                        ) : (
                                          <span className="text-sm text-muted-foreground">No projects assigned</span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Key Responsibilities */}
                                {selectedJob.keyResp && selectedJob.keyResp.length > 0 && (
                                  <div className="mb-8">
                                    <h3 className="text-lg font-semibold mb-4 text-foreground border-b border-border pb-2">Key Responsibilities</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                      {selectedJob.keyResp.map((resp, index) => (
                                        <div key={index} className="bg-muted/30 border border-border rounded-lg p-3">
                                          <div className="flex items-start gap-2">
                                            <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                                            <span className="text-sm text-foreground">{resp}</span>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* Skills Section */}
                                {selectedJob.jobSkills && selectedJob.jobSkills.length > 0 && (
                                  <div className="mb-6">
                                    <h3 className="text-lg font-semibold mb-3 text-foreground border-b border-border pb-2">Required Skills</h3>

                                    {/* Primary Skills */}
                                    {selectedJob.jobSkills.filter(skill => skill.type === 'PRIMARY').length > 0 && (
                                      <div className="mb-4">
                                        <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                                          <div className="w-2 h-2 bg-primary rounded-full"></div>
                                          Primary Skills
                                        </h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                          {selectedJob.jobSkills
                                            .filter(skill => skill.type === 'PRIMARY')
                                            .map((jobSkill, index) => (
                                              <div key={`primary-${index}`} className="bg-muted/30 border border-primary/20 rounded-lg p-3">
                                                <div className="flex items-center justify-between mb-2">
                                                  <span className="text-sm font-medium text-foreground">{jobSkill.skill.name}</span>
                                                  <Badge variant="outline" className="text-xs border-primary text-primary bg-primary/10">
                                                    PRIMARY
                                                  </Badge>
                                                </div>
                                                <div className="flex items-center justify-between text-xs text-muted-foreground">
                                                  <span>Level: {jobSkill.skillLevel.name}</span>
                                                  <span>Exp: {jobSkill.skillLevel.minExp}-{jobSkill.skillLevel.maxExp || '∞'} years</span>
                                                </div>
                                              </div>
                                            ))}
                                        </div>
                                      </div>
                                    )}

                                    {/* Secondary Skills */}
                                    {selectedJob.jobSkills.filter(skill => skill.type === 'SECONDARY').length > 0 && (
                                      <div className="mb-4">
                                        <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                                          <div className="w-2 h-2 bg-teal-600 rounded-full"></div>
                                          Secondary Skills
                                        </h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                          {selectedJob.jobSkills
                                            .filter(skill => skill.type === 'SECONDARY')
                                            .map((jobSkill, index) => (
                                              <div key={`secondary-${index}`} className="bg-muted/30 border border-teal-600 rounded-lg p-3">
                                                <div className="flex items-center justify-between mb-2">
                                                  <span className="text-sm font-medium text-foreground">{jobSkill.skill.name}</span>
                                                  <Badge variant="outline" className="text-xs border-teal-600 text-teal-700 bg-teal-50">
                                                    SECONDARY
                                                  </Badge>
                                                </div>
                                                <div className="flex items-center justify-between text-xs text-muted-foreground">
                                                  <span>Level: {jobSkill.skillLevel.name}</span>
                                                  <span>Exp: {jobSkill.skillLevel.minExp}-{jobSkill.skillLevel.maxExp || '∞'} years</span>
                                                </div>
                                              </div>
                                            ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Qualifications */}
                                {selectedJob.jobDetails?.jobDetailQualifications && selectedJob.jobDetails.jobDetailQualifications.length > 0 && (
                                  <div className="mb-8">
                                    <h3 className="text-lg font-semibold mb-4 text-foreground border-b border-border pb-2">Minimum Qualifications</h3>
                                    <div className="flex flex-wrap gap-2">
                                      {selectedJob.jobDetails.jobDetailQualifications.map((qual, index) => (
                                        <Badge key={index} variant="outline" className="px-3 py-1 bg-muted/50 border-border text-foreground">
                                          {qual.qualification.name}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* Job Summary */}
                                {selectedJob.jobSummary && (
                                  <div className="mb-8">
                                    <h3 className="text-lg font-semibold mb-4 text-foreground border-b border-border pb-2">Job Summary</h3>
                                    <div className="bg-muted/30 rounded-lg p-4 border border-border">
                                      <div className="prose prose-sm max-w-none">
                                        <div
                                          className="text-foreground leading-relaxed"
                                          dangerouslySetInnerHTML={{ __html: selectedJob.jobSummary }}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                )}

                              </>
                            ) : (
                              <>
                                {/* Search and Action Bar */}
                                <div className="mb-6">
                                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                                    <div className="flex-1 relative">
                                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                      <Input
                                        placeholder="Search candidates..."
                                        value={candidateSearchTerm}
                                        onChange={(e) => setCandidateSearchTerm(e.target.value)}
                                        className="pl-10"
                                      />
                                    </div>
                                    <Button
                                      className="bg-[#0d9488] hover:bg-[#0d9488]/90"
                                      disabled={selectedCandidates.size === 0 || isSendingTests}
                                      onClick={async () => {
                                        if (selectedCandidates.size === 0) return;
                                        setIsSendingTests(true);
                                        try {
                                          if (!user) {
                                            throw new Error("User is not logged in");
                                          }
                                          await candidatesAPI.sendTestLinks([{
                                            jobId: selectedJob!.id,
                                            userId: user.id, // Replace with actual user ID
                                            candidateIds: Array.from(selectedCandidates)
                                          }]);
                                          refetchCandidates();
                                          refetchHistory();
                                          setSelectedCandidates(new Set());
                                          notify("Test Link Send successFully", "success")
                                        } catch (error) {
                                          notify("Test Link Send failed", "error")
                                          // Show error message
                                        } finally {
                                          setIsSendingTests(false);
                                        }
                                      }}
                                    >
                                      <Send className="h-4 w-4 mr-2" />
                                      <span className="hidden sm:inline">
                                        {isSendingTests ? 'Sending...' : `Send Tests (${selectedCandidates.size})`}
                                      </span>
                                      <span className="sm:hidden">
                                        {isSendingTests ? 'Sending...' : `Send (${selectedCandidates.size})`}
                                      </span>
                                    </Button>

                                  </div>
                                </div>

                                {/* Candidates Table */}
                                <div className="space-y-3">
                                  {/* Table Header - Hidden on mobile */}
                                  <div className="hidden sm:grid grid-cols-[2fr_1fr_1fr] gap-4 text-sm font-medium text-muted-foreground pb-3 border-b border-gray-200">
                                    <div className="flex items-center gap-2">
                                      <Checkbox
                                        checked={selectedCandidates.size > 0 && selectedCandidates.size === (candidatesResponse?.data?.candidates?.length || 0)}
                                        onCheckedChange={(checked) => {
                                          if (checked) {
                                            setSelectedCandidates(new Set(candidatesResponse?.data?.candidates?.map((c: any) => c.candidateId) || []));
                                          } else {
                                            setSelectedCandidates(new Set());
                                          }
                                        }}
                                      />
                                      <span>Candidate</span>
                                    </div>
                                    <div className="min-w-[100px]">Status</div>
                                    <div className="min-w-[120px]">Actions</div>
                                  </div>

                                  {/* Candidate Rows */}
                                  <div className="space-y-3">
                                    {candidatesLoading ? (
                                      <div className="text-center py-8">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0d9488] mx-auto"></div>
                                        <p className="text-sm text-muted-foreground mt-2">Loading candidates...</p>
                                      </div>
                                    ) : candidatesResponse?.data?.candidates && candidatesResponse.data.candidates.length > 0 ? (
                                      candidatesResponse.data.candidates
                                        .filter((candidate: { id: string; candidateId: string; firstName?: string; lastName?: string; email?: string }) =>
                                          candidateSearchTerm === "" ||
                                          (candidate.firstName && candidate.lastName &&
                                            `${candidate.firstName} ${candidate.lastName}`.toLowerCase().includes(candidateSearchTerm.toLowerCase())) ||
                                          candidate.email?.toLowerCase().includes(candidateSearchTerm.toLowerCase())
                                        )
                                        .map((candidate: { id: string; candidateId: string; firstName?: string; lastName?: string; email?: string; status?: string; latestResume?: any; hasResume?: boolean; phone?: string }) => (
                                          <div key={candidate.id} className="block sm:grid sm:grid-cols-[2fr_1fr_1fr] sm:gap-4 sm:items-center py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                            <div className="flex items-center gap-3 mb-2 sm:mb-0 min-w-0">
                                              <Checkbox
                                                checked={selectedCandidates.has(candidate.candidateId)}
                                                onCheckedChange={(checked) => {
                                                  const newSelected = new Set(selectedCandidates);
                                                  if (checked) {
                                                    newSelected.add(candidate.candidateId);
                                                  } else {
                                                    newSelected.delete(candidate.candidateId);
                                                  }
                                                  setSelectedCandidates(newSelected);
                                                }}
                                              />
                                              <Avatar className="h-8 w-8 flex-shrink-0">
                                                <AvatarFallback className="bg-gray-200 text-gray-700">
                                                  {candidate.firstName?.charAt(0) || candidate.lastName?.charAt(0) || 'C'}
                                                </AvatarFallback>
                                              </Avatar>
                                              <div className="min-w-0 flex-1">
                                                <div className="font-medium break-words">
                                                  {candidate.firstName && candidate.lastName
                                                    ? `${candidate.firstName} ${candidate.lastName}`
                                                    : candidate.email?.split('@')[0] || 'Unknown'
                                                  }
                                                </div>
                                                <div className="text-sm text-muted-foreground break-all">
                                                  {candidate.email || 'No email'}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                  {candidate.hasResume ? 'Resume Available' : 'No Resume'}
                                                </div>
                                              </div>
                                            </div>
                                            <div className="mb-2 sm:mb-0 min-w-0">
                                              <div className="sm:hidden text-sm font-medium text-muted-foreground mb-1">Status:</div>
                                              <Badge
                                                className={`px-3 py-1 text-xs font-medium border ${statusColors[
                                                  candidate.status || ""
                                                ] || "bg-gray-100 text-gray-800 border-gray-200"
                                                  }`}
                                              >
                                                {formatStatus(candidate.status || '')}
                                              </Badge>
                                            </div>
                                            <div className="mb-2 sm:mb-0 min-w-0">
                                              <div className="sm:hidden text-sm font-medium text-muted-foreground mb-1">Actions:</div>
                                              <div className="flex items-center gap-2">
                                                <Button
                                                  variant="outline"
                                                  size="sm"
                                                  className="h-8 w-8 p-0"
                                                  onClick={() => {
                                                    // Handle view candidate details
                                                    setSelectedCandidate(candidate);
                                                    setShowCandidateDetails(true);
                                                  }}
                                                >
                                                  <Eye className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                  variant="outline"
                                                  size="sm"
                                                  className="h-8 w-8 p-0"
                                                  onClick={() => {
                                                    setSelectedCandidateForTest(candidate);
                                                    setSelectedJobForTest(selectedJob);
                                                    setShowIndividualTestConfirmation(true);
                                                    console.log("Confirmation dialog should open");
                                                  }}
                                                  title="Send test to this candidate"
                                                >
                                                  <Send className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                  variant="outline"
                                                  size="sm"
                                                  className="h-8 w-8 p-0 border-teal-300 hover:bg-teal-50"
                                                  onClick={() => {
                                                    // Handle upload offer letter for individual candidate
                                                    setSelectedCandidateForOffer(candidate);
                                                    setShowOfferLetterUploader(true);
                                                  }}
                                                  title="Upload Offer Letter"
                                                >
                                                  <Upload className="h-4 w-4 text-teal-600" />
                                                </Button>
                                              </div>
                                            </div>
                                          </div>
                                        ))
                                    ) : (
                                      <div className="text-center py-8">
                                        <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                        <p className="text-sm text-muted-foreground">No candidates found for this job.</p>
                                        <p className="text-xs text-muted-foreground mt-1">Upload resumes to get started.</p>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </SheetContent>
                  </Sheet>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {!isLoading && filteredJobs.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="text-sm text-muted-foreground text-center sm:text-left">
                {total > 0 ? (
                  <>
                    Showing {((currentPageData - 1) * pageSize) + 1} to {Math.min(currentPageData * pageSize, total)} of {total} jobs
                    {totalPages > 1 && ` (Page ${currentPageData} of ${totalPages})`}
                  </>
                ) : (
                  'No jobs found'
                )}
              </div>

              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() => setCurrentPage(Math.max(1, currentPageData - 1))}
                      className={currentPageData <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>

                  {/* First page */}
                  {currentPageData > 3 && (
                    <>
                      <PaginationItem>
                        <PaginationLink
                          onClick={() => setCurrentPage(1)}
                          className="cursor-pointer"
                        >
                          1
                        </PaginationLink>
                      </PaginationItem>
                      {currentPageData > 4 && (
                        <PaginationItem>
                          <PaginationEllipsis />
                        </PaginationItem>
                      )}
                    </>
                  )}

                  {/* Page numbers around current page */}
                  {(() => {
                    const startPage = Math.max(1, currentPageData - 2);
                    const endPage = Math.min(totalPages, startPage + 4);
                    const pages = [];

                    for (let pageNum = startPage; pageNum <= endPage; pageNum++) {
                      pages.push(
                        <PaginationItem key={pageNum}>
                          <PaginationLink
                            onClick={() => setCurrentPage(pageNum)}
                            isActive={pageNum === currentPageData}
                            className="cursor-pointer"
                          >
                            {pageNum}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    }

                    return pages;
                  })()}

                  {/* Last page - only show if not already included in the page range above */}
                  {(() => {
                    const startPage = Math.max(1, currentPageData - 2);
                    const endPage = Math.min(totalPages, startPage + 4);
                    return currentPageData < totalPages - 2 && endPage < totalPages ? (
                      <>
                        {currentPageData < totalPages - 3 && (
                          <PaginationItem>
                            <PaginationEllipsis />
                          </PaginationItem>
                        )}
                        <PaginationItem>
                          <PaginationLink
                            onClick={() => setCurrentPage(totalPages)}
                            className="cursor-pointer"
                          >
                            {totalPages}
                          </PaginationLink>
                        </PaginationItem>
                      </>
                    ) : null;
                  })()}

                  <PaginationItem>
                    <PaginationNext
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPageData + 1))}
                      className={currentPageData >= totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>

              <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
                {/* Page size selector */}
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-muted-foreground">Show:</span>
                  <Select value={pageSize.toString()} onValueChange={(value) => {
                    setPageSize(Number(value));
                    setCurrentPage(1);
                  }}>
                    <SelectTrigger className="w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="20">20</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectContent>
                  </Select>
                  <span className="text-sm text-muted-foreground">per page</span>
                </div>

                {/* Go to page input */}
                {totalPages > 5 && (
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground">Go to:</span>
                    <Input
                      type="number"
                      min={1}
                      max={totalPages}
                      value={currentPageData}
                      onChange={(e) => {
                        const page = parseInt(e.target.value);
                        if (page >= 1 && page <= totalPages) {
                          setCurrentPage(page);
                        }
                      }}
                      className="w-16 h-8 text-center"
                      placeholder={currentPageData.toString()}
                    />
                    <span className="text-sm text-muted-foreground">of {totalPages}</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Resume Uploader Modal */}

      {showResumeUploader && selectedJob && (
        <ResumeUploader
          isOpen={showResumeUploader}
          jobId={selectedJob.id}
          jobTitle={selectedJob.jobRole?.name || getJobRoleName(selectedJob.jobRoleId)}
          onClose={() => setShowResumeUploader(false)}
          onSuccess={async (data) => {
            // Close the uploader
            setShowResumeUploader(false);

            try {
              // Invalidate and refetch both jobs and candidates queries
              await Promise.all([
                refetch(), // Refetch jobs list
                refetchCandidates(), // Refetch candidates for the current job
                queryClient.invalidateQueries({ queryKey: ["candidates", selectedJob.id] }) // Invalidate candidates cache
              ]);
              notify("Resume uploaded and data refreshed!", "success");
            } catch (error) {
              console.error('Error refetching data:', error);
              notify("Resume uploaded but failed to refresh data", "warning");
            }
          }}
        />
      )}

      {/* Offer Letter Uploader Modal */}
      {showOfferLetterUploader && selectedCandidateForOffer && selectedJob && (
        <OfferLetterUploader
          isOpen={showOfferLetterUploader}
          jobId={selectedJob.id}
          candidateId={selectedCandidateForOffer.candidateId}
          candidateName={`${selectedCandidateForOffer.firstName || ''} ${selectedCandidateForOffer.lastName || ''}`.trim() || selectedCandidateForOffer.email?.split('@')[0] || 'Unknown'}
          onClose={() => {
            setShowOfferLetterUploader(false);
            setSelectedCandidateForOffer(null);
          }}
          onSuccess={async () => {
            refetchHistory();
            refetchCandidates();
            setShowOfferLetterUploader(false);
            setSelectedCandidateForOffer(null);
            notify("Offer letter uploaded successfully!", "success");
            try {
              await refetch();
              notify("job data refreshed!", "success");
            } catch (error) {
              notify("failed to refresh job data", "warning");
            }
          }} />
      )}

      {/* Candidate Details Drawer */}
      {showCandidateDetails && selectedCandidate && (
        <Sheet open={showCandidateDetails} onOpenChange={setShowCandidateDetails}>
          <SheetContent className="w-full sm:w-[65vw] md:w-[55vw] lg:w-[50vw] xl:w-[53vw] !max-w-[700px] !sm:max-w-[65vw] !md:max-w-[55vw] !lg:max-w-[50vw] !xl:max-w-[53vw] overflow-y-auto" suppressHydrationWarning>
            <SheetTitle className="sr-only">Candidate Details</SheetTitle>
            {selectedCandidate && (
              <div className="p-6" suppressHydrationWarning>
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-[#0d9488] text-white text-lg">
                        {getCandidateName(selectedCandidate).charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h2 className="text-xl font-bold">
                        {getCandidateName(selectedCandidate)}
                      </h2>
                      <p className="text-muted-foreground">Candidate</p>
                    </div>
                  </div>
                </div>

                {/* Navigation Tabs */}
                <div className="border-b mb-6">
                  <div className="flex items-center">
                    <button
                      className={`px-4 py-3 text-sm font-medium relative ${candidateActiveTab === 'overview'
                        ? 'text-[#0d9488] border-b-2 border-[#0d9488]'
                        : 'text-muted-foreground'
                        }`}
                      onClick={() => setCandidateActiveTab('overview')}
                    >
                      Overview
                    </button>
                    <button
                      className={`px-4 py-3 text-sm font-medium relative ${candidateActiveTab === 'skills'
                        ? 'text-[#0d9488] border-b-2 border-[#0d9488]'
                        : 'text-muted-foreground'
                        }`}
                      onClick={() => setCandidateActiveTab('skills')}
                    >
                      Skills
                    </button>
                    <button
                      className={`px-4 py-3 text-sm font-medium relative ${candidateActiveTab === 'testResults'
                        ? 'text-[#0d9488] border-b-2 border-[#0d9488]'
                        : 'text-muted-foreground'
                        }`}
                      onClick={() => setCandidateActiveTab('testResults')}
                    >
                      Test Results
                    </button>
                    <button
                      className={`px-4 py-3 text-sm font-medium relative ${candidateActiveTab === 'history'
                        ? 'text-[#0d9488] border-b-2 border-[#0d9488]'
                        : 'text-muted-foreground'
                        }`}
                      onClick={() => setCandidateActiveTab('history')}
                    >
                      History
                    </button>
                    <button
                      className={`px-4 py-3 text-sm font-medium relative ${candidateActiveTab === 'recommendation'
                        ? 'text-[#0d9488] border-b-2 border-[#0d9488]'
                        : 'text-muted-foreground'
                        }`}
                      onClick={() => setCandidateActiveTab('recommendation')}
                    >
                      Recommendation
                    </button>
                    <button
                      className={`px-4 py-3 text-sm font-medium relative ${candidateActiveTab === 'on-boarding'
                        ? 'text-[#0d9488] border-b-2 border-[#0d9488]'
                        : 'text-muted-foreground'
                        }`}
                      onClick={() => setCandidateActiveTab('on-boarding')}
                    >
                      On-boarding
                    </button>
                  </div>
                </div>

                {/* Tab Content */}
                {candidateActiveTab === 'overview' && (
                  <>
                    {/* Contact Information */}
                    <div className="bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-100 rounded-xl p-5 shadow-sm mb-6">
                      <h3 className="text-lg font-semibold text-teal-900 mb-4 flex items-center gap-2">
                        Contact Information
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* Email */}
                        <div className="flex items-start gap-3">
                          <div className="bg-teal-100 p-2 rounded-md">
                            <Mail className="h-5 w-5 text-[#0d9488]" />
                          </div>
                          <div>
                            <p className="text-xs text-teal-800 font-medium uppercase tracking-wide">Email</p>
                            <p className="text-sm text-gray-800">
                              {getCandidateEmail(selectedCandidate) || 'Not provided'}
                            </p>
                          </div>
                        </div>

                        {/* Phone */}
                        <div className="flex items-start gap-3">
                          <div className="bg-teal-100 p-2 rounded-md">
                            <Phone className="h-5 w-5 text-[#0d9488]" />
                          </div>
                          <div>
                            <p className="text-xs text-teal-800 font-medium uppercase tracking-wide">Phone</p>
                            <p className="text-sm text-gray-800">
                              {getCandidatePhone(selectedCandidate) || 'Not provided'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Professional Summary */}
                    <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-100 rounded-xl p-5 shadow-sm mb-6">
                      <h3 className="text-lg font-semibold text-blue-900 mb-4">Professional Summary</h3>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Briefcase className="h-4 w-4 text-[#0d9488]" />
                          <span className="text-sm">{getCandidateExperience(selectedCandidate) || "N/A"}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <GraduationCap className="h-4 w-4 text-[#0d9488]" />
                          <span className="text-sm">{"N/A"}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Star className="h-4 w-4 text-[#0d9488]" />
                          {!isMounted ? (
                            <span className="text-sm text-muted-foreground">AI Match Score: Loading...</span>
                          ) : isAnalysisLoading ? (
                            <span className="text-sm text-muted-foreground">Loading AI match score...</span>
                          ) : candidateAnalysis?.hasAnalysis && candidateAnalysis?.matchScore !== null ? (
                            <span className={`text-sm font-semibold ${candidateAnalysis.matchScore >= 90 ? 'text-teal-600' :
                              candidateAnalysis.matchScore >= 70 ? 'text-blue-600' :
                                'text-orange-600'
                              }`}>
                              AI Match Score: {candidateAnalysis.matchScore}%
                            </span>
                          ) : (
                            <span className="text-sm text-muted-foreground">AI Match Score: Not available</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Current Application */}
                    <div className="bg-gradient-to-r from-teal-50 to-cyan-50 border border-teal-100 rounded-xl p-5 shadow-sm mb-6">
                      <h3 className="text-lg font-semibold text-teal-900 mb-4">Current Application</h3>
                      <div className="border border-teal-200 rounded-lg p-4 bg-white/70">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-teal-900">{getJobTitle(selectedCandidate)}</p>
                            <p className="text-sm text-teal-700 flex items-center gap-1 mt-1">
                              <Clock className="h-3 w-3" />
                              Applied on {formatDate(selectedCandidate.appliedAt)}
                            </p>
                          </div>
                          <Badge className={`px-2 py-1 text-xs font-medium ${selectedCandidate.job.currentStatus?.status === 'OPEN' ? 'bg-teal-100 text-teal-800 border-teal-200' :
                            selectedCandidate.job.currentStatus?.status === 'DRAFT' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                              selectedCandidate.job.currentStatus?.status === 'CLOSED' ? 'bg-gray-100 text-gray-800 border-gray-200' :
                                'bg-gray-100 text-gray-800 border-gray-200'
                            }`}>
                            {selectedCandidate.job.currentStatus?.status || 'Unknown'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {candidateActiveTab === 'skills' && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-3">Skills</h3>
                    <div className="flex flex-wrap gap-2 bg-gradient-to-r from-teal-50 to-emerald-50 rounded-xl p-5 border border-teal-100 shadow-sm">
                      {selectedCandidate.resumes && selectedCandidate.resumes.length > 0 && selectedCandidate.resumes[0]?.parsedData?.skills ? (
                        selectedCandidate.resumes[0].parsedData.skills.map((skill: string, index: number) => (
                          <Badge key={index} variant="outline" className="bg-[#0d9488] text-white border-[#0d9488] hover:bg-teal-600">
                            {skill}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-muted-foreground text-sm">No skills available</span>
                      )}
                    </div>
                  </div>
                )}

                {candidateActiveTab === "testResults" && testResult && (
                  <div className="mb-6">
                    {(() => {
                      let performance = testResult.performance;
                      let percentage = 0;

                      if (testResult.status === "Completed" && testResult.score !== undefined && testResult.maxScore !== undefined) {
                        percentage = (testResult.score / testResult.maxScore) * 100;

                        if (!performance || performance === "Undefined") {
                          if (percentage >= 60) {
                            performance = "Pass";
                          } else if (percentage < 50) {
                            performance = "Fail";
                          } else {
                            performance = "Review Needed";
                          }
                        }
                      }

                      const getPerformanceColor = (perf: any) => {
                        if (perf === "Pass") return "text-teal-600";
                        if (perf === "Fail" || perf === "Failed") return "text-orange-600";
                        if (perf === "Review Needed") return "text-blue-600";
                        return "text-gray-500";
                      };

                      const getProgressBarColor = (perf: any) => {
                        if (perf === "Pass" || perf === "passed") return "bg-teal-600";
                        if (perf === "Fail" || perf === "Failed") return "bg-orange-600";
                        if (perf === "Review Needed") return "bg-blue-600";
                        return "bg-gray-400";
                      };

                      return (
                        <>
                          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                            Test Results
                            <span className={`font-semibold ${getPerformanceColor(performance)}`}>
                              - {performance || "Pending"}
                            </span>
                          </h3>

                          <div className="space-y-3">
                            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-100 rounded-xl p-5 shadow-sm">
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="font-medium text-blue-900">
                                  {testResult.name || "Technical Assessment"}
                                </h4>

                                <div className="flex items-center gap-2">
                                  <Star className="h-4 w-4 text-[#0d9488]" />
                                  <span className={`font-semibold ${getPerformanceColor(performance)}`}>
                                    {testResult.status === "Completed"
                                      ? `${percentage.toFixed(0)}%`
                                      : "N/A"}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 text-sm text-blue-700 mb-3">
                                <Clock className="h-3 w-3" />
                                {testResult.status === "Completed"
                                  ? `Completed - 100%`
                                  : "Test has not started"}
                              </div>

                              <div className="w-full bg-gray-200 rounded-full h-2 relative">
                                <div
                                  className={`h-2 rounded-full ${getProgressBarColor(performance)}`}
                                  style={{
                                    width:
                                      testResult.status === "Completed"
                                        ? `${percentage.toFixed(0)}%`
                                        : "0%",
                                  }}
                                />
                              </div>
                            </div>

                            {testResult.pdfReport && (
                              <div className="flex gap-4 mt-3 text-sm">
                                <a
                                  href={testResult.pdfReport}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#0d9488] hover:text-teal-700 font-medium"
                                >
                                  Download Report →
                                </a>
                              </div>
                            )}
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}

                {candidateActiveTab === 'history' && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-4">Application History</h3>
                    <div className="space-y-4">
                      {candidateHistory?.jobs?.map((job: any, index: number) => (
                        <div key={job.candidateJobId || job.id || `job-${index}`} className="bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-100 rounded-xl p-5 shadow-sm">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-medium text-teal-900">{job.jobRole}</h4>
                              <p className="text-sm text-teal-700 mt-1">Stage: {job.stage}</p>
                              <p className="text-sm text-teal-600 flex items-center gap-1 mt-1">
                                <Clock className="h-3 w-3" />
                                {formatDate(job.candidateJobUpdatedAt)}
                              </p>
                            </div>
                            <Badge
                              className={`px-3 py-1 text-xs font-medium border ${statusColors[
                                job.currentStatus.replace(/\s+/g, "_").toUpperCase() || ""
                              ] || "bg-gray-100 text-gray-800 border-gray-200"
                                }`}
                            >
                              {job.currentStatus || 'Unknown'}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {candidateActiveTab === 'recommendation' && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-semibold">AI Generated Recommendations</h3>
                      {isMounted && candidateAnalysis && !candidateAnalysis.hasAnalysis && (
                        <Button
                          size="sm"
                          onClick={async () => {
                            try {
                              await candidatesAPI.analyzeSingleCandidate(selectedCandidateJobId);
                              refetchAnalysis();
                            } catch (error) {
                              console.error('Error triggering analysis:', error);
                            }
                          }}
                          className="bg-[#0d9488] hover:bg-teal-600"
                        >
                          <RefreshCw className="h-3 w-3 mr-2" />
                          Generate Analysis
                        </Button>
                      )}
                    </div>

                    {!isMounted ? (
                      <div className="flex justify-center items-center py-12">
                        <div className="text-center">
                          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2 text-[#0d9488]" />
                          <p className="text-muted-foreground">Initializing...</p>
                        </div>
                      </div>
                    ) : isAnalysisLoading ? (
                      <div className="flex justify-center items-center py-12">
                        <div className="text-center">
                          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2 text-[#0d9488]" />
                          <p className="text-muted-foreground">Loading AI analysis...</p>
                        </div>
                      </div>
                    ) : candidateAnalysis?.hasAnalysis ? (
                      <div className="space-y-4">
                        {/* Match Score Card */}
                        {candidateAnalysis.matchScore !== null && (
                          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-100 rounded-xl p-5 shadow-sm">
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="font-medium text-blue-900">Overall Match Score</h4>
                              <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                                AI Generated
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className={`text-4xl font-bold ${candidateAnalysis.matchScore >= 90 ? 'text-teal-600' :
                                candidateAnalysis.matchScore >= 70 ? 'text-blue-600' :
                                  'text-orange-600'
                                }`}>
                                {candidateAnalysis.matchScore}%
                              </div>
                              <div className="flex-1">
                                <div className="w-full bg-gray-200 rounded-full h-3">
                                  <div
                                    className={`h-3 rounded-full ${candidateAnalysis.matchScore >= 90 ? 'bg-teal-600' :
                                      candidateAnalysis.matchScore >= 70 ? 'bg-blue-600' :
                                        'bg-orange-600'
                                      }`}
                                    style={{ width: `${candidateAnalysis.matchScore}%` }}
                                  />
                                </div>
                                <p className="text-xs text-blue-700 mt-1">
                                  Based on Experience (50%), Skills (30%), Education (20%)
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Strengths */}
                        {candidateAnalysis.strengths && candidateAnalysis.strengths.length > 0 && (
                          <div className="bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-100 rounded-xl p-5 shadow-sm">
                            <h4 className="font-medium text-teal-900 mb-3 flex items-center gap-2">
                              <Star className="h-4 w-4 text-[#0d9488]" />
                              Key Strengths
                            </h4>
                            <ul className="space-y-2">
                              {candidateAnalysis.strengths.map((strength: string, index: number) => (
                                <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                                  <CheckCircle className="h-4 w-4 text-[#0d9488] mt-0.5 flex-shrink-0" />
                                  <span>{strength}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Match Reasons */}
                        {candidateAnalysis.matchReasons && candidateAnalysis.matchReasons.length > 0 && (
                          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-100 rounded-xl p-5 shadow-sm">
                            <h4 className="font-medium text-blue-900 mb-3 flex items-center gap-2">
                              <TrendingUp className="h-4 w-4 text-blue-600" />
                              Why This Candidate is a Good Fit
                            </h4>
                            <ul className="space-y-2">
                              {candidateAnalysis.matchReasons.map((reason: string, index: number) => (
                                <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                                  <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                  <span>{reason}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Missing Skills */}
                        {candidateAnalysis.missingSkills && candidateAnalysis.missingSkills.length > 0 && (
                          <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-100 rounded-xl p-5 shadow-sm">
                            <h4 className="font-medium text-orange-900 mb-3 flex items-center gap-2">
                              <AlertCircle className="h-4 w-4 text-orange-600" />
                              Skills/Experience Gaps
                            </h4>
                            <ul className="space-y-2">
                              {candidateAnalysis.missingSkills.map((skill: string, index: number) => (
                                <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                                  <Minus className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
                                  <span>{skill}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Talent Acquisition Notes */}
                        {candidateAnalysis.talentAcqNotes && (
                          <div className="bg-gradient-to-r from-teal-50 to-cyan-50 border border-teal-100 rounded-xl p-5 shadow-sm">
                            <h4 className="font-medium text-teal-900 mb-3 flex items-center gap-2">
                              <Briefcase className="h-4 w-4 text-[#0d9488]" />
                              Recruiter Recommendations
                            </h4>
                            <p className="text-sm text-gray-700">{candidateAnalysis.talentAcqNotes}</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl border border-gray-200">
                        <AlertCircle className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                        <h4 className="font-medium text-gray-900 mb-2">No AI Analysis Available</h4>
                        <p className="text-sm text-muted-foreground mb-4">
                          This candidate hasn't been analyzed yet. AI analysis is automatically triggered when resumes are uploaded.
                        </p>
                        <Button
                          onClick={async () => {
                            if (!isMounted) return;
                            try {
                              await candidatesAPI.analyzeSingleCandidate(selectedCandidateJobId);
                              refetchAnalysis();
                            } catch (error) {
                              console.error('Error triggering analysis:', error);
                            }
                          }}
                          disabled={!isMounted}
                          className="bg-[#0d9488] hover:bg-teal-600"
                        >
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Generate Analysis Now
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {candidateActiveTab === 'on-boarding' && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-semibold">Recommended Onboarding Strategy</h3>
                      {isMounted && candidateAnalysis && !candidateAnalysis.hasAnalysis && (
                        <Button
                          size="sm"
                          onClick={async () => {
                            try {
                              await candidatesAPI.analyzeSingleCandidate(selectedCandidateJobId);
                              refetchAnalysis();
                            } catch (error) {
                              console.error('Error triggering analysis:', error);
                            }
                          }}
                          className="bg-[#0d9488] hover:bg-teal-600"
                        >
                          <RefreshCw className="h-3 w-3 mr-2" />
                          Generate Plan
                        </Button>
                      )}
                    </div>

                    {!isMounted ? (
                      <div className="flex justify-center items-center py-12">
                        <div className="text-center">
                          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2 text-[#0d9488]" />
                          <p className="text-muted-foreground">Initializing...</p>
                        </div>
                      </div>
                    ) : isAnalysisLoading ? (
                      <div className="flex justify-center items-center py-12">
                        <div className="text-center">
                          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2 text-[#0d9488]" />
                          <p className="text-muted-foreground">Loading onboarding plan...</p>
                        </div>
                      </div>
                    ) : candidateAnalysis?.hasAnalysis && candidateAnalysis?.onboardingPlan ? (
                      <div className="space-y-4">
                        <div className="bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-100 rounded-xl p-6 shadow-sm">
                          <div className="flex items-center gap-2 mb-4">
                            <Badge className="bg-teal-100 text-teal-800 border-teal-200">
                              AI Generated 30-60-90 Day Plan
                            </Badge>
                          </div>
                          <div className="space-y-2">
                            {(() => {
                              const planText = candidateAnalysis.onboardingPlan;
                              const sections = [];
                              const periods = ['30 Days', '60 Days', '90 Days'];

                              periods.forEach((period, periodIndex) => {
                                const periodRegex = new RegExp(`${period}[:：]\\s*([^]*?)(?=${periods[periodIndex + 1]}|$)`, 'i');
                                const match = planText.match(periodRegex);

                                if (match) {
                                  const content = match[1].trim();
                                  const bullets = content.split(/[.!?]+/).filter(sentence => sentence.trim().length > 0);

                                  sections.push(
                                    <div key={periodIndex} className="bg-white rounded-lg p-4 border border-teal-200">
                                      <h4 className="font-semibold text-teal-900 flex items-center gap-2 mb-3">
                                        <Clock className="h-4 w-4 text-[#0d9488]" />
                                        {period}
                                      </h4>
                                      <ul className="space-y-2">
                                        {bullets.map((bullet, bulletIndex) => (
                                          <li key={bulletIndex} className="flex items-start gap-2">
                                            <CheckCircle className="h-4 w-4 text-[#0d9488] mt-0.5 flex-shrink-0" />
                                            <span className="text-sm text-gray-700">{bullet.trim()}</span>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  );
                                }
                              });

                              if (sections.length === 0) {
                                const lines = planText.split('\n').filter(line => line.trim());
                                const currentSection: { title: string; bullets: string[] } = { title: '', bullets: [] };

                                lines.forEach((line, index) => {
                                  const trimmedLine = line.trim();

                                  if (/^(30|60|90|First 30|Next 30|Final 30|Days? \d+)/i.test(trimmedLine)) {
                                    if (currentSection.title && currentSection.bullets.length > 0) {
                                      sections.push(
                                        <div key={sections.length} className="bg-white rounded-lg p-4 border border-teal-200">
                                          <h4 className="font-semibold text-teal-900 flex items-center gap-2 mb-3">
                                            <Clock className="h-4 w-4 text-[#0d9488]" />
                                            {currentSection.title}
                                          </h4>
                                          <ul className="space-y-2">
                                            {currentSection.bullets.map((bullet, bulletIndex) => (
                                              <li key={bulletIndex} className="flex items-start gap-2">
                                                <CheckCircle className="h-4 w-4 text-[#0d9488] mt-0.5 flex-shrink-0" />
                                                <span className="text-sm text-gray-700">{bullet}</span>
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      );
                                    }

                                    currentSection.title = trimmedLine;
                                    currentSection.bullets = [];
                                  } else if (trimmedLine.startsWith('-') || trimmedLine.startsWith('•')) {
                                    currentSection.bullets.push(trimmedLine.replace(/^[-•]\s*/, ''));
                                  } else if (trimmedLine && currentSection.title) {
                                    currentSection.bullets.push(trimmedLine);
                                  }
                                });

                                if (currentSection.title && currentSection.bullets.length > 0) {
                                  sections.push(
                                    <div key={sections.length} className="bg-white rounded-lg p-4 border border-teal-200">
                                      <h4 className="font-semibold text-teal-900 flex items-center gap-2 mb-3">
                                        <Clock className="h-4 w-4 text-[#0d9488]" />
                                        {currentSection.title}
                                      </h4>
                                      <ul className="space-y-2">
                                        {currentSection.bullets.map((bullet, bulletIndex) => (
                                          <li key={bulletIndex} className="flex items-start gap-2">
                                            <CheckCircle className="h-4 w-4 text-[#0d9488] mt-0.5 flex-shrink-0" />
                                            <span className="text-sm text-gray-700">{bullet}</span>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  );
                                }
                              }

                              return sections.length > 0 ? sections : (
                                <div className="bg-white rounded-lg p-4 border border-teal-200">
                                  <div className="text-sm text-gray-700 whitespace-pre-line">
                                    {planText}
                                  </div>
                                </div>
                              );
                            })()}
                          </div>

                          <div className="mt-6 pt-4 border-t border-teal-200">
                            <div className="flex items-center gap-4 text-xs text-teal-700">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                <span>30-60-90 Day Roadmap</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Star className="h-3 w-3" />
                                <span>Tailored to Candidate Profile</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Additional Tips Section */}
                        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-100 rounded-xl p-5 shadow-sm">
                          <h4 className="font-medium text-blue-900 mb-3 flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 text-blue-600" />
                            Onboarding Best Practices
                          </h4>
                          <ul className="space-y-2 text-sm text-gray-700">
                            <li className="flex items-start gap-2">
                              <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                              <span>Schedule regular check-ins throughout the onboarding period</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                              <span>Assign a mentor or buddy for guidance and support</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                              <span>Provide clear goals and expectations for each phase</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                              <span>Gather feedback to continuously improve the onboarding experience</span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl border border-gray-200">
                        <Clock className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                        <h4 className="font-medium text-gray-900 mb-2">No Onboarding Plan Available</h4>
                        <p className="text-sm text-muted-foreground mb-4">
                          This candidate hasn't been analyzed yet. AI analysis includes a customized 30-60-90 day onboarding plan.
                        </p>
                        <Button
                          onClick={async () => {
                            if (!isMounted) return;
                            try {
                              await candidatesAPI.analyzeSingleCandidate(selectedCandidateJobId);
                              refetchAnalysis();
                            } catch (error) {
                              console.error('Error triggering analysis:', error);
                            }
                          }}
                          disabled={!isMounted}
                          className="bg-[#0d9488] hover:bg-teal-600"
                        >
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Generate Onboarding Plan
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {/* Actions */}
                {candidateActiveTab !== 'skills' && (
                  <div className="flex gap-3 pt-4 border-t">
                    <Button className="bg-[#0d9488] hover:bg-teal-600"
                      disabled>
                      <Send className="h-4 w-4 mr-2" />
                      Send Message
                    </Button>
                    <Button variant="outline" className="border-[#0d9488] text-[#0d9488] hover:bg-teal-50" disabled>
                      <Clock className="h-4 w-4 mr-2" />
                      Schedule Interview
                    </Button>
                  </div>
                )}
              </div>
            )}
          </SheetContent>
        </Sheet>
      )}

      {/* Close Job Confirmation Dialog */}
      <Dialog open={showCloseJobConfirmation} onOpenChange={setShowCloseJobConfirmation}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Close Job</DialogTitle>
            <DialogDescription>
              Are you sure you want to mark this job as closed? This action will:
              <ul className="mt-2 space-y-1 list-disc list-inside text-sm">
                <li>Stop accepting new applications</li>
                <li>Update the job status to "Closed"</li>
                <li>Notify relevant team members</li>
              </ul>
              This action can be reversed later if needed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCloseJobConfirmation(false)}
              disabled={isClosingJob}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleCloseJob}
              disabled={isClosingJob}
            >
              {isClosingJob ? 'Closing...' : 'Close Job'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      {/* Individual Send Test Confirmation Dialog */}
      <ConfirmationMessageToast
        open={showIndividualTestConfirmation}
        onClose={() => {
          setShowIndividualTestConfirmation(false);
          setSelectedCandidateForTest(null);
          setSelectedJobForTest(null);
        }}
        onSubmit={() => {
          console.log("ConfirmationMessageToast onSubmit triggered");
          handleSendIndividualTest();
        }}
        cancelButtonLabel="Cancel"
        submitButtonLabel="Send Test"
        confirmationMessage={`Are you sure you want to send a test link to ${selectedCandidateForTest?.firstName} ${selectedCandidateForTest?.lastName}?`}
        heading="Send Test Link"
        isLoading={isSendingIndividualTest}
      />
    </div>
  );
}





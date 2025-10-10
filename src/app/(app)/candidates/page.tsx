"use client";

import { useState, useEffect, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  Mail,
  Phone,
  Linkedin,
  Github,
  Filter,
  Search,
  Upload,
  Download,
  RefreshCw,
  User,
  Briefcase,
  GraduationCap,
  Globe,
  Star,
  MoreHorizontal,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Clock,
  AlertCircle,
  Circle,
  Send,
  Minus,
  FileText
} from "lucide-react";
import { candidatesAPI, jobsMetaAPI, type Candidate } from "@/lib/api-services";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput } from "@/components/ui/command";
import { ChevronDown } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { redirect } from "next/dist/server/api-utils";
import { useRouter } from "next/navigation";
import { statusColors } from "@/lib/theme-utils";


const CANDIDATE_STATUSES = [
  {
    value: 'APPLIED',
    label: 'Applied',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    icon: Clock,
    bgColor: 'bg-blue-50'
  },
  {
    value: 'SCREENING',
    label: 'Screening',
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    icon: AlertCircle,
    bgColor: 'bg-yellow-50'
  },
  {
    value: 'INTERVIEWING',
    label: 'Interviewing',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
    icon: User,
    bgColor: 'bg-purple-50'
  },
  {
    value: 'OFFERED',
    label: 'Offered',
    color: 'bg-green-100 text-green-800 border-green-200',
    icon: CheckCircle,
    bgColor: 'bg-green-50'
  },
  {
    value: 'HIRED',
    label: 'Hired',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    icon: Star,
    bgColor: 'bg-emerald-50'
  },
  {
    value: 'REJECTED',
    label: 'Rejected',
    color: 'bg-red-100 text-red-800 border-red-200',
    icon: Circle,
    bgColor: 'bg-red-50'
  }
];

export default function CandidatesPage() {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [jobRoleFilter, setJobRoleFilter] = useState<string[]>([]);
  const [customerFilter, setCustomerFilter] = useState<string[]>([]);
  const [countryFilter, setCountryFilter] = useState<string[]>([]);
  const [jobTypeFilter, setJobTypeFilter] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("updatedAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedCandidates, setSelectedCandidates] = useState<Set<string>>(new Set());
  const [isSendingEmails, setIsSendingEmails] = useState(false);
  const [candidateActiveTab, setCandidateActiveTab] = useState<'overview' | 'skills' | 'testResults' | 'history' | 'recommendation' | 'on-boarding'>('overview');
  const [isMounted, setIsMounted] = useState(false);

  const router = useRouter();

  // Client-side mount detection to prevent hydration errors
  useEffect(() => {
    setIsMounted(true);
  }, []);
  // Fetch candidates data with pagination and filters
  const { data: candidatesResponse, isLoading, error, refetch } = useQuery({
    queryKey: [
      "candidates", "fetch",
      currentPage, pageSize, searchTerm,
      jobRoleFilter, countryFilter, customerFilter, jobTypeFilter, sortBy, sortOrder
    ],
    queryFn: () => candidatesAPI.fetchAll({
      page: currentPage,
      limit: pageSize,
      search: searchTerm || undefined,
      countryIds: countryFilter.length > 0 ? countryFilter : undefined,
      customerIds: customerFilter.length > 0 ? customerFilter : undefined,
      jobRoleIds: jobRoleFilter.length > 0 ? jobRoleFilter : undefined,
      jobTypeIds: jobTypeFilter.length > 0 ? jobTypeFilter : undefined,
      sortBy: sortBy,
      order: sortOrder as 'asc' | 'desc',
    }),
  });

  // Fetch metadata for filters
  const { data: jobRolesResponse } = useQuery({
    queryKey: ["candidates", "jobRoles"],
    queryFn: () => jobsMetaAPI.getJobRoles(),
  });

  const { data: customersResponse } = useQuery({
    queryKey: ["candidates", "customers"],
    queryFn: () => jobsMetaAPI.getCustomers(),
  });

  const { data: countriesResponse } = useQuery({
    queryKey: ["candidates", "countries"],
    queryFn: () => jobsMetaAPI.getCountries(),
  });

  const { data: jobTypesResponse } = useQuery({
    queryKey: ["candidates", "jobTypes"],
    queryFn: () => jobsMetaAPI.getJobTypes(),
  });



  // Helper function to get data from API responses
  const getDataFromResponse = (response: any) => {
    if (Array.isArray(response)) return response;
    if (response?.data?.items) return response.data.items;
    if (response?.data) return Array.isArray(response.data) ? response.data : response.data;
    return [];
  };

  // Extract data from nested responses
  const candidates = (candidatesResponse as any)?.data?.candidates || [];
  const total = (candidatesResponse as any)?.data?.pagination?.totalItems || 0;
  const totalPages = (candidatesResponse as any)?.data?.pagination?.totalPages || 1;
  const currentPageData = (candidatesResponse as any)?.data?.pagination?.page || currentPage;

  // Sync currentPage with API response
  useEffect(() => {
    if (candidatesResponse?.data?.pagination?.page && candidatesResponse.data.pagination.page !== currentPage) {
      setCurrentPage(candidatesResponse.data.pagination.page);
    }
  }, [candidatesResponse?.data?.pagination?.page, currentPage]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchTerm, jobRoleFilter, countryFilter, customerFilter, jobTypeFilter, sortBy, sortOrder
  ]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchInput);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [searchInput]);




  const jobRoles = getDataFromResponse(jobRolesResponse);
  const customers = getDataFromResponse(customersResponse);
  const countries = getDataFromResponse(countriesResponse);
  const jobTypes = getDataFromResponse(jobTypesResponse);

  const handleViewCandidate = (candidate: any) => {
    setSelectedCandidate(candidate);
    setCandidateActiveTab('overview')
    setOpenDialog(true);
  };

  const handleEditCandidate = (candidate: any) => {
    // TODO: Implement edit functionality
  };

  const handleDeleteCandidate = (candidate: any) => {
    // TODO: Implement delete functionality
  };

  // Selection handlers
  const handleSelectCandidate = (candidateId: string, checked: boolean) => {
    const newSelected = new Set(selectedCandidates);
    if (checked) {
      newSelected.add(candidateId);
    } else {
      newSelected.delete(candidateId);
    }
    setSelectedCandidates(newSelected);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = candidates.map((candidate: any) => candidate.candidateJobId || candidate.id);
      setSelectedCandidates(new Set(allIds));
    } else {
      setSelectedCandidates(new Set());
    }
  };

  // Bulk email handler
  const handleSendTestLinks = async () => {
    if (selectedCandidates.size === 0) return;

    setIsSendingEmails(true);
    try {
      // Group candidates by job
      const candidatesByJob = new Map<string, string[]>();

      candidates.forEach((candidate: any) => {
        const candidateId = candidate.candidateJobId || candidate.id;
        if (selectedCandidates.has(candidateId)) {
          // Try different possible job ID fields
          const jobId = candidate.job?.id || candidate.jobId || candidate.jobId || candidate.job?.jobId;

          if (jobId) {
            if (!candidatesByJob.has(jobId)) {
              candidatesByJob.set(jobId, []);
            }
            candidatesByJob.get(jobId)!.push(candidateId);
          } else {
            console.warn(`No job ID found for candidate ${candidateId}:`, candidate);
          }
        }
      });

      // Prepare payload
      const payload = Array.from(candidatesByJob.entries()).map(([jobId, candidateIds]) => ({
        jobId,
        userId: "3e4316cf-859d-4930-8459-47bd6c553650", // TODO: Get from user context
        candidateIds
      }));

      // Validate payload before sending
      if (payload.length === 0) {
        throw new Error('No valid candidates found to send test links');
      }

      // Send emails for all job groups in a single API call
      await candidatesAPI.sendTestLinks(payload);

      // Clear selection after successful send
      setSelectedCandidates(new Set());

      // Show success message (you can add a toast notification here)
    } catch (error) {
      console.error('Error sending test links:', error);
      // Show error message (you can add a toast notification here)
    } finally {
      setIsSendingEmails(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = CANDIDATE_STATUSES.find(s => s.value === status);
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
    return candidateData?.qualifications?.[0]?.name || '';
  };


  const getCandidateId = (candidate: any) => {
    if (!candidate) return ''; // safe fallback
    const candidateData = candidate.candidate || candidate;
    return candidateData?.id || '';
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

  const getProjectName = (candidate: any) => {
    const jobData = candidate.job || {};
    return jobData.project?.name || 'Unknown Project';
  };

  const getCountryName = (candidate: any) => {
    const jobData = candidate.job || {};
    return jobData.country?.name || 'Unknown Country';
  };

  const getJobRoleName = (jobRoleId: string) => {
    if (!Array.isArray(jobRoles)) {
      return 'Unknown Role';
    }
    return jobRoles.find(role => role.id === jobRoleId)?.name || 'Unknown Role';
  };

  const getCustomerNameById = (customerId: string) => {
    if (!Array.isArray(customers)) {
      return 'Unknown Customer';
    }
    return customers.find(customer => customer.id === customerId)?.name || 'Unknown Customer';
  };

  const getCountryNameById = (countryId: string) => {
    if (!Array.isArray(countries)) {
      return 'Unknown Country';
    }
    return countries.find(country => country.id === countryId)?.name || 'Unknown Country';
  };

  const getJobTypeNameById = (jobTypeId: string) => {
    if (!Array.isArray(jobTypes)) {
      return 'Unknown Job Type';
    }
    return jobTypes.find(jobType => jobType.id === jobTypeId)?.name || 'Unknown Job Type';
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


  const candidateJobId = getCandidateJobId(selectedCandidate);
  const candidateId = getCandidateId(selectedCandidate);
  const selectedCandidateJobId = selectedCandidate?.candidateJobId || selectedCandidate?.id;

  const { data: testResultResponse } = useQuery({
    queryKey: ["testResult", candidateJobId, candidateId],
    queryFn: () =>
      candidatesAPI.getTestResult({
        jobId: candidateJobId!,
        candidateId: candidateId!,
      }),
    enabled: !!candidateJobId && !!candidateId, // ✅ only run when both exist
  });

  const { data: candidateHistoryResponse } = useQuery({
    queryKey: ["history", candidateId],
    queryFn: () =>
      candidatesAPI.getCandidateHistory({
        candidateId: candidateId!
      }),
    enabled: !!candidateId,
  });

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
    enabled: isMounted && !!selectedCandidate && !!selectedCandidate?.job?.id && !!selectedCandidateJobId && openDialog,
    staleTime: 30000, // Cache for 30 seconds to reduce API calls
  });

  const testResult = (testResultResponse as any)?.data?.result || [];
  const candidateHistory = (candidateHistoryResponse as any)?.data || [];
  const candidateAnalysis = candidateAnalysisResponse || null;

  return (
    <div className="container mx-auto p-3 sm:p-4 md:p-6 space-y-4 md:space-y-6" suppressHydrationWarning>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">All Candidates</h1>
          <p className="text-sm md:text-base text-muted-foreground">
            Review and manage candidate applications
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          {/* TODO: Add refresh button and add candidate button if required */}
          {/* <Button onClick={() => refetch()} className="flex-1 sm:flex-none">
            <RefreshCw className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Refresh</span>
          </Button> */}
          {/* <Button className="bg-primary hover:bg-primary/90 text-primary-foreground flex-1 sm:flex-none">
            <Plus className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Add Candidate</span>
          </Button> */}
        </div>
      </div>

      {/* Compact Search and Filters */}
      <Card className="p-3 sm:p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-medium">Search & Filters</h3>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchInput("");
              setSearchTerm("");
              setJobRoleFilter([]);
              setCountryFilter([]);
              setCustomerFilter([]);
              setJobTypeFilter([]);
              setSortBy("updatedAt");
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
              placeholder="Search candidates..."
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
                    ? jobRoles.find((role: any) => role.id === jobRoleFilter[0])?.name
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
                    ? countries.find((country: any) => country.id === countryFilter[0])?.name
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
                    ? customers.find((customer: any) => customer.id === customerFilter[0])?.name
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
                    ? jobTypes.find((jobType: any) => jobType.id === jobTypeFilter[0])?.name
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
              <SelectValue placeholder="Last Updated" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="updatedAt">Last Updated</SelectItem>
              <SelectItem value="createdAt">Created Date</SelectItem>
              <SelectItem value="jobRole">Job Role</SelectItem>
              <SelectItem value="customer">Customer</SelectItem>
              <SelectItem value="country">Country</SelectItem>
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

      </Card>

      {/* Results Summary */}
      {(searchTerm || jobRoleFilter.length > 0 || countryFilter.length > 0 || customerFilter.length > 0 || jobTypeFilter.length > 0) && (
        <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Showing {candidates.length} of {total} candidates</span>
            {searchTerm && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Search: "{searchTerm}"
              </Badge>
            )}
            {jobRoleFilter.length > 0 && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Role: {jobRoleFilter.length === 1 ? getJobRoleName(jobRoleFilter[0]) : `${jobRoleFilter.length} selected`}
              </Badge>
            )}
            {customerFilter.length > 0 && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Customer: {customerFilter.length === 1 ? getCustomerNameById(customerFilter[0]) : `${customerFilter.length} selected`}
              </Badge>
            )}
            {countryFilter.length > 0 && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Country: {countryFilter.length === 1 ? getCountryNameById(countryFilter[0]) : `${countryFilter.length} selected`}
              </Badge>
            )}
            {jobTypeFilter.length > 0 && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Job Type: {jobTypeFilter.length === 1 ? getJobTypeNameById(jobTypeFilter[0]) : `${jobTypeFilter.length} selected`}
              </Badge>
            )}
          </div>
          <div className="text-sm text-muted-foreground">
            Sorted by {sortBy.replace('.', ' ')} ({sortOrder})
          </div>
        </div>
      )}

      {/* Candidates List */}
      <Card>
        <CardHeader>
          <CardTitle>Candidate Applications</CardTitle>
          <CardDescription>
            {isLoading ? (
              'Loading candidates...'
            ) : total > 0 ? (
              <>
                {total} candidate{total !== 1 ? 's' : ''} found
                {totalPages > 1 && ` • Page ${currentPageData} of ${totalPages}`}
                {pageSize !== 10 && ` • Showing ${pageSize} per page`}
              </>
            ) : (
              'No candidates found. Get started by adding your first candidate.'
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="text-muted-foreground">Loading candidates...</div>
            </div>
          ) : candidates.length === 0 ? (
            <div className="text-center py-12">
              <User className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No candidates found</h3>
              <p className="text-muted-foreground mb-4">
                Get started by adding your first candidate.
              </p>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <Plus className="h-4 w-4 mr-2" />
                Add First Candidate
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {candidates.map((candidate: any) => (
                <Card
                  key={candidate.candidateJobId || candidate.id}
                  className="group hover:bg-accent/50 transition-colors duration-200 border border-border rounded-lg !py-0 cursor-pointer"
                  onClick={() => handleViewCandidate(candidate)}
                >
                  <CardContent className="p-3 sm:p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      {/* Left side - Avatar, Name, Role, Skills */}
                      <div className="flex items-center space-x-4 flex-1">
                        <Avatar className="h-10 w-10 sm:h-12 sm:w-12">
                          <AvatarFallback className="text-base sm:text-lg">
                            {getCandidateName(candidate).charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col gap-2">
                            <div className="min-w-0">
                              <div className="font-semibold text-base sm:text-lg truncate">
                                {getCandidateName(candidate)}
                              </div>
                              <div className="text-sm text-muted-foreground truncate">
                                {getCandidateEmail(candidate)}
                              </div>
                            </div>
                            {/* Job Title */}
                            <div className="text-sm text-muted-foreground truncate">
                              {getJobTitle(candidate)}
                            </div>
                            {/* Skills */}
                            {candidate.resumes && candidate.resumes.length > 0 && candidate.resumes[0]?.parsedData?.skills && candidate.resumes[0].parsedData.skills.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {candidate.resumes[0].parsedData.skills.slice(0, 5).map((skill: string, index: number) => (
                                  <Badge key={index} variant="secondary" className="bg-[#0d9488] text-[#ffffff] border-[#0d9488] text-xs">
                                    {skill}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right side - Action Buttons */}
                      <div className="flex items-center justify-center sm:justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 px-3 text-xs flex-1 sm:flex-none justify-center"
                          onClick={() => {
                            if (candidate.resumes && candidate.resumes.length > 0 && candidate.resumes[0]?.resumeUrl) {
                              window.open(candidate.resumes[0].resumeUrl, '_blank', 'noopener,noreferrer');
                            }
                          }}
                          disabled={!candidate.resumes || candidate.resumes.length === 0 || !candidate.resumes[0]?.resumeUrl}
                        >
                          <FileText className="h-3 w-3 mr-1" />
                          <span className="hidden sm:inline">View Resume</span>
                        </Button>


                        {/* Commented out for now - will enable later */}
                        {/* <Button variant="outline" size="sm" className="h-8 px-3 text-xs flex-1 sm:flex-none justify-center">
                          <Mail className="h-3 w-3 mr-1" />
                          <span className="hidden sm:inline">Contact</span>
                        </Button>
                        <Button size="sm" className="h-8 px-3 bg-[#0d9488] hover:bg-[#0d9488]/90 text-xs flex-1 sm:flex-none justify-center">
                          <Clock className="h-3 w-3 mr-1" />
                          <span className="hidden sm:inline">Interview</span>
                        </Button> */}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>


      {/* Pagination */}
      {!isLoading && candidates.length > 0 && totalPages > 1 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="text-sm text-muted-foreground text-center sm:text-left">
                {total > 0 ? (
                  <>
                    Showing {((currentPageData - 1) * pageSize) + 1} to {Math.min(currentPageData * pageSize, total)} of {total} candidates
                    {totalPages > 1 && ` (Page ${currentPageData} of ${totalPages})`}
                  </>
                ) : (
                  'No candidates found'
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
                    let startPage, endPage;

                    if (totalPages <= 5) {
                      // If 5 or fewer pages, show all pages
                      startPage = 1;
                      endPage = totalPages;
                    } else {
                      // Show 5 pages centered around current page when possible
                      startPage = Math.max(1, currentPageData - 2);
                      endPage = Math.min(totalPages, startPage + 4);

                      // Adjust start if we're near the end
                      if (endPage === totalPages) {
                        startPage = Math.max(1, endPage - 4);
                      }
                    }

                    const pages = [];
                    for (let pageNum = startPage; pageNum <= endPage; pageNum++) {
                      // Only show pages that would have data
                      const pageStartIndex = (pageNum - 1) * pageSize;
                      const pageEndIndex = Math.min(total, pageStartIndex + pageSize);
                      const hasData = pageEndIndex > pageStartIndex;

                      if (hasData) {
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
                    }

                    return pages;
                  })()}

                  {/* Last page */}
                  {currentPageData < totalPages - 2 && (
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
                  )}

                  <PaginationItem>
                    <PaginationNext
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPageData + 1))}
                      className={currentPageData >= totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>

              <div className="flex items-center space-x-4">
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

      {/* Candidate Details Drawer */}
      <Sheet open={openDialog} onOpenChange={setOpenDialog}>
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
                        <span className="text-sm">{getCandidateEducation(selectedCandidate) || "N/A"}</span>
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
                          <button
                            className="text-xs text-[#0d9488] hover:text-teal-700 transition-colors duration-200 mt-2 font-medium"
                            onClick={async () => {
                              const jobId = selectedCandidate.job?.id;
                              if (jobId) {
                                try {
                                  setOpenDialog(false);
                                  await new Promise(resolve => setTimeout(resolve, 150));
                                  router.push(`/jobs?jobId=${jobId}`);
                                } catch (error) {
                                  console.error('Error navigating to job details:', error);
                                  setOpenDialog(true);
                                }
                              } else {
                                setOpenDialog(false);
                              }
                            }}
                          >
                            Click to view job details →
                          </button>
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
    </div>
  );
}



"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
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
  Minus
} from "lucide-react";
import { candidatesAPI, jobsMetaAPI, type Candidate } from "@/lib/api-services";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import OfferLetterUploader from "./uploadOfferLetter";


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
  const [searchTerm, setSearchTerm] = useState("");
  const [jobRoleFilter, setJobRoleFilter] = useState("all");
  const [customerFilter, setCustomerFilter] = useState("all");
  const [countryFilter, setCountryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [testStatusFilter, setTestStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("appliedAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCandidates, setSelectedCandidates] = useState<Set<string>>(new Set());
  const [isSendingEmails, setIsSendingEmails] = useState(false);
  const [candidateActiveTab, setCandidateActiveTab] = useState<'overview' | 'skills' | 'testResults' | 'history'>('overview');
  const [showOfferLetterUploader, setShowOfferLetterUploader] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Fetch candidates data with pagination and filters
  const { data: candidatesResponse, isLoading, error, refetch } = useQuery({
    queryKey: ["candidates", "fetch", currentPage, pageSize, searchTerm, jobRoleFilter, sortBy, sortOrder],
    queryFn: () => candidatesAPI.fetchAll({
      page: currentPage,
      limit: pageSize,
      search: searchTerm ? [searchTerm] : undefined,
      jobRoleIds: jobRoleFilter !== "all" ? [jobRoleFilter] : undefined,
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
  }, [searchTerm, jobRoleFilter, sortBy, sortOrder]);




  const jobRoles = getDataFromResponse(jobRolesResponse);
  const customers = getDataFromResponse(customersResponse);
  const countries = getDataFromResponse(countriesResponse);

  const handleViewCandidate = (candidate: any) => {
    setSelectedCandidate(candidate);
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
    const candidateData = candidate.candidate || candidate;
    return candidateData.education || '';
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleClose = () => {
    if (!isUploading) {
      setShowOfferLetterUploader(false);
    }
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

  const testResult = (testResultResponse as any)?.data?.result || [];

  return (
    <div className="container mx-auto p-3 sm:p-4 md:p-6 space-y-4 md:space-y-6">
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
              setSearchTerm("");
              setJobRoleFilter("all");
              setCustomerFilter("all");
              setCountryFilter("all");
              setStatusFilter("all");
              setTestStatusFilter("all");
              setSortBy("appliedAt");
              setSortOrder("desc");
            }}
            className="h-7 px-2 text-xs"
          >
            Clear All
          </Button>
        </div>

        {/* Search and Quick Filters Row */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 mb-3">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
            <Input
              placeholder="Search candidates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-7 h-8 text-sm"
            />
          </div>

          <Select value={jobRoleFilter} onValueChange={setJobRoleFilter}>
            <SelectTrigger className="w-full sm:w-auto min-w-[120px] h-8">
              <SelectValue placeholder="Job Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              {Array.isArray(jobRoles) && jobRoles.map((role) => (
                <SelectItem key={role.id} value={role.id}>
                  {role.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full sm:w-auto min-w-[120px] h-8">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="appliedAt">Date Applied</SelectItem>
              <SelectItem value="updatedAt">Last Updated</SelectItem>
              <SelectItem value="candidate.firstName">First Name</SelectItem>
              <SelectItem value="candidate.lastName">Last Name</SelectItem>
              <SelectItem value="candidate.email">Email</SelectItem>
              <SelectItem value="job.jobRole.name">Job Role</SelectItem>
              <SelectItem value="job.project.name">Project</SelectItem>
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
              <label className="text-xs font-medium text-muted-foreground">Job Role</label>
              <Select value={jobRoleFilter} onValueChange={setJobRoleFilter}>
                <SelectTrigger className="h-8">
                  <SelectValue placeholder="All roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All roles</SelectItem>
                  {Array.isArray(jobRoles) && jobRoles.map((role) => (
                    <SelectItem key={role.id} value={role.id}>
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Customer</label>
              <Select value={customerFilter} onValueChange={setCustomerFilter}>
                <SelectTrigger className="h-8">
                  <SelectValue placeholder="All customers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All customers</SelectItem>
                  {Array.isArray(customers) && customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Country</label>
              <Select value={countryFilter} onValueChange={setCountryFilter}>
                <SelectTrigger className="h-8">
                  <SelectValue placeholder="All countries" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All countries</SelectItem>
                  {Array.isArray(countries) && countries.map((country) => (
                    <SelectItem key={country.id} value={country.id}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Status</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-8">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  {CANDIDATE_STATUSES.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Test Status</label>
              <Select value={testStatusFilter} onValueChange={setTestStatusFilter}>
                <SelectTrigger className="h-8">
                  <SelectValue placeholder="All test statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All test statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="sent">Test Sent</SelectItem>
                  <SelectItem value="completed">Test Completed</SelectItem>
                  <SelectItem value="passed">Test Passed</SelectItem>
                  <SelectItem value="failed">Test Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </Card>

      {/* Results Summary */}
      {(searchTerm || jobRoleFilter !== "all" || customerFilter !== "all" || countryFilter !== "all" || statusFilter !== "all" || testStatusFilter !== "all") && (
        <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Showing {candidates.length} of {total} candidates</span>
            {searchTerm && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Search: "{searchTerm}"
              </Badge>
            )}
            {jobRoleFilter !== "all" && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Role: {getJobRoleName(jobRoleFilter)}
              </Badge>
            )}
            {customerFilter !== "all" && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Customer: {getCustomerNameById(customerFilter)}
              </Badge>
            )}
            {countryFilter !== "all" && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Country: {getCountryNameById(countryFilter)}
              </Badge>
            )}
            {statusFilter !== "all" && (
              <Badge variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                Status: {CANDIDATE_STATUSES.find(s => s.value === statusFilter)?.label}
              </Badge>
            )}
            {testStatusFilter !== "all" && (
              <Badge variant="secondary" className="text-xs">
                Test Status: {testStatusFilter}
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
                          <Upload className="h-3 w-3 mr-1" />
                          <span className="hidden sm:inline">Resume</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 px-3 text-xs flex-1 sm:flex-none justify-center"
                          onClick={() => {
                            setShowOfferLetterUploader(true); // Close after successful upload

                            console.log('Open offer letter uploader for candidate:', candidate.candidateJobId);
                          }}
                        >
                          <Upload className="h-3 w-3 mr-1" />
                          <span className="hidden sm:inline">Upload Offer Letter</span>
                        </Button>
                        {showOfferLetterUploader && (
                          <OfferLetterUploader
                            isOpen={showOfferLetterUploader}
                            candidateId={getCandidateId(candidates[0])}
                            onClose={handleClose}
                            onUploadingChange={setIsUploading}
                            onSuccess={(data) => {
                              console.log('Upload success:', data);
                              setShowOfferLetterUploader(false); // Close after successful upload
                            }}
                          />
                        )}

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
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          <SheetTitle className="sr-only">Candidate Details</SheetTitle>
          {selectedCandidate && (
            <div className="p-6">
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
                    <p className="text-muted-foreground">Candidate • 5+ years</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setOpenDialog(false)}
                >
                  Close
                </Button>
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
                    <Badge className="ml-2 h-5 w-5 rounded-full p-0 text-xs bg-[#0d9488] text-white">
                      0
                    </Badge>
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
                </div>
              </div>

              {/* Tab Content */}
              {candidateActiveTab === 'overview' && (
                <>
                  {/* Contact Information */}
                  <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <h3 className="text-lg font-semibold mb-3">Contact Information</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Email</label>
                        <p className="text-sm">{getCandidateEmail(selectedCandidate) || 'Not provided'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Phone</label>
                        <p className="text-sm">{getCandidatePhone(selectedCandidate)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Professional Summary */}
                  <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <h3 className="text-lg font-semibold mb-3">Professional Summary</h3>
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
                        <span className="text-sm">AI Match Score: N/A</span>
                      </div>
                    </div>
                  </div>

                  {/* Current Application */}
                  <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <h3 className="text-lg font-semibold mb-3">Current Application</h3>
                    <div className="border border-blue-200 rounded-lg p-3 bg-blue-50">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-blue-900">{getJobTitle(selectedCandidate)}</p>
                          <p className="text-sm text-blue-700 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Applied on {formatDate(selectedCandidate.appliedAt)}
                          </p>
                          <p className="text-xs text-blue-600 mt-1">Click to view job details</p>
                        </div>
                        <Badge className={`px-2 py-1 text-xs font-medium ${selectedCandidate.currentStatus?.status === 'OPEN' ? 'bg-green-100 text-green-800 border-green-200' :
                          selectedCandidate.currentStatus?.status === 'DRAFT' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                            selectedCandidate.currentStatus?.status === 'CLOSED' ? 'bg-red-100 text-red-800 border-red-200' :
                              'bg-gray-100 text-gray-800 border-gray-200'
                          }`}>
                          {selectedCandidate.currentStatus?.status || 'DRAFT'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {candidateActiveTab === 'skills' && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedCandidate.resumes && selectedCandidate.resumes.length > 0 && selectedCandidate.resumes[0]?.parsedData?.skills ? (
                      selectedCandidate.resumes[0].parsedData.skills.map((skill: string, index: number) => (
                        <Badge key={index} variant="outline" className="bg-[#0d9488] text-white border-[#0d9488]">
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
                  <h3 className="text-lg font-semibold mb-3">Test Results</h3>
                  <div className="space-y-3">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">Technical Assessment</h4>
                        <div className="flex items-center gap-2">
                          <Star className="h-4 w-4 text-yellow-500" />
                          <span className="font-semibold">
                            {((testResult.score / testResult.maxScore) * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                        <Clock className="h-3 w-3" />
                        {testResult.status === "Completed"
                          ? "Completed"
                          : "In Progress"}
                      </div>

                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-[#0d9488] h-2 rounded-full"
                          style={{
                            width: `${(testResult.score / testResult.maxScore) * 100}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Links to reports if available */}
                    <div className="flex gap-4 mt-3 text-sm">
                      {testResult.pdfReport && (
                        <a
                          href={testResult.pdfReport}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-teal-600 hover:underline"
                        >
                          View PDF Report
                        </a>
                      )}
                      {testResult.htmlReport && (
                        <a
                          href={testResult.htmlReport}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-teal-600 hover:underline"
                        >
                          View HTML Report
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}


              {candidateActiveTab === 'history' && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3">Application History</h3>
                  <div className="space-y-3">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{getJobTitle(selectedCandidate)}</h4>
                          <p className="text-sm text-muted-foreground">Stage: Initial Review</p>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDate(selectedCandidate.appliedAt)}
                          </p>
                        </div>
                        {/* <Badge className="bg-blue-100 text-blue-800 border-blue-200">Applied</Badge> */}
                        <Badge className={`px-2 py-1 text-xs font-medium ${selectedCandidate.currentStatus?.status === 'OPEN' ? 'bg-green-100 text-green-800 border-green-200' :
                          selectedCandidate.currentStatus?.status === 'DRAFT' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                            selectedCandidate.currentStatus?.status === 'CLOSED' ? 'bg-red-100 text-red-800 border-red-200' :
                              'bg-gray-100 text-gray-800 border-gray-200'
                          }`}>
                          {selectedCandidate.currentStatus?.status || 'In process'}
                        </Badge>
                      </div>
                    </div>

                    {/* <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Full Stack Developer</h4>
                          <p className="text-sm text-muted-foreground">Stage: Technical Interview</p>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            2023-12-10
                          </p>
                        </div>
                        <Badge className="bg-gray-100 text-gray-800 border-gray-200">Rejected</Badge>
                      </div>
                    </div> */}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t">
                <Button className="bg-[#0d9488] hover:bg-[#0d9488]/90"
                  disabled>
                  <Send className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
                <Button variant="outline" disabled>
                  <Clock className="h-4 w-4 mr-2" />
                  Schedule Interview
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}



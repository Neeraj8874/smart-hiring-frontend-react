"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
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
  Building,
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
  Check
} from "lucide-react";
import { jobsAPI, jobsMetaAPI, candidatesAPI, type Job, type CandidatesResponse } from "@/lib/api-services";
import { usePageTitle } from "@/hooks/usePageTitle";
import ResumeUploader from "@/components/resume/ResumeUploader";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";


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
  const [searchTerm, setSearchTerm] = useState("");
  
  // Set page title
  usePageTitle("Job Postings - Vrize Smart Hiring");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [jobRoleFilter, setJobRoleFilter] = useState<string>("all");
  const [countryFilter, setCountryFilter] = useState<string>("all");
  const [projectFilter, setProjectFilter] = useState<string>("all");
  const [employmentTypeFilter, setEmploymentTypeFilter] = useState<string>("all");
  const [testRequiredFilter, setTestRequiredFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showResumeUploader, setShowResumeUploader] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'candidates'>('overview');

  // Candidates state
  const [candidateSearchTerm, setCandidateSearchTerm] = useState("");
  const [selectedCandidates, setSelectedCandidates] = useState<Set<string>>(new Set());
  const [isSendingTests, setIsSendingTests] = useState(false);

  // Fetch jobs data with pagination
  const { data: jobsResponse, isLoading, error, refetch } = useQuery({
    queryKey: ["jobs", "fetch", currentPage, pageSize, searchTerm, statusFilter, jobRoleFilter, countryFilter, projectFilter, employmentTypeFilter, testRequiredFilter, sortBy, sortOrder],
    queryFn: () => jobsAPI.fetchAll({
      page: currentPage,
      limit: pageSize,
      search: searchTerm ? [searchTerm] : undefined,
      statuses: statusFilter !== "all" ? [statusFilter] : undefined,
      jobRoleIds: jobRoleFilter !== "all" ? [jobRoleFilter] : undefined,
      countryIds: countryFilter !== "all" ? [countryFilter] : undefined,
      projectIds: projectFilter !== "all" ? [projectFilter] : undefined,
      employmentTypeIds: employmentTypeFilter !== "all" ? [employmentTypeFilter] : undefined,
      isTestRequired: testRequiredFilter !== "all" ? testRequiredFilter === "true" : undefined,
      sortBy: sortBy,
      order: sortOrder,
    }),
  });

  // Fetch metadata for filters
  const { data: jobRolesResponse } = useQuery({
    queryKey: ["job-roles"],
    queryFn: () => jobsMetaAPI.getJobRoles(),
  });

  const { data: countriesResponse } = useQuery({
    queryKey: ["countries"],
    queryFn: () => jobsMetaAPI.getCountries(),
  });

  const { data: projectsResponse } = useQuery({
    queryKey: ["projects"],
    queryFn: () => jobsMetaAPI.getProjects(),
  });

  const { data: employmentTypesResponse } = useQuery({
    queryKey: ["employment-types"],
    queryFn: () => jobsMetaAPI.getEmploymentTypes(),
  });

  // Fetch candidates for the selected job
  const { data: candidatesResponse, isLoading: candidatesLoading, error: candidatesError, refetch: refetchCandidates } = useQuery<CandidatesResponse>({
    queryKey: ["candidates", selectedJob?.id],
    queryFn: () => candidatesAPI.getByJobId(selectedJob!.id),
    enabled: !!selectedJob && activeTab === 'candidates',
  });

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
  const projects = getDataFromResponse(projectsResponse) as MetadataItem[];
  const employmentTypes = getDataFromResponse(employmentTypesResponse) as MetadataItem[];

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

  const getProjectName = (projectId: string) => {
    if (!Array.isArray(projects)) {
      return 'Unknown Project';
    }
    return projects.find(project => project.id === projectId)?.name || 'Unknown Project';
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

  const handleViewJD = () => {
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
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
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
          <Button onClick={() => refetch()} className="flex-1 sm:flex-none">
            <RefreshCw className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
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
              setSearchTerm("");
              setStatusFilter("all");
              setJobRoleFilter("all");
              setCountryFilter("all");
              setProjectFilter("all");
              setEmploymentTypeFilter("all");
              setTestRequiredFilter("all");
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
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
            <Input
              placeholder="Search jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-7 h-8 text-sm"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-auto min-w-[120px] h-8">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {JOB_STATUSES.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full sm:w-auto min-w-[120px] h-8">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">Date Created</SelectItem>
              <SelectItem value="updatedAt">Last Updated</SelectItem>
              <SelectItem value="jobRole.name">Job Role</SelectItem>
              <SelectItem value="project.name">Project</SelectItem>
              <SelectItem value="country.name">Country</SelectItem>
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
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 pt-3 border-t">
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
              <label className="text-xs font-medium text-muted-foreground">Project</label>
              <Select value={projectFilter} onValueChange={setProjectFilter}>
                <SelectTrigger className="h-8">
                  <SelectValue placeholder="All projects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All projects</SelectItem>
                  {Array.isArray(projects) && projects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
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
              <label className="text-xs font-medium text-muted-foreground">Employment Type</label>
              <Select value={employmentTypeFilter} onValueChange={setEmploymentTypeFilter}>
                <SelectTrigger className="h-8">
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All types</SelectItem>
                  {Array.isArray(employmentTypes) && employmentTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Test Required</label>
              <Select value={testRequiredFilter} onValueChange={setTestRequiredFilter}>
                <SelectTrigger className="h-8">
                  <SelectValue placeholder="All jobs" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All jobs</SelectItem>
                  <SelectItem value="true">Test Required</SelectItem>
                  <SelectItem value="false">No Test Required</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </Card>

      {/* Results Summary */}
      {(searchTerm || statusFilter !== "all" || jobRoleFilter !== "all" || countryFilter !== "all" || projectFilter !== "all" || employmentTypeFilter !== "all" || testRequiredFilter !== "all") && (
        <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Showing {filteredJobs.length} of {total} jobs</span>
            {searchTerm && (
              <Badge variant="secondary" className="text-xs">
                Search: "{searchTerm}"
              </Badge>
            )}
            {statusFilter !== "all" && (
              <Badge variant="secondary" className="text-xs">
                Status: {JOB_STATUSES.find(s => s.value === statusFilter)?.label}
              </Badge>
            )}
            {jobRoleFilter !== "all" && (
              <Badge variant="secondary" className="text-xs">
                Role: {getJobRoleName(jobRoleFilter)}
              </Badge>
            )}
            {countryFilter !== "all" && (
              <Badge variant="secondary" className="text-xs">
                Country: {getCountryName(countryFilter)}
              </Badge>
            )}
            {projectFilter !== "all" && (
              <Badge variant="secondary" className="text-xs">
                Project: {getProjectName(projectFilter)}
              </Badge>
            )}
            {employmentTypeFilter !== "all" && (
              <Badge variant="secondary" className="text-xs">
                Type: {employmentTypes.find((t: any) => t.id === employmentTypeFilter)?.name}
              </Badge>
            )}
            {testRequiredFilter !== "all" && (
              <Badge variant="secondary" className="text-xs">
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
                  <Sheet key={job.id}>
                    <SheetTrigger asChild>
                      <Card 
                        className="group hover:bg-accent/50 transition-colors duration-200 border border-border rounded-lg !py-0 cursor-pointer"
                        onClick={() => setSelectedJob(job)}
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
                                    <Building className="h-3 w-3 flex-shrink-0" />
                                    <span className="truncate">{job.project?.name || getProjectName(job.projectId)}</span>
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
                                  <span>0 applications</span>
                                  <span>0 interviews scheduled</span>
                                </div>
                                <span className="hidden sm:inline">•</span>
                                <span>0 offers pending</span>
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
                                  if (selectedJob?.descriptionUrl) {
                                    handleViewJD();
                                  }
                                }}
                                className="h-8 px-3 text-xs flex-1 sm:flex-none justify-center"
                              >
                                <FileText className="h-3 w-3 mr-1" />
                                <span className="hidden sm:inline">View JD</span>
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 px-3 text-xs flex-1 sm:flex-none justify-center"
                              >
                                <Send className="h-3 w-3 mr-1" />
                                <span className="hidden sm:inline">Send Tests</span>
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </SheetTrigger>
                    <SheetContent 
                      side="right" 
                      className="w-full sm:w-[85vw] md:w-[75vw] lg:w-[70vw] xl:w-[65vw] !max-w-[1200px] !sm:max-w-[85vw] !md:max-w-[75vw] !lg:max-w-[70vw] !xl:max-w-[65vw] p-0 job-details-drawer"
                      style={{
                        maxWidth: '1200px !important',
                        width: '85vw !important'
                      }}
                    >
                      <SheetTitle className="sr-only">
                        Job Details - {selectedJob?.jobRole?.name || 'Untitled Job'}
                      </SheetTitle>
                      {selectedJob && (
                        <div className="flex flex-col h-full">
                          {/* Header */}
                          <div className="p-4 sm:p-6 border-b flex-shrink-0">
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                              <div className="flex-1">
                                <h2 className="text-xl sm:text-2xl font-bold mb-2">
                                  {selectedJob.jobRole?.name || getJobRoleName(selectedJob.jobRoleId) || 'Untitled Job'}
                                </h2>
                                <p className="text-muted-foreground text-base sm:text-lg mb-4">
                                  {selectedJob.project?.name || getProjectName(selectedJob.projectId) || 'No department'} • {selectedJob.jobType?.name || 'Full-time'}
                                </p>
                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
                                  <Button variant="outline" size="sm" className="flex items-center justify-center gap-2">
                                    <FileText className="h-4 w-4" />
                                    <span className="hidden sm:inline">Edit Job</span>
                                    <span className="sm:hidden">Edit</span>
                                  </Button>
                                  <Button size="sm" className="flex items-center justify-center gap-2 bg-[#0d9488] hover:bg-[#0d9488]/90">
                                    <ArrowUp className="h-4 w-4" />
                                    <span className="hidden sm:inline">Share Job</span>
                                    <span className="sm:hidden">Share</span>
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Navigation Tabs */}
                          <div className="border-b flex-shrink-0">
                            <div className="flex items-center px-4 sm:px-6">
                              <button 
                                className={`px-3 sm:px-4 py-3 text-sm font-medium relative flex-1 sm:flex-none ${
                                  activeTab === 'overview' 
                                    ? 'text-[#0d9488] border-b-2 border-[#0d9488]' 
                                    : 'text-muted-foreground'
                                }`}
                                onClick={() => setActiveTab('overview')}
                              >
                                <span className="hidden sm:inline">Job Overview</span>
                                <span className="sm:hidden">Overview</span>
                              </button>
                              <button 
                                className={`px-3 sm:px-4 py-3 text-sm font-medium relative flex-1 sm:flex-none ${
                                  activeTab === 'candidates' 
                                    ? 'text-[#0d9488] border-b-2 border-[#0d9488]' 
                                    : 'text-muted-foreground'
                                }`}
                                onClick={() => setActiveTab('candidates')}
                              >
                                <span className="hidden sm:inline">Candidates</span>
                                <span className="sm:hidden">Candidates</span>
                                <Badge className="ml-2 h-5 w-5 rounded-full p-0 text-xs bg-[#0d9488] text-white">
                                  {candidatesResponse?.data?.candidates?.length || 0}
                                </Badge>
                              </button>
                            </div>
                          </div>

                          {/* Content */}
                          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                            {activeTab === 'overview' ? (
                              <>
                                {/* Status Tag */}
                                <div className="mb-6">
                                  <div className="flex items-center justify-between">
                                    <Badge className="bg-green-500 text-white px-3 py-1">
                                      {selectedJob.currentStatus?.status || 'Draft'}
                                    </Badge>
                                    <div className="text-right">
                                      <p className="text-sm text-muted-foreground">Job ID</p>
                                      <p className="text-lg font-mono font-semibold">
                                        {candidatesResponse?.data?.job?.jobId || selectedJob.id}
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                {/* Summary Cards */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                                  <Card className="p-4">
                                    <div className="flex items-center gap-3">
                                      <Users className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground" />
                                      <div>
                                        <p className="text-sm font-medium">Applications</p>
                                        <p className="text-xl sm:text-2xl font-bold">
                                          {candidatesResponse?.data?.candidates?.length || 0}
                                        </p>
                                      </div>
                                    </div>
                                  </Card>
                                  <Card className="p-4">
                                    <div className="flex items-center gap-3">
                                      <Calendar className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground" />
                                      <div>
                                        <p className="text-sm font-medium">Posted</p>
                                        <p className="text-xl sm:text-2xl font-bold">
                                          {selectedJob.createdAt ? new Date(selectedJob.createdAt).toLocaleDateString() : 'N/A'}
                                        </p>
                                      </div>
                                    </div>
                                  </Card>
                                </div>

                                {/* Additional Analytics Cards */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                                  <Card className="p-4">
                                    <div className="flex items-center gap-3">
                                      <MapPin className="h-5 w-5 text-muted-foreground" />
                                      <div>
                                        <p className="text-sm font-medium">Location</p>
                                        <p className="text-lg font-semibold">
                                          {selectedJob.country?.name || 'Remote'}
                                        </p>
                                      </div>
                                    </div>
                                  </Card>
                                  <Card className="p-4">
                                    <div className="flex items-center gap-3">
                                      <Clock className="h-5 w-5 text-muted-foreground" />
                                      <div>
                                        <p className="text-sm font-medium">Job Type</p>
                                        <p className="text-lg font-semibold">
                                          {selectedJob.jobType?.name || 'Full-time'}
                                        </p>
                                      </div>
                                    </div>
                                  </Card>
                                  <Card className="p-4">
                                    <div className="flex items-center gap-3">
                                      <DollarSign className="h-5 w-5 text-muted-foreground" />
                                      <div>
                                        <p className="text-sm font-medium">Salary Range</p>
                                        <p className="text-lg font-semibold">
                                          {getSalaryRange(selectedJob) || 'Competitive'}
                                        </p>
                                      </div>
                                    </div>
                                  </Card>
                                </div>

                                {/* Job Information */}
                                <div className="mb-6">
                                  <h3 className="text-lg font-semibold mb-3">Job Information</h3>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-3">
                                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                        <div>
                                          <p className="text-xs text-muted-foreground">Working Condition</p>
                                          <p className="text-sm font-medium">{selectedJob.workingCondition?.name || 'Remote'}</p>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                        <Clock className="h-4 w-4 text-muted-foreground" />
                                        <div>
                                          <p className="text-xs text-muted-foreground">Employment Type</p>
                                          <p className="text-sm font-medium">{selectedJob.employmentType?.name || 'Full-time'}</p>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                                        <div>
                                          <p className="text-xs text-muted-foreground">Salary Range</p>
                                          <p className="text-sm font-medium">{getSalaryRange(selectedJob) || 'Competitive'}</p>
                                        </div>
                                      </div>
                                    </div>
                                    <div className="space-y-3">
                                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                        <Users className="h-4 w-4 text-muted-foreground" />
                                        <div>
                                          <p className="text-xs text-muted-foreground">Job Role</p>
                                          <p className="text-sm font-medium">{selectedJob.jobRole?.name || 'N/A'}</p>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                        <div>
                                          <p className="text-xs text-muted-foreground">Country</p>
                                          <p className="text-sm font-medium">{selectedJob.country?.name || 'Remote'}</p>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                                        <div>
                                          <p className="text-xs text-muted-foreground">Test Required</p>
                                          <p className="text-sm font-medium">{selectedJob.isTestRequired ? 'Yes' : 'No'}</p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Department */}
                                <div className="mb-6">
                                  <h3 className="text-lg font-semibold mb-3">Department</h3>
                                  <Badge variant="outline" className="bg-gray-100 text-gray-800">
                                    {selectedJob.project?.name || 'N/A'}
                                  </Badge>
                                </div>

                                {/* Candidate Analytics Summary */}
                                {candidatesResponse?.data?.summary && (
                                  <div className="mb-6">
                                    <h3 className="text-lg font-semibold mb-3">Candidate Analytics</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                      <Card className="p-4 bg-blue-50 border-blue-200">
                                        <div className="text-center">
                                          <p className="text-sm text-blue-600 font-medium">Total Candidates</p>
                                          <p className="text-2xl font-bold text-blue-800">
                                            {candidatesResponse.data.summary.totalCandidates}
                                          </p>
                                        </div>
                                      </Card>
                                      <Card className="p-4 bg-green-50 border-green-200">
                                        <div className="text-center">
                                          <p className="text-sm text-green-600 font-medium">With Resumes</p>
                                          <p className="text-2xl font-bold text-green-800">
                                            {candidatesResponse.data.summary.candidatesWithResumes}
                                          </p>
                                        </div>
                                      </Card>
                                      <Card className="p-4 bg-purple-50 border-purple-200">
                                        <div className="text-center">
                                          <p className="text-sm text-purple-600 font-medium">Test Reports</p>
                                          <p className="text-2xl font-bold text-purple-800">
                                            {candidatesResponse.data.summary.candidatesWithTestReports}
                                          </p>
                                        </div>
                                      </Card>
                                      <Card className="p-4 bg-orange-50 border-orange-200">
                                        <div className="text-center">
                                          <p className="text-sm text-orange-600 font-medium">Passed Tests</p>
                                          <p className="text-2xl font-bold text-orange-800">
                                            {candidatesResponse.data.summary.candidatesWithPassedTests}
                                          </p>
                                        </div>
                                      </Card>
                                    </div>
                                    
                                    {/* Status Breakdown */}
                                    {candidatesResponse.data.summary.candidatesByStatus && 
                                     Object.keys(candidatesResponse.data.summary.candidatesByStatus).length > 0 && (
                                      <div className="mt-4">
                                        <h4 className="text-md font-medium mb-2 text-gray-700">Status Breakdown</h4>
                                        <div className="flex flex-wrap gap-2">
                                          {Object.entries(candidatesResponse.data.summary.candidatesByStatus).map(([status, count]) => (
                                            <Badge key={status} variant="secondary" className="px-3 py-1">
                                              {status}: {count}
                                            </Badge>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Description */}
                                <div className="mb-6">
                                  <h3 className="text-lg font-semibold mb-3">Description</h3>
                                  <p className="text-sm text-muted-foreground">
                                    {selectedJob.jobSummary || 'No description available.'}
                                  </p>
                                </div>

                                {/* Job Description */}
                                {selectedJob.description && (
                                  <div className="mb-6">
                                    <h3 className="text-lg font-semibold mb-3">Job Description</h3>
                                    <div className="prose prose-sm max-w-none">
                                      <div 
                                        className="text-muted-foreground leading-relaxed"
                                        dangerouslySetInnerHTML={{ __html: selectedJob.description }}
                                      />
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
                                          await candidatesAPI.sendTestLinks([{
                                            jobId: selectedJob!.id,
                                            userId: "current-user-id", // Replace with actual user ID
                                            candidateIds: Array.from(selectedCandidates)
                                          }]);
                                          setSelectedCandidates(new Set());
                                          // Show success message
                                        } catch (error) {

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
                                    <Button className="bg-[#0d9488] hover:bg-[#0d9488]/90">
                                      <Upload className="h-4 w-4 mr-2" />
                                      <span className="hidden sm:inline">Upload Resume</span>
                                      <span className="sm:hidden">Upload</span>
                                    </Button>
                                  </div>
                                </div>

                                {/* Candidates Table */}
                                <div className="space-y-3">
                                  {/* Table Header - Hidden on mobile */}
                                  <div className="hidden sm:grid grid-cols-4 gap-4 text-sm font-medium text-muted-foreground pb-3 border-b border-gray-200">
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
                                    <div>Skills</div>
                                    <div>Status</div>
                                    <div>Actions</div>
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
                                          <div key={candidate.id} className="block sm:grid sm:grid-cols-4 sm:gap-4 sm:items-center py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                            <div className="flex items-center gap-3 mb-2 sm:mb-0">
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
                                              <Avatar className="h-8 w-8">
                                                <AvatarFallback className="bg-gray-200 text-gray-700">
                                                  {candidate.firstName?.charAt(0) || candidate.lastName?.charAt(0) || 'C'}
                                                </AvatarFallback>
                                              </Avatar>
                                              <div>
                                                <div className="font-medium">
                                                  {candidate.firstName && candidate.lastName 
                                                    ? `${candidate.firstName} ${candidate.lastName}` 
                                                    : candidate.email?.split('@')[0] || 'Unknown'
                                                  }
                                                </div>
                                                <div className="text-sm text-muted-foreground">
                                                  {candidate.email || 'No email'}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                  {candidate.hasResume ? 'Resume Available' : 'No Resume'}
                                                </div>
                                              </div>
                                            </div>
                                            <div className="mb-2 sm:mb-0">
                                              <div className="sm:hidden text-sm font-medium text-muted-foreground mb-1">Skills:</div>
                                              <div className="space-y-1">
                                                {candidate.latestResume?.parsedData?.skills && candidate.latestResume.parsedData.skills.length > 0 ? (
                                                  <>
                                                    <div className="flex flex-wrap gap-1">
                                                      {candidate.latestResume.parsedData.skills.slice(0, 3).map((skill: string, index: number) => (
                                                        <Badge key={index} variant="outline" className="text-xs px-2 py-0.5 bg-gray-50 border-gray-200 text-gray-700">
                                                          {skill}
                                                        </Badge>
                                                      ))}
                                                    </div>
                                                    {candidate.latestResume.parsedData.skills.length > 3 && (
                                                      <div className="text-xs text-muted-foreground">
                                                        +{candidate.latestResume.parsedData.skills.length - 3} more skills
                                                      </div>
                                                    )}
                                                  </>
                                                ) : (
                                                  <span className="text-xs text-muted-foreground">No skills listed</span>
                                                )}
                                              </div>
                                            </div>
                                            <div className="mb-2 sm:mb-0">
                                              <div className="sm:hidden text-sm font-medium text-muted-foreground mb-1">Status:</div>
                                              <Badge className={`${
                                                candidate.status === 'APPLIED' ? 'bg-green-100 text-green-800 border-green-200' :
                                                candidate.status === 'INTERVIEWING' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                                                candidate.status === 'SCREENING' ? 'bg-gray-100 text-gray-800 border-gray-200' :
                                                'bg-gray-100 text-gray-800 border-gray-200'
                                              } px-3 py-1 text-xs font-medium`}>
                                                {candidate.status || 'Unknown'}
                                              </Badge>
                                            </div>
                                            <div className="mb-2 sm:mb-0">
                                              <div className="sm:hidden text-sm font-medium text-muted-foreground mb-1">Actions:</div>
                                              <div className="flex items-center gap-2">
                                                <Button
                                                  variant="outline"
                                                  size="sm"
                                                  className="h-8 w-8 p-0"
                                                  onClick={() => {
                                                    // Handle view candidate details
                                                  }}
                                                >
                                                  <Eye className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                  variant="outline"
                                                  size="sm"
                                                  className="h-8 w-8 p-0"
                                                  onClick={() => {
                                                    // Handle send individual test
                                                    const newSelected = new Set(selectedCandidates);
                                                    newSelected.add(candidate.candidateId);
                                                    setSelectedCandidates(newSelected);
                                                  }}
                                                >
                                                  <Send className="h-4 w-4" />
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
          jobId={selectedJob.id}
          jobTitle={selectedJob.jobRole?.name || getJobRoleName(selectedJob.jobRoleId)}
          onClose={() => setShowResumeUploader(false)}
          onSuccess={(data) => {
  
            setShowResumeUploader(false);
            // Optionally refresh the page or show a success message
          }}
        />
      )}
    </div>
  );
}





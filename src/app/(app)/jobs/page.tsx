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
  Trash2, 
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
  Lock
} from "lucide-react";
import { jobsAPI, jobsMetaAPI, type Job } from "@/lib/api-services";
import { usePageTitle } from "@/hooks/usePageTitle";
import ResumeUploader from "@/components/resume/ResumeUploader";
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

  // Helper function to get data from API responses
  const getDataFromResponse = (response: any) => {
    if (Array.isArray(response)) return response;
    if (response?.data?.items) return response.data.items;
    if (response?.data) return Array.isArray(response.data) ? response.data : response.data;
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
  const jobRoles = getDataFromResponse(jobRolesResponse);
  const countries = getDataFromResponse(countriesResponse);
  const projects = getDataFromResponse(projectsResponse);
  const employmentTypes = getDataFromResponse(employmentTypesResponse);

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
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Jobs</h1>
          <p className="text-muted-foreground">
            Manage and track all job postings
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button 
            onClick={() => router.push('/jobs/create')}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Plus className="mr-2 h-4 w-4" />
            Create Job
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-blue-500 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">Total Jobs</span>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold">{total}</div>
              <p className="text-xs text-muted-foreground">
                {filteredJobs.length} visible
              </p>
            </div>
          </div>
        </Card>
        <Card className="border-l-4 border-l-green-500 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium">Open Positions</span>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold">
                {jobs?.filter((job: Job) => job.currentStatus?.status === 'OPEN').length || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Active
              </p>
            </div>
          </div>
        </Card>
        <Card className="border-l-4 border-l-yellow-500 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-yellow-500" />
              <span className="text-sm font-medium">Draft Jobs</span>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold">
                {jobs?.filter((job: Job) => job.currentStatus?.status === 'DRAFT').length || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Pending
              </p>
            </div>
          </div>
        </Card>
        <Card className="border-l-4 border-l-orange-500 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-orange-500" />
              <span className="text-sm font-medium">Test Required</span>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold">
                {jobs?.filter((job: Job) => job.isTestRequired).length || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                With assessments
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Compact Search and Filters */}
      <Card className="p-4">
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
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
            <Input
              placeholder="Search jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-7 h-8 text-sm"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-auto min-w-[120px] h-8">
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
            <SelectTrigger className="w-auto min-w-[120px] h-8">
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
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 pt-3 border-t">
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
            <div className="space-y-4">
              {filteredJobs.map((job: Job) => {
                const statusConfig = JOB_STATUSES.find(s => s.value === (job.currentStatus?.status || 'DRAFT'));
                
                return (
                  <Card key={job.id} className="group hover:shadow-md transition-all duration-200 border-l-4 border-l-primary/20 hover:border-l-primary/50">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        {/* Left side - Job info */}
                        <div className="flex items-center gap-4 flex-1">
                          <Avatar className="h-12 w-12 bg-primary/10">
                            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                              {(job.jobRole?.name || getJobRoleName(job.jobRoleId)).charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold text-lg truncate">
                                {job.jobRole?.name || getJobRoleName(job.jobRoleId)}
                              </h3>
                              {getStatusBadge(job.currentStatus?.status || 'DRAFT')}
                              {!isJobEditable(job) && (
                                <Badge variant="outline" className="border-gray-300 text-gray-500 text-xs">
                                  <Lock className="h-3 w-3 mr-1" />
                                  Read Only
                                </Badge>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-6 text-sm text-muted-foreground mb-2">
                              <span className="flex items-center gap-1">
                                <Building className="h-4 w-4" />
                                {job.project?.name || getProjectName(job.projectId)}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                {job.country?.name || getCountryName(job.countryId)}
                              </span>
                              <span className="flex items-center gap-1">
                                <DollarSign className="h-4 w-4" />
                                {getSalaryRange(job)}
                              </span>
                              {job.createdAt && (
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-4 w-4" />
                                  {formatDate(job.createdAt)}
                                </span>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-4">
                              {job.jobType && (
                                <Badge variant="outline" className="text-xs">
                                  {job.jobType.name}
                                </Badge>
                              )}
                              {job.employmentType && (
                                <Badge variant="outline" className="text-xs">
                                  {job.employmentType.name}
                                </Badge>
                              )}
                              {job.isTestRequired && (
                                <Badge variant="outline" className="border-orange-200 text-orange-700 text-xs">
                                  Test Required
                                </Badge>
                              )}
                              {job.jobSkills && job.jobSkills.length > 0 && (
                                <span className="text-xs text-muted-foreground">
                                  {job.jobSkills.length} skills required
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        {/* Right side - Actions */}
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedJob(job);
                              setShowResumeUploader(true);
                            }}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground border-primary"
                          >
                            <Upload className="h-4 w-4 mr-2" />
                            Upload Resumes
                          </Button>
                          <Sheet>
                            <SheetTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedJob(job)}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </Button>
                            </SheetTrigger>
                            <SheetContent side="right" className="w-[50vw] min-w-[600px] max-w-[900px] p-0">
                              {selectedJob && (
                                <div className="flex flex-col h-full">
                                  {/* Header */}
                                  <div className="bg-accent text-accent-foreground p-6 flex-shrink-0">
                                    <div className="flex items-start justify-between">
                                      <div className="flex-1">
                                        <h2 className="text-2xl font-bold mb-2">
                                          {selectedJob.jobRole?.name || getJobRoleName(selectedJob.jobRoleId)}
                                        </h2>
                                        <p className="text-muted-foreground text-lg mb-3">
                                          {selectedJob.project?.name || getProjectName(selectedJob.projectId)} • {selectedJob.country?.name || getCountryName(selectedJob.countryId)}
                                        </p>
                                        <div className="flex items-center gap-3">
                                          {getStatusBadge(selectedJob.currentStatus?.status || 'DRAFT')}
                                          {selectedJob.isTestRequired && (
                                            <Badge variant="secondary" className="bg-orange-100 text-orange-800 border-orange-200">
                                              Test Required
                                            </Badge>
                                          )}
                                          {selectedJob.jobType && (
                                            <Badge variant="outline">
                                              {selectedJob.jobType.name}
                                            </Badge>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Content */}
                                  <div className="flex-1 overflow-y-auto">
                                                                         {/* Key Details */}
                                     <div className="p-6 border-b">
                                       <h3 className="text-lg font-semibold mb-4">Job Details</h3>
                                       <div className="grid grid-cols-2 gap-4">
                                         <div>
                                           <label className="text-sm font-medium text-muted-foreground">Salary Range</label>
                                           <p className="font-medium">{getSalaryRange(selectedJob)}</p>
                                         </div>
                                         <div>
                                           <label className="text-sm font-medium text-muted-foreground">Employment Type</label>
                                           <p className="font-medium">{selectedJob.employmentType?.name || 'Not specified'}</p>
                                         </div>
                                         <div>
                                           <label className="text-sm font-medium text-muted-foreground">Working Condition</label>
                                           <p className="font-medium">{selectedJob.workingCondition?.name || 'Not specified'}</p>
                                         </div>
                                         <div>
                                           <label className="text-sm font-medium text-muted-foreground">Test Required</label>
                                           <p className="font-medium">{selectedJob.isTestRequired ? 'Yes' : 'No'}</p>
                                         </div>
                                         <div>
                                           <label className="text-sm font-medium text-muted-foreground">Created</label>
                                           <p className="font-medium">{selectedJob.createdAt ? formatDate(selectedJob.createdAt) : 'Not specified'}</p>
                                         </div>
                                         <div>
                                           <label className="text-sm font-medium text-muted-foreground">Last Updated</label>
                                           <p className="font-medium">{selectedJob.updatedAt ? formatDate(selectedJob.updatedAt) : 'Not specified'}</p>
                                         </div>
                                       </div>
                                     </div>



                                     {/* Qualifications */}
                                     {selectedJob.jobDetails?.jobDetailQualifications && selectedJob.jobDetails.jobDetailQualifications.length > 0 && (
                                       <div className="p-6 border-b">
                                         <h3 className="text-lg font-semibold mb-4">Minimum Qualifications</h3>
                                         <div className="space-y-2">
                                           {selectedJob.jobDetails.jobDetailQualifications.map((qualification, index) => (
                                             <div key={index} className="flex items-center gap-2">
                                               <div className="w-2 h-2 bg-primary rounded-full"></div>
                                               <span className="text-sm">{qualification.qualification.name}</span>
                                             </div>
                                           ))}
                                         </div>
                                       </div>
                                     )}

                                     {/* Job Summary */}
                                     {selectedJob.jobSummary && (
                                       <div className="p-6 border-b">
                                         <h3 className="text-lg font-semibold mb-4">Job Summary</h3>
                                         <div className="bg-muted rounded-lg p-4">
                                           <div 
                                             className="text-sm leading-relaxed prose prose-sm max-w-none"
                                             dangerouslySetInnerHTML={{ __html: selectedJob.jobSummary }}
                                           />
                                         </div>
                                       </div>
                                     )}

                                     {/* Working Condition Note */}
                                     {selectedJob.jobDetails?.workingConditionNote && (
                                       <div className="p-6 border-b">
                                         <h3 className="text-lg font-semibold mb-4">Working Condition Notes</h3>
                                         <div className="bg-muted rounded-lg p-4">
                                           <div 
                                             className="text-sm leading-relaxed prose prose-sm max-w-none"
                                             dangerouslySetInnerHTML={{ __html: selectedJob.jobDetails.workingConditionNote }}
                                           />
                                         </div>
                                       </div>
                                     )}

                                                                         {/* Skills */}
                                     {selectedJob.jobSkills && selectedJob.jobSkills.length > 0 && (
                                       <div className="p-6 border-b">
                                         <h3 className="text-lg font-semibold mb-4">Required Skills</h3>
                                         <div className="space-y-3">
                                           {/* Primary Skills */}
                                           {selectedJob.jobSkills.filter(skill => skill.type === 'PRIMARY').length > 0 && (
                                             <div>
                                               <h4 className="text-sm font-medium text-muted-foreground mb-2">Primary Skills</h4>
                                               <div className="flex flex-wrap gap-2">
                                                 {selectedJob.jobSkills
                                                   .filter(skill => skill.type === 'PRIMARY')
                                                   .map((skill, index) => (
                                                     <Badge key={index} variant="default" className="text-sm bg-primary text-primary-foreground">
                                                       {skill.skill.name} ({skill.skillLevel.name})
                                                     </Badge>
                                                   ))}
                                               </div>
                                             </div>
                                           )}
                                           
                                           {/* Secondary Skills */}
                                           {selectedJob.jobSkills.filter(skill => skill.type === 'SECONDARY').length > 0 && (
                                             <div>
                                               <h4 className="text-sm font-medium text-muted-foreground mb-2">Secondary Skills</h4>
                                               <div className="flex flex-wrap gap-2">
                                                 {selectedJob.jobSkills
                                                   .filter(skill => skill.type === 'SECONDARY')
                                                   .map((skill, index) => (
                                                     <Badge key={index} variant="secondary" className="text-sm">
                                                       {skill.skill.name} ({skill.skillLevel.name})
                                                     </Badge>
                                                   ))}
                                               </div>
                                             </div>
                                           )}
                                         </div>
                                       </div>
                                     )}

                                    {/* JD File Section */}
                                    {selectedJob.descriptionUrl && (
                                      <div className="p-6 border-b">
                                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                          <FileText className="h-5 w-5 text-blue-600" />
                                          Job Description File
                                        </h3>
                                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                          <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                              <FileText className="h-8 w-8 text-blue-600" />
                                              <div>
                                                <div className="font-medium text-blue-900">JD Document</div>
                                                <div className="text-sm text-blue-700">
                                                  Job Description Document
                                                </div>
                                              </div>
                                            </div>
                                            <div className="flex gap-2">
                                              <Button 
                                                variant="outline" 
                                                size="sm" 
                                                className="text-blue-600 border-blue-200 hover:bg-blue-50"
                                                onClick={handleDownloadJD}
                                                disabled={!selectedJob?.descriptionUrl}
                                              >
                                                <Download className="h-4 w-4 mr-2" />
                                                Download
                                              </Button>
                                              <Button 
                                                variant="outline" 
                                                size="sm" 
                                                className="text-blue-600 border-blue-200 hover:bg-blue-50"
                                                onClick={handleViewJD}
                                                disabled={!selectedJob?.descriptionUrl}
                                              >
                                                <ExternalLink className="h-4 w-4 mr-2" />
                                                View JD
                                              </Button>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    )}

                                    {/* Job Description */}
                                    {selectedJob.description && (
                                      <div className="p-6">
                                        <h3 className="text-lg font-semibold mb-4">Job Description</h3>
                                        <div className="prose prose-sm max-w-none">
                                          <div 
                                            className="text-muted-foreground leading-relaxed"
                                            dangerouslySetInnerHTML={{ __html: selectedJob.description }}
                                          />
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                  {/* Footer Actions */}
                                  <div className="p-6 border-t bg-gray-50">
                                    <div className="flex gap-3 justify-center">
                                      <Button 
                                        className={`${isJobEditable(selectedJob) 
                                          ? 'bg-primary hover:bg-primary/90 text-primary-foreground' 
                                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                                        onClick={() => isJobEditable(selectedJob) && router.push(`/jobs/create/${selectedJob.id}`)}
                                        disabled={!isJobEditable(selectedJob)}
                                        title={getEditRestrictionMessage(selectedJob)}
                                      >
                                        <Edit className="h-4 w-4 mr-2" />
                                        Edit Job
                                      </Button>
                                      <Button 
                                        className="bg-primary hover:bg-primary/90 text-primary-foreground"
                                      >
                                        <Users className="h-4 w-4 mr-2" />
                                        View Candidates
                                      </Button>
                                      <Button 
                                        className="bg-primary hover:bg-primary/90 text-primary-foreground"
                                        onClick={() => setShowResumeUploader(true)}
                                      >
                                        <Upload className="h-4 w-4 mr-2" />
                                        Upload Resumes
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </SheetContent>
                          </Sheet>
                          
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                onClick={() => isJobEditable(job) && router.push(`/jobs/create/${job.id}`)}
                                className={!isJobEditable(job) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                                title={getEditRestrictionMessage(job)}
                              >
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Job
                                {!isJobEditable(job) && (
                                  <span className="ml-auto text-xs text-muted-foreground">
                                    (Not Editable)
                                  </span>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Users className="mr-2 h-4 w-4" />
                                View Candidates
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => {
                                setSelectedJob(job);
                                setShowResumeUploader(true);
                              }}>
                                <Upload className="mr-2 h-4 w-4" />
                                Upload Resumes
                              </DropdownMenuItem>
                              {job.descriptionUrl && (
                                <>
                                  <DropdownMenuItem onClick={handleViewJD}>
                                    <ExternalLink className="mr-2 h-4 w-4" />
                                    View JD
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={handleDownloadJD}>
                                    <Download className="mr-2 h-4 w-4" />
                                    Download JD
                                  </DropdownMenuItem>
                                </>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-red-600">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete Job
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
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
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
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

      {/* Resume Uploader Modal */}
      {showResumeUploader && selectedJob && (
        <ResumeUploader
          jobId={selectedJob.id}
          jobTitle={selectedJob.jobRole?.name || getJobRoleName(selectedJob.jobRoleId)}
          onClose={() => setShowResumeUploader(false)}
          onSuccess={(data) => {
            console.log('Resume upload successful:', data);
            setShowResumeUploader(false);
            // Optionally refresh the page or show a success message
          }}
        />
      )}
    </div>
  );
}





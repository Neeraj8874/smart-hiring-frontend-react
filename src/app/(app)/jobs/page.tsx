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
  SheetDescription,
  SheetHeader,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  ExternalLink
} from "lucide-react";
import { jobsAPI, jobsMetaAPI, type Job } from "@/lib/api-services";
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
  { value: 'DRAFT', label: 'Draft', color: 'bg-gray-100 text-gray-800' },
  { value: 'OPEN', label: 'Open', color: 'bg-green-100 text-green-800' },
  { value: 'CLOSED', label: 'Closed', color: 'bg-red-100 text-red-800' },
  { value: 'ON_HOLD', label: 'On Hold', color: 'bg-yellow-100 text-yellow-800' }
];

export default function JobsPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [jobRoleFilter, setJobRoleFilter] = useState<string>("all");
  const [countryFilter, setCountryFilter] = useState<string>("all");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showFilters, setShowFilters] = useState(false);

  // Fetch jobs data with pagination
  const { data: jobsResponse, isLoading, error, refetch } = useQuery({
    queryKey: ["jobs", "fetch", currentPage, pageSize, searchTerm, statusFilter, jobRoleFilter, countryFilter],
    queryFn: () => jobsAPI.fetchAll({
      page: currentPage,
      limit: pageSize,
      search: searchTerm ? [searchTerm] : undefined,
      statuses: statusFilter !== "all" ? [statusFilter] : undefined,
      jobRoleIds: jobRoleFilter !== "all" ? [jobRoleFilter] : undefined,
      countryIds: countryFilter !== "all" ? [countryFilter] : undefined,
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

  // Helper function to get data from API responses
  const getDataFromResponse = (response: any) => {
    if (Array.isArray(response)) return response;
    if (response?.data?.items) return response.data.items; // For job roles, skills, etc.
    if (response?.data) return Array.isArray(response.data) ? response.data : response.data;
    return [];
  };

  // Extract data from nested responses
  const jobRoles = getDataFromResponse(jobRolesResponse);
  const countries = getDataFromResponse(countriesResponse);
  const projects = getDataFromResponse(projectsResponse);

  // Extract jobs from the nested response structure
  const jobs = jobsResponse?.data?.jobs || [];
  const pagination = jobsResponse?.data?.pagination;
  const total = pagination?.totalItems || 0;
  const totalPages = pagination?.totalPages || 1;
  const currentPageData = pagination?.page || 1;

  // Debug: Log API responses
  console.log('API Responses:', {
    countriesResponse,
    countries,
    jobRolesResponse,
    jobRoles,
    projectsResponse,
    projects
  });

  // Jobs are now filtered server-side, so we use the jobs directly
  const filteredJobs = jobs;

  const getJobRoleName = (jobRoleId: string) => {
    if (!Array.isArray(jobRoles)) {
      console.warn('jobRoles is not an array:', jobRoles);
      return 'Unknown Role';
    }
    return jobRoles.find(role => role.id === jobRoleId)?.name || 'Unknown Role';
  };

  const getProjectName = (projectId: string) => {
    if (!Array.isArray(projects)) {
      console.warn('projects is not an array:', projects);
      return 'Unknown Project';
    }
    return projects.find(project => project.id === projectId)?.name || 'Unknown Project';
  };

  const getCountryName = (countryId: string) => {
    if (!Array.isArray(countries)) {
      console.warn('countries is not an array:', countries);
      return 'Unknown Country';
    }
    return countries.find(country => country.id === countryId)?.name || 'Unknown Country';
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = JOB_STATUSES.find(s => s.value === status);
    return (
      <Badge variant="secondary" className={statusConfig?.color || 'bg-gray-100 text-gray-800'}>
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
      // You could add a toast notification here
    }
  };

  const handleViewJD = () => {
    if (!selectedJob?.descriptionUrl) {
      console.warn('No JD file URL available');
      return;
    }

    // Open in new tab
    window.open(selectedJob.descriptionUrl, '_blank', 'noopener,noreferrer');
  };

  const getSkillsDisplay = (job: Job) => {
    if (!job.jobSkills || job.jobSkills.length === 0) return "No skills specified";
    return job.jobSkills.slice(0, 3).map(skill => skill.skill.name).join(", ") + 
           (job.jobSkills.length > 3 ? ` +${job.jobSkills.length - 3} more` : "");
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
          <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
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
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Jobs</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{jobs?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              {filteredJobs.length} currently visible
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Positions</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {jobs?.filter(job => job.currentStatus?.status === 'OPEN').length || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Active job postings
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Draft Jobs</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {jobs?.filter(job => job.currentStatus?.status === 'DRAFT').length || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Pending publication
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Test Required</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {jobs?.filter(job => job.isTestRequired).length || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Jobs with assessments
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      {showFilters && (
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search jobs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    {JOB_STATUSES.map((status) => (
                      <SelectItem key={status.value} value={status.value}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Job Role</label>
                <Select value={jobRoleFilter} onValueChange={setJobRoleFilter}>
                  <SelectTrigger>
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
              <div className="space-y-2">
                <label className="text-sm font-medium">Country</label>
                <Select value={countryFilter} onValueChange={setCountryFilter}>
                  <SelectTrigger>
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
            </div>
          </CardContent>
        </Card>
      )}

      {/* Jobs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Job Postings</CardTitle>
          <CardDescription>
            A list of all job postings in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-16 bg-muted rounded"></div>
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
              {filteredJobs.map((job: Job) => (
                <Card key={job.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback>
                              {(job.jobRole?.name || getJobRoleName(job.jobRoleId)).charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-semibold text-lg">
                              {job.jobRole?.name || getJobRoleName(job.jobRoleId)}
                            </h3>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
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
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-2">
                          {getStatusBadge(job.currentStatus?.status || 'DRAFT')}
                          {job.isTestRequired && (
                            <Badge variant="outline" className="border-orange-200 text-orange-700">
                              Test Required
                            </Badge>
                          )}
                          {job.jobType && (
                            <Badge variant="outline">
                              {job.jobType.name}
                            </Badge>
                          )}
                        </div>
                        
                        {job.jobSkills && job.jobSkills.length > 0 && (
                          <div>
                            <p className="text-sm text-muted-foreground">
                              <strong>Skills:</strong> {getSkillsDisplay(job)}
                            </p>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Sheet>
                          <SheetTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedJob(job)}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              View
                            </Button>
                                                      </SheetTrigger>
                          <SheetContent side="right" className="!w-[500px] sm:!w-[60vw] !max-w-none p-0 overflow-hidden transition-all duration-300 ease-in-out">
                            {selectedJob && (
                              <div className="flex flex-col h-full">
                                <SheetTitle className="sr-only">
                                  Job Details - {selectedJob.jobRole?.name || getJobRoleName(selectedJob.jobRoleId)}
                                </SheetTitle>
                                {/* Header */}
                                <div className="bg-gradient-to-r from-card to-card/80 text-card-foreground p-6 flex-shrink-0">
                                  <div className="flex items-center justify-between mb-4">
                                    <div>
                                      <h2 className="text-2xl font-bold mb-2">
                                        {selectedJob.jobRole?.name || getJobRoleName(selectedJob.jobRoleId)}
                                      </h2>
                                      <p className="text-muted-foreground text-lg">
                                        {selectedJob.project?.name || getProjectName(selectedJob.projectId)} • {selectedJob.country?.name || getCountryName(selectedJob.countryId)}
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {getStatusBadge(selectedJob.currentStatus?.status || 'DRAFT')}
                                      {selectedJob.isTestRequired && (
                                        <Badge variant="secondary" className="bg-orange-100 text-orange-800 border-orange-200">
                                          Test Required
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                {/* Scrollable Content */}
                                <div className="flex-1 overflow-y-auto">
                                  {/* Stats Cards */}
                                  <div className="p-6 border-b bg-white">
                                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                                                      <div className="bg-muted border border-border rounded-lg p-4">
                                  <div className="text-sm text-muted-foreground mb-1">Salary Range</div>
                                  <div className="font-semibold text-foreground">{getSalaryRange(selectedJob)}</div>
                                </div>
                                <div className="bg-muted border border-border rounded-lg p-4">
                                  <div className="text-sm text-muted-foreground mb-1">Job Type</div>
                                  <div className="font-semibold text-foreground">{selectedJob.jobType?.name || 'Not specified'}</div>
                                </div>
                                <div className="bg-muted border border-border rounded-lg p-4">
                                  <div className="text-sm text-muted-foreground mb-1">Employment</div>
                                  <div className="font-semibold text-foreground">{selectedJob.employmentType?.name || 'Not specified'}</div>
                                </div>
                                <div className="bg-muted border border-border rounded-lg p-4">
                                  <div className="text-sm text-muted-foreground mb-1">Skills</div>
                                  <div className="font-semibold text-foreground">{selectedJob.jobSkills?.length || 0} Required</div>
                                      </div>
                                    </div>
                                  </div>

                                  {/* JD File Section */}
                                  {selectedJob.descriptionUrl && (
                                    <div className="p-6 border-b bg-white">
                                      <h3 className="text-lg font-semibold mb-4 text-gray-900 flex items-center gap-2">
                                        <FileText className="h-5 w-5 text-red-600" />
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
                                              View
                                            </Button>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {/* Job Information */}
                                  <div className="p-6 border-b bg-white">
                                    <h3 className="text-lg font-semibold mb-4 text-gray-900">Job Information</h3>
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                      <div className="space-y-4">
                                        <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                          <span className="text-sm text-gray-600">Status</span>
                                          <span className="text-sm font-medium text-gray-900">{selectedJob.currentStatus?.status || 'DRAFT'}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                          <span className="text-sm text-gray-600">Job Type</span>
                                          <span className="text-sm font-medium text-gray-900">{selectedJob.jobType?.name || 'Not specified'}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                          <span className="text-sm text-gray-600">Employment Type</span>
                                          <span className="text-sm font-medium text-gray-900">{selectedJob.employmentType?.name || 'Not specified'}</span>
                                        </div>
                                      </div>
                                      <div className="space-y-4">
                                        <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                          <span className="text-sm text-gray-600">Working Condition</span>
                                          <span className="text-sm font-medium text-gray-900">{selectedJob.workingCondition?.name || 'Not specified'}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                          <span className="text-sm text-gray-600">Currency</span>
                                          <span className="text-sm font-medium text-gray-900">{selectedJob.country?.currency || 'Not specified'}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                          <span className="text-sm text-gray-600">Test Required</span>
                                          <span className="text-sm font-medium text-gray-900">{selectedJob.isTestRequired ? 'Yes' : 'No'}</span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Job Summary */}
                                  {selectedJob.jobSummary && (
                                    <div className="p-6 border-b bg-white">
                                      <h3 className="text-lg font-semibold mb-4 text-gray-900">Job Summary</h3>
                                      <div className="bg-gray-50 rounded-lg p-4">
                                        <div 
                                          className="prose prose-sm max-w-none text-gray-700"
                                          dangerouslySetInnerHTML={{ __html: selectedJob.jobSummary }}
                                        />
                                      </div>
                                    </div>
                                  )}

                                  {/* Required Skills */}
                                  {selectedJob.jobSkills && selectedJob.jobSkills.length > 0 && (
                                    <div className="p-6 border-b bg-white">
                                      <h3 className="text-lg font-semibold mb-4 text-gray-900">Required Skills</h3>
                                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                                        {selectedJob.jobSkills.map((skill) => (
                                          <div key={skill.id} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                                            <div className="flex items-center justify-between">
                                              <span className="font-medium text-gray-900">{skill.skill.name}</span>
                                              <Badge variant="outline" className="text-xs">
                                                {skill.skillLevel.name}
                                              </Badge>
                                            </div>
                                            <div className="text-xs text-gray-500 mt-1">
                                              Type: {skill.type}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {/* Job Description */}
                                  {selectedJob.description && (
                                    <div className="p-6 bg-white">
                                      <h3 className="text-lg font-semibold mb-4 text-gray-900">Job Description</h3>
                                      <div className="bg-gray-50 rounded-lg p-4">
                                        <div className="prose prose-sm max-w-none text-gray-700">
                                          {selectedJob.description}
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>

                                {/* Footer */}
                                <div className="p-6 border-t bg-gray-50 flex-shrink-0">
                                  <div className="flex items-center justify-between">
                                    <div className="text-sm text-gray-600">
                                      Created: {new Date(selectedJob.createdAt).toLocaleDateString()}
                                    </div>
                                                                          <div className="flex gap-3">
                                        <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground border-primary">
                                          <Edit className="h-4 w-4 mr-2" />
                                          Edit Job
                                        </Button>
                                        <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground border-primary">
                                          <Users className="h-4 w-4 mr-2" />
                                          View Candidates
                                        </Button>
                                      </div>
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
                            <DropdownMenuItem>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Job
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Users className="mr-2 h-4 w-4" />
                              View Candidates
                            </DropdownMenuItem>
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
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Showing {((currentPageData - 1) * pageSize) + 1} to {Math.min(currentPageData * pageSize, total)} of {total} jobs
              </div>
              
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious 
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      className={currentPage <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                  
                  {/* First page */}
                  {currentPage > 3 && (
                    <>
                      <PaginationItem>
                        <PaginationLink 
                          onClick={() => setCurrentPage(1)}
                          className="cursor-pointer"
                        >
                          1
                        </PaginationLink>
                      </PaginationItem>
                      {currentPage > 4 && (
                        <PaginationItem>
                          <PaginationEllipsis />
                        </PaginationItem>
                      )}
                    </>
                  )}
                  
                  {/* Page numbers around current page */}
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pageNum = Math.max(1, Math.min(totalPages, currentPage - 2 + i));
                    if (pageNum < 1 || pageNum > totalPages) return null;
                    
                    return (
                      <PaginationItem key={pageNum}>
                        <PaginationLink 
                          onClick={() => setCurrentPage(pageNum)}
                          isActive={pageNum === currentPage}
                          className="cursor-pointer"
                        >
                          {pageNum}
                        </PaginationLink>
                      </PaginationItem>
                    );
                  })}
                  
                  {/* Last page */}
                  {currentPage < totalPages - 2 && (
                    <>
                      {currentPage < totalPages - 3 && (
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
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      className={currentPage >= totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
              
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">Show:</span>
                <Select value={pageSize.toString()} onValueChange={(value) => {
                  setPageSize(Number(value));
                  setCurrentPage(1); // Reset to first page when changing page size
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
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}




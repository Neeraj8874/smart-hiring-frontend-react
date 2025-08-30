"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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
  Send
} from "lucide-react";
import { candidatesAPI, jobsMetaAPI, type Candidate } from "@/lib/api-services";
import { Checkbox } from "@/components/ui/checkbox";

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
  const [statusFilter, setStatusFilter] = useState("all");
  const [jobRoleFilter, setJobRoleFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");
  const [countryFilter, setCountryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("appliedAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCandidates, setSelectedCandidates] = useState<Set<string>>(new Set());
  const [isSendingEmails, setIsSendingEmails] = useState(false);

  // Fetch candidates data with pagination and filters
  const { data: candidatesResponse, isLoading, error, refetch } = useQuery({
    queryKey: ["candidates", "fetch", currentPage, pageSize, searchTerm, statusFilter, jobRoleFilter, projectFilter, countryFilter, sortBy, sortOrder],
    queryFn: () => candidatesAPI.fetchAll({
      search: searchTerm ? [searchTerm] : undefined,
      jobRoleIds: jobRoleFilter !== "all" ? [jobRoleFilter] : undefined,
      projectIds: projectFilter !== "all" ? [projectFilter] : undefined,
      countryIds: countryFilter !== "all" ? [countryFilter] : undefined,
    }),
  });

  // Fetch metadata for filters
  const { data: jobRolesResponse } = useQuery({
    queryKey: ["candidates", "jobRoles"],
    queryFn: () => jobsMetaAPI.getJobRoles(),
  });

  const { data: countriesResponse } = useQuery({
    queryKey: ["candidates", "countries"],
    queryFn: () => jobsMetaAPI.getCountries(),
  });

  const { data: projectsResponse } = useQuery({
    queryKey: ["candidates", "projects"],
    queryFn: () => jobsMetaAPI.getProjects(),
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
  const jobRoles = getDataFromResponse(jobRolesResponse);
  const countries = getDataFromResponse(countriesResponse);
  const projects = getDataFromResponse(projectsResponse);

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
    console.log('Selecting candidate:', candidateId, 'checked:', checked);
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
      console.log('All candidate IDs for selection:', allIds);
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
      
      console.log('Selected candidates:', selectedCandidates);
      console.log('Candidates data sample:', candidates[0]);
      
      candidates.forEach((candidate: any) => {
        const candidateId = candidate.candidateJobId || candidate.id;
        if (selectedCandidates.has(candidateId)) {
          // Try different possible job ID fields
          const jobId = candidate.job?.id || candidate.jobId || candidate.jobId || candidate.job?.jobId;
          console.log(`Candidate ${candidateId} - job data:`, candidate.job, 'jobId:', jobId);
          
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

      console.log('Candidates by job:', candidatesByJob);
      console.log('Final payload:', payload);

      // Validate payload before sending
      if (payload.length === 0) {
        throw new Error('No valid candidates found to send test links');
      }

      // Send emails for all job groups in a single API call
      await candidatesAPI.sendTestLinks(payload);
      
      // Clear selection after successful send
      setSelectedCandidates(new Set());
      
      // Show success message (you can add a toast notification here)
      console.log('Test links sent successfully');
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="p-4 md:p-6 space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-3xl font-bold tracking-tight">Candidates</h1>
          <p className="text-sm md:text-base text-muted-foreground">
            Manage and track candidate applications
          </p>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {selectedCandidates.size > 0 && (
            <Button 
              onClick={handleSendTestLinks}
              disabled={isSendingEmails}
              className="bg-green-600 hover:bg-green-700 text-white flex-1 sm:flex-none"
            >
              {isSendingEmails ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              <span className="hidden sm:inline">
                {isSendingEmails ? 'Sending...' : `Send Test Links (${selectedCandidates.size})`}
              </span>
            </Button>
          )}
          <Button onClick={() => refetch()} className="flex-1 sm:flex-none">
            <RefreshCw className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground flex-1 sm:flex-none">
            <Plus className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Add Candidate</span>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-blue-500 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">Total Candidates</span>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold">{total}</div>
              <p className="text-xs text-muted-foreground">
                {candidates.length} visible
              </p>
            </div>
          </div>
        </Card>
        <Card className="border-l-4 border-l-green-500 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium">Hired</span>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold">
                {candidates?.filter((candidate: any) => candidate.status === 'HIRED').length || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Successful
              </p>
            </div>
          </div>
        </Card>
        <Card className="border-l-4 border-l-yellow-500 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-yellow-500" />
              <span className="text-sm font-medium">In Progress</span>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold">
                {candidates?.filter((candidate: any) => ['SCREENING', 'INTERVIEWING'].includes(candidate.status)).length || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Active
              </p>
            </div>
          </div>
        </Card>
        <Card className="border-l-4 border-l-purple-500 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-purple-500" />
              <span className="text-sm font-medium">New Applications</span>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold">
                {candidates?.filter((candidate: any) => candidate.status === 'APPLIED').length || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Pending review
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
              setProjectFilter("all");
              setCountryFilter("all");
              setSortBy("appliedAt");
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
              placeholder="Search candidates..."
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
              {CANDIDATE_STATUSES.map((status) => (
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
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pt-3 border-t">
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
          </div>
        )}
      </Card>

      {/* Candidates Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              Candidates ({candidates.length} of {total})
            </CardTitle>
            {selectedCandidates.size > 0 && (
              <div className="flex items-center gap-2">
                <div className="text-sm text-muted-foreground">
                  {selectedCandidates.size} candidate{selectedCandidates.size !== 1 ? 's' : ''} selected
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedCandidates(new Set())}
                  className="h-6 px-2 text-xs"
                >
                  Clear
                </Button>
              </div>
            )}
          </div>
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
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={candidates.length > 0 && selectedCandidates.size === candidates.length}
                        onCheckedChange={handleSelectAll}
                        aria-label="Select all candidates"
                      />
                    </TableHead>
                    <TableHead>Candidate</TableHead>
                    <TableHead>Job Role</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Country</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Applied</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {candidates.map((candidate: any) => (
                    <TableRow key={candidate.candidateJobId || candidate.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedCandidates.has(candidate.candidateJobId || candidate.id)}
                          onCheckedChange={(checked) => handleSelectCandidate(candidate.candidateJobId || candidate.id, checked as boolean)}
                          aria-label={`Select ${getCandidateName(candidate)}`}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar>
                            <AvatarFallback className="text-lg">
                              {getCandidateName(candidate).charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{getCandidateName(candidate)}</div>
                            <div className="text-sm text-muted-foreground">
                              {getCandidateEmail(candidate)}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{getJobTitle(candidate)}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{getProjectName(candidate)}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{getCountryName(candidate)}</div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(candidate.status)}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-muted-foreground">
                          {formatDate(candidate.appliedAt)}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleViewCandidate(candidate)}>
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEditCandidate(candidate)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => handleDeleteCandidate(candidate)}
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {!isLoading && candidates.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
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

      {/* Candidate Details Dialog */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Candidate Profile</DialogTitle>
            <DialogDescription>
              Detailed information about the candidate
            </DialogDescription>
          </DialogHeader>
          {selectedCandidate && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start space-x-4">
                <Avatar className="h-20 w-20">
                  <AvatarFallback className="text-lg">
                    {getCandidateName(selectedCandidate).charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold">{getCandidateName(selectedCandidate)}</h2>
                  <p className="text-muted-foreground">{getCandidateEmail(selectedCandidate)}</p>
                  <div className="flex items-center space-x-2 mt-2">
                    {getStatusBadge(selectedCandidate.status)}
                    <span className="text-sm text-muted-foreground">
                      Applied {formatDate(selectedCandidate.appliedAt)}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <Mail className="h-4 w-4 mr-2" />
                    Email
                  </Button>
                  <Button variant="outline" size="sm">
                    <Phone className="h-4 w-4 mr-2" />
                    Call
                  </Button>
                </div>
              </div>

              {/* Job Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Job Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Role</label>
                      <p className="font-medium">{getJobTitle(selectedCandidate)}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Project</label>
                      <p className="font-medium">{getProjectName(selectedCandidate)}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Country</label>
                      <p className="font-medium">{getCountryName(selectedCandidate)}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Application Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Status</label>
                      <div className="mt-1">{getStatusBadge(selectedCandidate.status)}</div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Applied Date</label>
                      <p className="font-medium">
                        {formatDate(selectedCandidate.appliedAt)}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Test Required</label>
                      <p className="font-medium">
                        {selectedCandidate.isTestRequired ? 'Yes' : 'No'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenDialog(false)}>
              Close
            </Button>
            <Button onClick={() => handleEditCandidate(selectedCandidate)}>
              <Edit className="h-4 w-4 mr-2" />
              Edit Candidate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}



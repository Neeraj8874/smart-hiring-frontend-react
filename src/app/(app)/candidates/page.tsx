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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
  const [sortBy, setSortBy] = useState("appliedAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCandidates, setSelectedCandidates] = useState<Set<string>>(new Set());
  const [isSendingEmails, setIsSendingEmails] = useState(false);

  // Fetch candidates data with pagination and filters
  const { data: candidatesResponse, isLoading, error, refetch } = useQuery({
    queryKey: ["candidates", "fetch", currentPage, pageSize, searchTerm, jobRoleFilter, sortBy, sortOrder],
    queryFn: () => candidatesAPI.fetchAll({
      search: searchTerm ? [searchTerm] : undefined,
      jobRoleIds: jobRoleFilter !== "all" ? [jobRoleFilter] : undefined,
    }),
  });

  // Fetch metadata for filters
  const { data: jobRolesResponse } = useQuery({
    queryKey: ["candidates", "jobRoles"],
    queryFn: () => jobsMetaAPI.getJobRoles(),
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
          <h1 className="text-xl md:text-3xl font-bold tracking-tight">All Candidates</h1>
          <p className="text-sm md:text-base text-muted-foreground">
            Review and manage candidate applications
          </p>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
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
              setJobRoleFilter("all");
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
          <div className="relative flex-1 min-w-[200px] w-full">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
            <Input
              placeholder="Search candidates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-7 h-8 text-sm"
            />
          </div>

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
            className="h-8 px-2 w-full sm:w-auto"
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
          </div>
        )}
      </Card>

      {/* Candidates List */}
      <div className="space-y-4">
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
              <Card key={candidate.candidateJobId || candidate.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    {/* Left side - Avatar, Name, Role, Skills */}
                    <div className="flex items-center space-x-4 flex-1">
                      <Avatar className="h-10 w-10 sm:h-12 sm:w-12">
                        <AvatarFallback className="text-base sm:text-lg">
                          {getCandidateName(candidate).charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                          <div className="min-w-0">
                            <div 
                              className="font-semibold text-base sm:text-lg cursor-pointer hover:text-[#0d9488] transition-colors truncate"
                              onClick={() => handleViewCandidate(candidate)}
                            >
                              {getCandidateName(candidate)}
                            </div>
                            <div className="text-sm text-muted-foreground truncate">
                              {getJobTitle(candidate)}
                            </div>
                          </div>
                          {/* Skills */}
                          <div className="flex flex-wrap gap-1 sm:gap-2">
                            <Badge variant="secondary" className="bg-[#0d9488]/10 text-[#0d9488] border-[#0d9488]/20 text-xs">
                              React
                            </Badge>
                            <Badge variant="secondary" className="bg-[#0d9488]/10 text-[#0d9488] border-[#0d9488]/20 text-xs">
                              TypeScript
                            </Badge>
                            <Badge variant="secondary" className="bg-[#0d9488]/10 text-[#0d9488] border-[#0d9488]/20 text-xs">
                              Next.js
                            </Badge>
                            <Badge variant="secondary" className="bg-[#0d9488]/10 text-[#0d9488] border-[#0d9488]/20 text-xs">
                              JavaScript
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Right side - Action Buttons */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                      <Button variant="outline" size="sm" className="h-8 px-3 justify-center">
                        <Upload className="h-4 w-4 mr-1" />
                        <span className="hidden sm:inline">Resume</span>
                      </Button>
                      <Button variant="outline" size="sm" className="h-8 px-3 justify-center">
                        <Mail className="h-4 w-4 mr-1" />
                        <span className="hidden sm:inline">Contact</span>
                      </Button>
                      <Button size="sm" className="h-8 px-3 bg-[#0d9488] hover:bg-[#0d9488]/90 justify-center">
                        <Clock className="h-4 w-4 mr-1" />
                        <span className="hidden sm:inline">Schedule Interview</span>
                        <span className="sm:hidden">Interview</span>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {!isLoading && candidates.length > 0 && (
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

      {/* Candidate Details Drawer */}
      <Sheet open={openDialog} onOpenChange={setOpenDialog}>
        <SheetContent className="w-full sm:w-[80vw] md:w-[70vw] lg:w-[60vw] xl:w-[50vw] max-w-[700px] overflow-y-auto">
          {selectedCandidate && (
            <div className="space-y-6">
              {/* Profile Header */}
              <div className="flex flex-col sm:flex-row sm:items-start gap-4 pb-4 border-b">
                <Avatar className="h-16 w-16 mx-auto sm:mx-0">
                  <AvatarFallback className="text-lg">
                    {getCandidateName(selectedCandidate).charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 text-center sm:text-left">
                  <h2 className="text-xl font-bold">{getCandidateName(selectedCandidate)}</h2>
                  <p className="text-sm text-muted-foreground">Candidate • 5+ years</p>
                </div>
              </div>

              {/* Navigation Tabs */}
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
                  <TabsTrigger value="overview" className="text-xs sm:text-sm">Overview</TabsTrigger>
                  <TabsTrigger value="skills" className="text-xs sm:text-sm">Skills</TabsTrigger>
                  <TabsTrigger value="test-results" className="relative text-xs sm:text-sm">
                    <span className="hidden sm:inline">Test Results</span>
                    <span className="sm:hidden">Tests</span>
                    <Badge className="ml-2 h-5 w-5 rounded-full p-0 text-xs">3</Badge>
                  </TabsTrigger>
                  <TabsTrigger value="history" className="text-xs sm:text-sm">History</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6 mt-6">
                  {/* Contact Information */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium text-muted-foreground">Contact Information</h3>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 text-sm">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span>{getCandidateEmail(selectedCandidate)}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span>+1 (555) 123-4567</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        <span>San Francisco, CA</span>
                      </div>
                    </div>
                  </div>

                  {/* Professional Summary */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium text-muted-foreground">Professional Summary</h3>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 text-sm">
                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                        <span>5+ years experience</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm">
                        <GraduationCap className="h-4 w-4 text-muted-foreground" />
                        <span>Bachelor's in Computer Science</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm">
                        <Star className="h-4 w-4 text-muted-foreground" />
                        <span>AI Match Score: 85%</span>
                      </div>
                    </div>
                  </div>

                  {/* Current Application */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium text-muted-foreground">Current Application</h3>
                    <Card className="p-4">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex-1">
                          <h4 className="font-medium">{getJobTitle(selectedCandidate)}</h4>
                          <div className="flex items-center space-x-2 text-sm text-muted-foreground mt-1">
                            <Clock className="h-3 w-3" />
                            <span>Applied on {formatDate(selectedCandidate.appliedAt)}</span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">Click to view job details</p>
                        </div>
                        <Button variant="ghost" size="sm" className="self-start sm:self-auto">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="skills" className="space-y-6 mt-6">
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium text-muted-foreground">Technical Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="bg-[#0d9488]/10 text-[#0d9488] border-[#0d9488]/20">
                        React
                      </Badge>
                      <Badge variant="secondary" className="bg-[#0d9488]/10 text-[#0d9488] border-[#0d9488]/20">
                        TypeScript
                      </Badge>
                      <Badge variant="secondary" className="bg-[#0d9488]/10 text-[#0d9488] border-[#0d9488]/20">
                        Next.js
                      </Badge>
                      <Badge variant="secondary" className="bg-[#0d9488]/10 text-[#0d9488] border-[#0d9488]/20">
                        JavaScript
                      </Badge>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="test-results" className="space-y-6 mt-6">
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium text-muted-foreground">Test Results</h3>
                    <p className="text-sm text-muted-foreground">No test results available yet.</p>
                  </div>
                </TabsContent>

                <TabsContent value="history" className="space-y-6 mt-6">
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium text-muted-foreground">Application History</h3>
                    <p className="text-sm text-muted-foreground">No previous applications found.</p>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t">
                <Button className="flex-1">
                  <Send className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Send Message</span>
                  <span className="sm:hidden">Message</span>
                </Button>
                <Button variant="outline" className="flex-1">
                  <Clock className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Schedule Interview</span>
                  <span className="sm:hidden">Interview</span>
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}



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
  MoreHorizontal
} from "lucide-react";
import { candidatesAPI, jobsMetaAPI, type Candidate } from "@/lib/api-services";

const CANDIDATE_STATUSES = [
  { value: 'APPLIED', label: 'Applied', color: 'default' },
  { value: 'SCREENING', label: 'Screening', color: 'secondary' },
  { value: 'INTERVIEWING', label: 'Interviewing', color: 'warning' },
  { value: 'OFFERED', label: 'Offered', color: 'success' },
  { value: 'HIRED', label: 'Hired', color: 'success' },
  { value: 'REJECTED', label: 'Rejected', color: 'destructive' }
];

export default function CandidatesPage() {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

  // Fetch candidates data
  const { data: candidatesResponse, isLoading, error, refetch } = useQuery({
    queryKey: ["candidates", "fetch", currentPage, pageSize],
    queryFn: () => candidatesAPI.fetchAll({}),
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

  // Extract data from nested responses
  const candidates = (candidatesResponse as any)?.data?.candidates || [];
  const total = (candidatesResponse as any)?.data?.pagination?.totalItems || 0;
  const jobRoles = (jobRolesResponse as any)?.data || [];
  const countries = (countriesResponse as any)?.data || [];
  const projects = (projectsResponse as any)?.data || [];

  // Filter candidates based on search and filters
  const filteredCandidates = candidates.filter((candidate: any) => {
    const candidateData = candidate.candidate || candidate;
    const jobData = candidate.job || {};
    
    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = 
        candidateData.fullName?.toLowerCase().includes(searchLower) ||
        candidateData.firstName?.toLowerCase().includes(searchLower) ||
        candidateData.lastName?.toLowerCase().includes(searchLower) ||
        candidateData.email?.toLowerCase().includes(searchLower) ||
        jobData.jobRole?.name?.toLowerCase().includes(searchLower) ||
        jobData.project?.name?.toLowerCase().includes(searchLower);
      
      if (!matchesSearch) return false;
    }

    // Status filter
    if (statusFilter !== "all" && candidate.status !== statusFilter) {
      return false;
    }

    return true;
  });

  const handleViewCandidate = (candidate: any) => {
    setSelectedCandidate(candidate);
    setOpenDialog(true);
  };

  const handleEditCandidate = (candidate: any) => {
    // TODO: Implement edit functionality
    console.log("Edit candidate:", candidate);
  };

  const handleDeleteCandidate = (candidate: any) => {
    // TODO: Implement delete functionality
    console.log("Delete candidate:", candidate);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = CANDIDATE_STATUSES.find(s => s.value === status);
    return (
      <Badge variant={statusConfig?.color as any || "default"}>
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

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Candidates</h1>
          <p className="text-muted-foreground">
            Manage and track candidate applications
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
          <Button className="bg-red-600 hover:bg-red-700 text-white">
            <Plus className="h-4 w-4 mr-2" />
            Add Candidate
          </Button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium">Search</label>
                <Input
                  placeholder="Search candidates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Status</label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="mt-1">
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
            </div>
          </CardContent>
        </Card>
      )}

      {/* Candidates Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            Candidates ({filteredCandidates.length} of {total})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="text-muted-foreground">Loading candidates...</div>
            </div>
          ) : filteredCandidates.length === 0 ? (
            <div className="text-center py-12">
              <User className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No candidates found</h3>
              <p className="text-muted-foreground mb-4">
                Get started by adding your first candidate.
              </p>
              <Button className="bg-red-600 hover:bg-red-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Add First Candidate
              </Button>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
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
                  {filteredCandidates.map((candidate: any) => (
                    <TableRow key={candidate.candidateJobId || candidate.id}>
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
                          {new Date(candidate.appliedAt).toLocaleDateString()}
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
                      Applied {new Date(selectedCandidate.appliedAt).toLocaleDateString()}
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
                        {new Date(selectedCandidate.appliedAt).toLocaleDateString()}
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



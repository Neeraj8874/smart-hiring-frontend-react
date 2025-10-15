// API Service modules for Vrize Smart Hiring Platform
import { api } from './api';

// Types based on actual backend structure

// Dashboard Analytics Interface
export interface DashboardAnalytics {
  summary: {
    totalCandidates: number;
    activeJobs: number;
    totalApplications: number;
    recentApplications: number;
  };
  jobsDistribution: {
    projectJobs: Array<{
      projectName: string;
      jobs: Array<{
        jobId: string;
        jobRole?: string;
        hasTestRequired?: boolean;
      }>;
    }>;
  };
  recentJobPostings: {
    jobs: Array<{
      jobId: string;
      jobTitle: string;
      customerName: string;
      location: string;
      jobType: string;
      status: string;
      totalApplications: number;
      postedAt: string;
      lastUpdated: string;
      isTestRequired?: boolean;
    }>;
  };
  recentCandidates: {
    candidates: Array<{
      candidateId: string;
      candidateName?: string;
      email?: string;
      status?: string;
    }>;
  };
  candidateDistribution: {
    byJobRole: Array<{
      jobRoleName: string;
      candidateCount: number;
    }>;
  };
  topSkillsInDemand: {
    skills: Array<{
      skillName: string;
      totalUsage: number;
    }>;
  };
}

// Job Report Response Interface
export interface JobReportResponse {
  success: boolean;
  data: {
    jobs: Array<{
      id: string;
      jobRole: string;
      projectName: string;
      status: string;
      createdAt: string;
    }>;
    total: number;
    page: number;
    pageSize: number;
  };
  message: string;
}

// Candidate Report Response Interface
export interface CandidateReportResponse {
  success: boolean;
  data: {
    candidates: Array<{
      id: string;
      candidateName: string;
      email: string;
      jobRole: string;
      workType: string;
      status: string;
      createdAt: string;
    }>;
    total: number;
    page: number;
    pageSize: number;
  };
  message: string;
}

export interface UserHistory {
  id: string;
  userId: string;
  isActive: boolean;
  oldRoleId: string | null;
  newRoleId: string | null;
  changedById: string;
  changeType: 'assigned' | 'revoked';
  reason: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  isActive: boolean;
  actorId: string;
  action: string;
  meta: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface UserRole {
  id: string;
  role: {
    id: string;
    key: string;
    name: string;
  };
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  azureOid: string | null;
  azureTid: string | null;
  userRoles: UserRole[];
  histories: UserHistory[];
  changedHistories: UserHistory[];
  auditLogs: AuditLog[];
}

export interface Job {
  id: string;
  jobId?: string;
  description?: string;
  descriptionUrl?: string;
  jobSummary?: string;
  jobRoleId: string;
  countryId: string;
  jobTypeId: string;
  customerId: string;
  projectIds?: string[]; // Keep for backward compatibility
  isActive: boolean;
  isTestRequired: boolean;
  totalPositions?: number;
  employmentTypeId?: string;
  workingConditionId?: string;
  currentStatusId: string;
  openPositions: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  departmentId?: string;
  domainId?: string;
  seniorityLevelId?: string;
  // Nested objects from API response
  jobRole?: {
    id: string;
    name: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
  jobType?: {
    id: string;
    name: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
  country?: {
    id: string;
    name: string;
    currency: string;
    currencySymbol: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
  customer?: {
    id: string;
    name: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
  domain?: {
    id: string;
    name: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
  department?: {
    id: string;
    name: string;
    description?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
  seniorityLevel?: {
    id: string;
    name: string;
    minExp: number;
    maxExp?: number;
    description?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
  benefitsPerks?: {
    id: string;
    name: string;
    description?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
  keyResp?: string[];
  workingCondition?: {
    id: string;
    name: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
  employmentType?: {
    id: string;
    name: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
  currentStatus?: {
    id: string;
    isActive: boolean;
    status: 'DRAFT' | 'OPEN' | 'CLOSED' | 'REOPEN';
    jobId: string;
    createdById: string;
    updatedById: string;
    createdAt: string;
    updatedAt: string;
  };
  jobDetails?: {
    id: string;
    jobId: string;
    minSalary: number;
    maxSalary: number;
    workingConditionNote?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    jobDetailQualifications?: Array<{
      id: string;
      jobDetailId: string;
      qualificationId: string;
      isActive: boolean;
      createdAt: string;
      updatedAt: string;
      qualification: {
        id: string;
        name: string;
        isActive: boolean;
        createdAt: string;
        updatedAt: string;
      };
    }>;
    jobDetailBenefitsPerks?: Array<{
      id: string;
      jobDetailId: string;
      benefitsPerksId: string;
      isActive: boolean;
      createdAt: string;
      updatedAt: string;
      benefitsPerks: {
        id: string;
        name: string;
        description?: string;
        isActive: boolean;
        createdAt: string;
        updatedAt: string;
      };
    }>;
  };
  jobSkills?: Array<{
    id: string;
    jobId: string;
    skillId: string;
    type: 'PRIMARY' | 'SECONDARY';
    skillLevelId: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    skill: {
      id: string;
      name: string;
      isActive: boolean;
      createdAt: string;
      updatedAt: string;
    };
    skillLevel: {
      id: string;
      name: string;
      minExp: number;
      maxExp?: number;
      isActive: boolean;
      createdAt: string;
      updatedAt: string;
    };
  }>;
  candidateAnalytics?: {
    totalCandidates: number;
    applied: number;
    testSent: number;
    testCompleted: number;
    testPassed: number;
    testFailed: number;
    shortlisted: number;
    interviewed: number;
    offered: number;
    hired: number;
    rejected: number;
    withdrawn: number;
    averageTestScore: number;
  };
  // New fields from updated API response
  jobProjects?: Array<{
    project: {
      id: string;
      name: string;
    };
  }>;
  jobStatuses?: Array<{
    id: string;
    status: string;
    createdAt: string;
    createdBy: {
      id: string;
      name: string;
    };
  }>;
}

export interface JobSkill {
  skillId: string;
  skillLevelId: string;
  type: 'PRIMARY' | 'SECONDARY';
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  status: 'APPLIED' | 'SCREENING' | 'INTERVIEWING' | 'OFFERED' | 'HIRED' | 'REJECTED';
  experience: number;
  skills: string[];
  education: {
    degree: string;
    institution: string;
    year: number;
  }[];
  resumeUrl?: string;
  appliedJobs: string[];
  createdAt: string;
  updatedAt: string;
}

export interface JobCandidate {
  id: string;
  candidateId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: string;
  testLink: string | null;
  testSentAt: string | null;
  testCompletedAt: string | null;
  appliedAt: string;
  updatedAt: string;
  job: {
    id: string;
    jobId: string;
    description: string | null;
    jobSummary: string;
    isTestRequired: boolean;
    jobRole: { id: string; name: string; isActive: boolean; createdAt: string; updatedAt: string };
    jobType: { id: string; name: string; isActive: boolean; createdAt: string; updatedAt: string };
    country: { id: string; name: string; currency: string; currencySymbol: string; isActive: boolean; createdAt: string; updatedAt: string };
    customer: { id: string; name: string; isActive: boolean; createdAt: string; updatedAt: string };
    employmentType: { id: string; name: string; isActive: boolean; createdAt: string; updatedAt: string };
    workingCondition: { id: string; name: string; isActive: boolean; createdAt: string; updatedAt: string };
    currentStatus: { id: string; isActive: boolean; status: string; jobId: string; createdById: string; updatedById: string; createdAt: string; updatedAt: string };
  };
  resumes: Array<{
    id: string;
    resumeUrl: string;
    uploadedAt: string;
    parsedData: {
      name: string;
      email: string;
      phone: string;
      skills: string[];
      rawText: string;
      education: string;
      experience: string;
    };
  }>;
  latestResume: {
    id: string;
    resumeUrl: string;
    uploadedAt: string;
    parsedData: {
      name: string;
      email: string;
      phone: string;
      skills: string[];
      rawText: string;
      education: string;
      experience: string;
    };
  };
  testReports: any[];
  latestTestReport: any;
  latestTestScore: any;
  latestTestPassed: any;
  hasResume: boolean;
  hasTestReport: boolean;
  latestResumeDate: string;
  daysSinceApplied: number;
  testStatus: string;
}

export interface CandidatesSummary {
  totalCandidates: number;
  candidatesWithResumes: number;
  candidatesWithTestReports: number;
  candidatesWithPassedTests: number;
  candidatesByStatus: Record<string, number>;
}

export interface JobDetails {
  id: string;
  jobId: string;
  description: string | null;
  jobSummary: string;
  isTestRequired: boolean;
  jobRole: { id: string; name: string; isActive: boolean; createdAt: string; updatedAt: string };
  jobType: { id: string; name: string; isActive: boolean; createdAt: string; updatedAt: string };
  country: { id: string; name: string; currency: string; currencySymbol: string; isActive: boolean; createdAt: string; updatedAt: string };
  customer: { id: string; name: string; isActive: boolean; createdAt: string; updatedAt: string };
  employmentType: { id: string; name: string; isActive: boolean; createdAt: string; updatedAt: string };
  workingCondition: { id: string; name: string; isActive: boolean; createdAt: string; updatedAt: string };
  currentStatus: { id: string; isActive: boolean; status: string; jobId: string; createdById: string; updatedById: string; createdAt: string; updatedAt: string };
}

export interface CandidatesResponse {
  success: boolean;
  data: {
    job: JobDetails;
    pagination: {
      page: number;
      limit: number;
      totalPages: number;
      totalItems: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
    appliedFilters: Record<string, any>;
    sorting: Record<string, any>;
    candidates: JobCandidate[];
    summary: CandidatesSummary;
  };
  message: string;
  error: Record<string, unknown>;
}

export interface Application {
  id: string;
  jobId: string;
  candidateId: string;
  status: 'PENDING' | 'REVIEWED' | 'SHORTLISTED' | 'INTERVIEWED' | 'OFFERED' | 'REJECTED';
  appliedAt: string;
  updatedAt: string;
  notes?: string;
  score?: number;
}

export interface DashboardMetrics {
  totalJobs: number;
  activeJobs: number;
  totalCandidates: number;
  totalApplications: number;
  recentApplications: number;
  hiringRate: number;
  averageTimeToHire: number;
  topDepartments: Array<{ name: string; count: number }>;
  applicationsByStatus: Array<{ status: string; count: number }>;
}

// Meta data types
export interface Country {
  id: string;
  name: string;
  currency: string;
  currencySymbol: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmploymentType {
  id: string;
  name: string;
  description?: string;
}

export interface Qualification {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
}

export interface WorkingCondition {
  id: string;
  name: string;
  description?: string;
}

export interface SkillLevel {
  id: string;
  name: string;
  minExp: number;
  maxExp: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Skill {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface mettleRole {
  id: string;
  name: string;
}

export interface JobRole {
  id: string;
  name: string;
  description?: string;
}

export interface JobType {
  id: string;
  name: string;
  description?: string;
}

export interface Customer {
  id: string;
  name: string;
  description?: string;
  status: string;
}

export interface BenefitPerk {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Domain {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SeniorityLevel {
  id: string;
  name: string;
  minExp: number;
  maxExp: number;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserRole {
  id: string;
  userId: string;
  roleId: string;
  isActive: boolean;
  assignedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface RolePermission {
  id: string;
  roleId: string;
  permissionId: string;
  isActive: boolean;
  assignedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface Role {
  id: string;
  name: string;
  key: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  userRoles: UserRole[];
  rolePerms: RolePermission[];
}

export interface Resource {
  id: string;
  name: string;
  description?: string;
  isActive?: boolean;
}

export interface Permission {
  id: string;
  name: string;
  resourceId?: string;
  description?: string;
  isActive?: boolean;
  resource?: {
    id: string;
    name: string;
    description?: string;
  };
  assignedRoles?: string[];
  createdAt?: string;
  updatedAt?: string;
}

// Auth API - matches actual backend endpoints
export const authAPI = {
  login: async (credentials: { email: string; password: string }) => {
    return api.post<{ token: string; user: User }>('/api/auth/login', credentials);
  },

  getUserDetails: async () => {
    return api.get<{
      success: boolean;
      data: {
        id: string;
        name: string;
        email: string;
        isActive: boolean;
        createdAt: string;
        updatedAt: string;
        roles: Array<{
          id: string;
          name: string;
          key: string;
        }>;
      };
      message: string;
      error: Record<string, unknown>;
    }>('/api/auth/user/details');
  },

  signup: async (userData: { name: string; email: string; password: string }) => {
    return api.post<User>('/api/auth/signup', userData);
  },

  forgotPassword: async (email: string) => {
    return api.post('/api/auth/forgot-password', { email });
  },

  resetPassword: async (data: { token: string; newPassword: string }) => {
    return api.patch('/api/auth/reset-password', data);
  }
};

// Jobs API - matches actual backend endpoints
export const jobsAPI = {
  create: async (jobData: {
    jobRoleId: string;
    jobTypeId: string;
    customerId: string;
    countryId: string;
    isTestRequired: boolean;
    description?: string;
    descriptionUrl?: string;
    domainId?: string;
    departmentId?: string;
    keyResp?: string[];
    totalPositions?: number;
    benefitsPerksIds?: string[];
    jobSummary?: string;
    employmentTypeId?: string;
    workingConditionId?: string;
    skills?: Array<{
      skillId: string;
      skillLevelId: string;
      type: 'PRIMARY' | 'SECONDARY';
    }>;
    jobDetails?: {
      minSalary?: number;
      maxSalary?: number;
      workingConditionNote?: string;
      minQualificationIds?: string[];
    };
  }) => {
    return api.post<Job>('/api/jobs', jobData);
  },

  createWithJD: async (jobData: {
    jobRoleId: string;
    jobTypeId: string;
    customerId: string;
    countryId: string;
    isTestRequired: boolean;
    assessmentId: string;
    description?: string;
    jobSummary?: string;
    employmentTypeId?: string;
    seniorityLevelId?: string;
    departmentId?: string;
    domainId?: string;
    benefitsPerksId?: string;
    totalPositions?: number;
    keyResp?: string[];
    projectIds?: string[];
    skills?: Array<{
      skillId: string;
      skillLevelId: string;
      type: 'PRIMARY' | 'SECONDARY';
    }>;
    jobDetails?: {
      minSalary?: number;
      maxSalary?: number;
      minQualificationIds?: string[];
    };
    generateJD?: boolean;
    jdTemplate?: string;
  }) => {
    return api.post<{
      success: boolean;
      data: {
        job: Job;
        jdGenerated: boolean;
        jdUrl: string | null;
        aiJobDescription?: {
          jobSummary: string;
          keyResponsibilities: string[];
          primaryRequirements: string[];
          secondaryRequirements: string[];
          educationalRequirements: string[];
        };
        message: string;
      };
      message: string;
    }>('/api/jobs/create-with-jd', jobData);
  },

  update: async (id: string, jobData: Partial<Job>) => {
    return api.put<Job>(`/api/jobs/update/${id}`, jobData);
  },

  updateWithJD: async (id: string, jobData: {
    jobRoleId: string;
    jobTypeId: string;
    customerId: string;
    countryId: string;
    isTestRequired: boolean;
    assessmentId: string;
    description?: string;
    jobSummary?: string;
    employmentTypeId?: string;
    seniorityLevelId?: string;
    departmentId?: string;
    domainId?: string;
    benefitsPerksId?: string;
    totalPositions?: number;
    keyResp?: string[];
    projectIds?: string[];
    skills?: Array<{
      skillId: string;
      skillLevelId: string;
      type: 'PRIMARY' | 'SECONDARY';
    }>;
    jobDetails?: {
      minSalary?: number;
      maxSalary?: number;
      minQualificationIds?: string[];
    };
    generateJD?: boolean;
    jdTemplate?: string;
  }) => {
    return api.put<{
      success: boolean;
      data: {
        job: Job;
        jdGenerated: boolean;
        jdUrl: string | null;
        aiJobDescription?: {
          jobSummary: string;
          keyResponsibilities: string[];
          primaryRequirements: string[];
          secondaryRequirements: string[];
          educationalRequirements: string[];
        };
        message: string;
      };
      message: string;
    }>(`/api/jobs/update-with-jd/${id}`, jobData);
  },

  updateStatus: async (id: string, status: string, notes?: string) => {
    return api.put<{ success: boolean; message: string }>(`/api/jobs/${id}/status`, {
      status,
      notes
    });
  },

  uploadJobDescription: async (id: string, files: File[]) => {
    const formData = new FormData();
    files.forEach(file => formData.append('jd', file));
    return api.post(`/api/jobs/${id}/upload-jd`, formData);
  },

  getAll: async () => {
    return api.get<{
      success: boolean;
      data: {
        page: number;
        limit: number;
        totalPages: number;
        totalItems: number;
        jobs: Job[];
      };
      message: string;
      error: Record<string, unknown>;
    }>('/api/jobs');
  },

  fetchAll: async (params: {
    // Pagination
    page?: number;
    limit?: number;

    // Search
    search?: string | string[];

    // Multi-select filters (arrays of IDs)
    jobRoleIds?: string[];
    jobTypeIds?: string[];
    customerIds?: string[];
    countryIds?: string[];
    skillIds?: string[];
    skillLevelIds?: string[];
    qualificationIds?: string[];
    employmentTypeIds?: string[];
    seniorityLevelIds?: string[];
    departmentIds?: string[];
    domainIds?: string[];
    benefitsPerksIds?: string[];
    statuses?: string[];

    // Range filters
    minSalary?: number;
    maxSalary?: number;
    minSkillExp?: number;
    maxSkillExp?: number;
    minTotalPositions?: number;
    maxTotalPositions?: number;

    // Boolean filters
    isActive?: boolean;
    isTestRequired?: boolean;
    hasJobDetails?: boolean;
    hasSkills?: boolean;
    hasQualifications?: boolean;

    // Date range filters (ISO date strings)
    createdAfter?: string;
    createdBefore?: string;
    updatedAfter?: string;
    updatedBefore?: string;

    // Skill type filter
    skillTypes?: string[];

    // Sorting
    sortBy?: string;
    order?: 'asc' | 'desc';

    // Additional options
    includeInactive?: boolean;
    fields?: string[];
  }) => {
    return api.post<{
      success: boolean;
      data: {
        pagination: { page: number; limit: number; totalPages: number; totalItems: number; hasNextPage: boolean; hasPrevPage: boolean };
        appliedFilters: {
          search?: string[];
          jobRoleIds?: string[];
          customerIds?: string[];
          statuses?: string[];
          salaryRange?: { min: number; max: number };
          skillExperienceRange?: { min: number; max: number };
          dateRanges?: {
            created?: { after: string | null; before: string | null };
            updated?: { after: string | null; before: string | null };
          };
          booleanFilters?: {
            isActive?: boolean;
            isTestRequired?: boolean;
            hasJobDetails?: boolean;
            hasSkills?: boolean;
            hasQualifications?: boolean;
            includeInactive?: boolean;
          };
        };
        sorting: {
          sortBy: string;
          order: string;
        };
        summary: {
          totalJobs: number;
          activeJobs: number;
          jobsWithTests: number;
        };
        jobs: Job[];
        filters: {
          jobRoles: Array<{ id: string; name: string }>;
          countries: Array<{ id: string; name: string }>;
          customers: Array<{ id: string; name: string }>;
        };
      };
      message: string;
    }>('/api/jobs/fetch', params);
  },

  getPreview: async (params?: { page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    const query = searchParams.toString() ? `?${searchParams.toString()}` : '';
    return api.get<{
      success: boolean;
      data: {
        total: number;
        page: number;
        perPage: number;
        data: Job[];
      };
      message: string;
      error: Record<string, unknown>;
    }>(`/api/jobs/preview${query}`);
  },

  getById: async (id: string) => {
    return api.get<{
      success: boolean;
      data: Job;
      message: string;
      error: Record<string, unknown>;
    }>(`/api/jobs/${id}`);
  },

  getPreviewById: async (id: string) => {
    return api.get<{
      success: boolean;
      data: Job;
      message: string;
      error: Record<string, unknown>;
    }>(`/api/jobs/preview/${id}`);
  },

  generateJD: async (id: string) => {
    return api.post(`/api/jobs/generate-jd/${id}`);
  },

};

// Jobs Meta API - for dropdowns and metadata
export const jobsMetaAPI = {
  getCountries: async () => {
    return api.get<{
      success: boolean;
      data: {
        items: Country[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
          hasNext: boolean;
          hasPrev: boolean;
        };
      };
      message: string;
      error: Record<string, unknown>;
    }>('/api/jobs/meta/countries');
  },

  getEmploymentTypes: async () => {
    return api.get<{
      success: boolean;
      data: {
        items: EmploymentType[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
          hasNext: boolean;
          hasPrev: boolean;
        };
      };
      message: string;
      error: Record<string, unknown>;
    }>('/api/jobs/meta/employment-types');
  },

  getQualifications: async () => {
    return api.get<Qualification[]>('/api/jobs/meta/qualifications');
  },

  getWorkingConditions: async () => {
    return api.get<WorkingCondition[]>('/api/jobs/meta/working-conditions');
  },

  getSkillLevels: async () => {
    return api.get<SkillLevel[]>('/api/jobs/meta/skill-levels');
  },

  getSkills: async () => {
    return api.get<Skill[]>('/api/jobs/meta/skills');
  },

  getAssesments: async () => {
    return api.get<mettleRole[]>('/api/mettl/assessements');
  },

  getJobRoles: async () => {
    return api.get<{
      success: boolean;
      data: {
        items: JobRole[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
          hasNext: boolean;
          hasPrev: boolean;
        };
      };
      message: string;
      error: Record<string, unknown>;
    }>('/api/jobs/meta/job-roles');
  },

  getJobTypes: async () => {
    return api.get<{
      success: boolean;
      data: JobType[];
      message: string;
      error: Record<string, unknown>;
    }>('/api/jobs/meta/job-types');
  },

  getCustomers: async () => {
    return api.get<{
      success: boolean;
      data: {
        items: Customer[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
          hasNext: boolean;
          hasPrev: boolean;
        };
      };
      message: string;
      error: Record<string, unknown>;
    }>('/api/jobs/meta/customers');
  },

  getProjects: async () => {
    return api.get<{
      success: boolean;
      data: {
        items: Project[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
          hasNext: boolean;
          hasPrev: boolean;
        };
      };
      message: string;
      error: Record<string, unknown>;
    }>('/api/jobs/meta/projects');
  },

  getProjectsByCustomer: async (customerId: string) => {
    return api.get<{
      success: boolean;
      data: {
        items: Project[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
          hasNext: boolean;
          hasPrev: boolean;
        };
      };
      message: string;
      error: Record<string, unknown>;
    }>(`/api/jobs/meta/projects?customerId=${customerId}`);
  },

  getJobStatuses: async () => {
    return api.get<{
      success: boolean;
      data: Array<{
        id: string;
        name: string;
        value: string;
      }>;
      message: string;
      error: Record<string, unknown>;
    }>('/api/jobs/meta/job-statuses');
  },

  getTestStatuses: async () => {
    return api.get<{
      success: boolean;
      data: Array<{
        id: string;
        name: string;
        value: string;
      }>;
      message: string;
      error: Record<string, unknown>;
    }>('/api/jobs/meta/test-statuses');
  },

  getDomains: async () => {
    return api.get<{
      success: boolean;
      data: {
        items: Array<{ id: string; name: string; description?: string }>;
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
          hasNext: boolean;
          hasPrev: boolean;
        };
      };
      message: string;
      error: Record<string, unknown>;
    }>('/api/jobs/meta/domains');
  },

  getSeniorityLevels: async () => {
    return api.get<{
      success: boolean;
      data: {
        items: Array<{ id: string; name: string; description?: string }>;
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
          hasNext: boolean;
          hasPrev: boolean;
        };
      };
      message: string;
      error: Record<string, unknown>;
    }>('/api/jobs/meta/seniority-levels');
  },

  getDepartments: async () => {
    return api.get<{
      success: boolean;
      data: {
        items: Array<{ id: string; name: string; description?: string }>;
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
          hasNext: boolean;
          hasPrev: boolean;
        };
      };
      message: string;
      error: Record<string, unknown>;
    }>('/api/jobs/meta/departments');
  },

  getBenefitsPerks: async () => {
    return api.get<{
      success: boolean;
      data: {
        items: Array<{ id: string; name: string; description?: string }>;
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
          hasNext: boolean;
          hasPrev: boolean;
        };
      };
      message: string;
      error: Record<string, unknown>;
    }>('/api/jobs/meta/benefits-perks');
  },

  // CRUD operations for Job Roles
  createJobRole: async (data: { name: string; description?: string }) => {
    return api.post<JobRole>('/api/jobs/meta/job-roles', data);
  },

  updateJobRole: async (id: string, data: { name: string; description?: string }) => {
    return api.put<JobRole>(`/api/jobs/meta/job-roles/${id}`, data);
  },

  deleteJobRole: async (id: string) => {
    return api.delete(`/api/jobs/meta/job-roles/${id}`);
  },

  // CRUD operations for Job Types
  createJobType: async (data: { name: string; isActive?: boolean }) => {
    return api.post<{ success: boolean; data: JobType; message: string; error: Record<string, unknown>; }>('/api/jobs/meta/job-types', data);
  },

  updateJobType: async (id: string, data: { name: string; isActive?: boolean }) => {
    return api.put<{ success: boolean; data: JobType; message: string; error: Record<string, unknown>; }>(`/api/jobs/meta/job-types/${id}`, data);
  },

  deleteJobType: async (id: string) => {
    return api.delete(`/api/jobs/meta/job-types/${id}`);
  },

  // CRUD operations for Countries
  createCountry: async (data: { name: string; currency: string; currencySymbol: string; isActive?: boolean }) => {
    return api.post<{ success: boolean; data: Country; message: string; error: Record<string, unknown>; }>('/api/jobs/meta/countries', data);
  },

  updateCountry: async (id: string, data: { name: string; currency: string; currencySymbol: string; isActive?: boolean }) => {
    return api.put<{ success: boolean; data: Country; message: string; error: Record<string, unknown>; }>(`/api/jobs/meta/countries/${id}`, data);
  },

  deleteCountry: async (id: string) => {
    return api.delete(`/api/jobs/meta/countries/${id}`);
  },

  // CRUD operations for Customers
  createCustomer: async (data: { name: string; description?: string }) => {
    return api.post<Customer>('/api/jobs/meta/customers', data);
  },

  updateCustomer: async (id: string, data: { name: string; description?: string }) => {
    return api.put<Customer>(`/api/jobs/meta/customers/${id}`, data);
  },

  deleteCustomer: async (id: string) => {
    return api.delete(`/api/jobs/meta/customers/${id}`);
  },

  // CRUD operations for Skills
  createSkill: async (data: { name: string; isActive?: boolean }) => {
    return api.post<{ success: boolean; data: Skill; message: string; error: Record<string, unknown>; }>('/api/jobs/meta/skills', data);
  },

  updateSkill: async (id: string, data: { name: string; isActive?: boolean }) => {
    return api.put<{ success: boolean; data: Skill; message: string; error: Record<string, unknown>; }>(`/api/jobs/meta/skills/${id}`, data);
  },

  deleteSkill: async (id: string) => {
    return api.delete(`/api/jobs/meta/skills/${id}`);
  },

  // CRUD operations for Skill Levels
  createSkillLevel: async (data: { name: string; minExp: number; maxExp: number; isActive?: boolean }) => {
    return api.post<{ success: boolean; data: SkillLevel; message: string; error: Record<string, unknown>; }>('/api/jobs/meta/skill-levels', data);
  },

  updateSkillLevel: async (id: string, data: { name: string; minExp: number; maxExp: number; isActive?: boolean }) => {
    return api.put<{ success: boolean; data: SkillLevel; message: string; error: Record<string, unknown>; }>(`/api/jobs/meta/skill-levels/${id}`, data);
  },

  deleteSkillLevel: async (id: string) => {
    return api.delete(`/api/jobs/meta/skill-levels/${id}`);
  },

  // CRUD operations for Employment Types
  createEmploymentType: async (data: { name: string; isActive?: boolean }) => {
    return api.post<{ success: boolean; data: EmploymentType; message: string; error: Record<string, unknown>; }>('/api/jobs/meta/employment-types', data);
  },

  updateEmploymentType: async (id: string, data: { name: string; isActive?: boolean }) => {
    return api.put<{ success: boolean; data: EmploymentType; message: string; error: Record<string, unknown>; }>(`/api/jobs/meta/employment-types/${id}`, data);
  },

  deleteEmploymentType: async (id: string) => {
    return api.delete(`/api/jobs/meta/employment-types/${id}`);
  },

  // CRUD operations for Working Conditions
  createWorkingCondition: async (data: { name: string; description?: string }) => {
    return api.post<WorkingCondition>('/api/jobs/meta/working-conditions', data);
  },

  updateWorkingCondition: async (id: string, data: { name: string; description?: string }) => {
    return api.put<WorkingCondition>(`/api/jobs/meta/working-conditions/${id}`, data);
  },

  deleteWorkingCondition: async (id: string) => {
    return api.delete(`/api/jobs/meta/working-conditions/${id}`);
  },

  // CRUD operations for Qualifications
  createQualification: async (data: { name: string; isActive?: boolean }) => {
    return api.post<{ success: boolean; data: Qualification; message: string; error: Record<string, unknown>; }>('/api/jobs/meta/qualifications', data);
  },

  updateQualification: async (id: string, data: { name: string; isActive?: boolean }) => {
    return api.put<{ success: boolean; data: Qualification; message: string; error: Record<string, unknown>; }>(`/api/jobs/meta/qualifications/${id}`, data);
  },

  deleteQualification: async (id: string) => {
    return api.delete(`/api/jobs/meta/qualifications/${id}`);
  },

  // CRUD operations for Projects
  createProject: async (data: {
    name: string;
    description?: string;
    customerId: string;
    isActive?: boolean
  }) => {
    return api.post<{
      success: boolean;
      data: Project;
      message: string;
      error: Record<string, unknown>;
    }>('/api/jobs/meta/projects', data);
  },

  updateProject: async (id: string, data: {
    name: string;
    description?: string;
    customerId: string;
    isActive?: boolean;
  }) => {
    return api.put<{
      success: boolean;
      data: Project;
      message: string;
      error: Record<string, unknown>;
    }>(`/api/jobs/meta/projects/${id}`, data);
  },

  deleteProject: async (id: string) => {
    return api.delete(`/api/jobs/meta/projects/${id}`);
  },

  // Benefits & Perks
  createBenefitPerk: async (data: { name: string; description?: string; isActive?: boolean }) => {
    return api.post<{ success: boolean; data: BenefitPerk; message: string; error: Record<string, unknown>; }>('/api/jobs/meta/benefits-perks', data);
  },

  updateBenefitPerk: async (id: string, data: { name: string; description?: string; isActive?: boolean }) => {
    return api.put<{ success: boolean; data: BenefitPerk; message: string; error: Record<string, unknown>; }>(`/api/jobs/meta/benefits-perks/${id}`, data);
  },

  deleteBenefitPerk: async (id: string) => {
    return api.delete(`/api/jobs/meta/benefits-perks/${id}`);
  },

  // Departments
  createDepartment: async (data: { name: string; description?: string; isActive?: boolean }) => {
    return api.post<{ success: boolean; data: Department; message: string; error: Record<string, unknown>; }>('/api/jobs/meta/departments', data);
  },

  updateDepartment: async (id: string, data: { name: string; description?: string; isActive?: boolean }) => {
    return api.put<{ success: boolean; data: Department; message: string; error: Record<string, unknown>; }>(`/api/jobs/meta/departments/${id}`, data);
  },

  deleteDepartment: async (id: string) => {
    return api.delete(`/api/jobs/meta/departments/${id}`);
  },

  // Domains
  createDomain: async (data: { name: string; description?: string; isActive?: boolean }) => {
    return api.post<{ success: boolean; data: Domain; message: string; error: Record<string, unknown>; }>('/api/jobs/meta/domains', data);
  },

  updateDomain: async (id: string, data: { name: string; description?: string; isActive?: boolean }) => {
    return api.put<{ success: boolean; data: Domain; message: string; error: Record<string, unknown>; }>(`/api/jobs/meta/domains/${id}`, data);
  },

  deleteDomain: async (id: string) => {
    return api.delete(`/api/jobs/meta/domains/${id}`);
  },

  // Seniority Levels
  createSeniorityLevel: async (data: { name: string; minExp: number; maxExp: number; description?: string; isActive?: boolean }) => {
    return api.post<{ success: boolean; data: SeniorityLevel; message: string; error: Record<string, unknown>; }>('/api/jobs/meta/seniority-levels', data);
  },

  updateSeniorityLevel: async (id: string, data: { name: string; minExp: number; maxExp: number; description?: string; isActive?: boolean }) => {
    return api.put<{ success: boolean; data: SeniorityLevel; message: string; error: Record<string, unknown>; }>(`/api/jobs/meta/seniority-levels/${id}`, data);
  },

  deleteSeniorityLevel: async (id: string) => {
    return api.delete(`/api/jobs/meta/seniority-levels/${id}`);
  }
};

// Candidates API - matches actual backend endpoints
export const candidatesAPI = {
  uploadResumes: async (jobId: string, files: File[]) => {
    const formData = new FormData();
    formData.append('jobId', jobId);
    files.forEach(file => formData.append('resumes', file));
    return api.post(`/api/candidates/resumes/upload/${jobId}`, formData);
  },
  uploadOfferLetter: async (candidateId: string, jobId: string, file: File) => {
    const formData = new FormData();
    formData.append('candidateId', candidateId);
    formData.append('jobId', jobId);
    formData.append('offerLetter', file);
    return api.post(`/api/candidates/upload/offerLetter/${candidateId}/${jobId}`, formData);
  },

  getByJobId: (jobId: string, params?: { page?: number; limit?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    return api.get<CandidatesResponse>(`/api/candidates/job/${jobId}?${queryParams.toString()}`);
  },

  getAll: async (params?: { sortBy?: string; order?: 'asc' | 'desc' }) => {
    const searchParams = new URLSearchParams();
    if (params?.sortBy) searchParams.append('sortBy', params.sortBy);
    if (params?.order) searchParams.append('order', params.order);
    const query = searchParams.toString() ? `?${searchParams.toString()}` : '';
    return api.get<Candidate[]>(`/api/candidates${query}`);
  },

  fetchAll: async (params: {
    page?: number;
    limit?: number;
    search?: string;
    jobIds?: string[];
    countryIds?: string[];
    customerIds?: string[];
    jobRoleIds?: string[];
    jobTypeIds?: string[];
    skillIds?: string[];
    employmentTypeIds?: string[];
    statuses?: string[];
    qualificationIds?: string[];
    skillLevelIds?: string[];
    minSalary?: number;
    maxSalary?: number;
    minSkillExp?: number;
    maxSkillExp?: number;
    testPassed?: boolean;
    hasResume?: boolean;
    hasTestReport?: boolean;
    isActive?: boolean;
    isTestRequired?: boolean;
    appliedAfter?: string;
    appliedBefore?: string;
    testCompletedAfter?: string;
    testCompletedBefore?: string;
    testSentAfter?: string;
    testSentBefore?: string;
    skillTypes?: string[];
    sortBy?: string;
    order?: 'asc' | 'desc';
    includeInactive?: boolean;
    fields?: string[];
  }) => {
    return api.post<{
      success: boolean;
      data: {
        pagination: { page: number; limit: number; totalPages: number; totalItems: number; hasNextPage: boolean; hasPrevPage: boolean };
        appliedFilters: Record<string, unknown>;
        sorting: Record<string, unknown>;
        candidates: Candidate[];
        filters: Record<string, unknown>;
      };
      message: string;
      error: Record<string, unknown>;
    }>('/api/candidates', params);
  },

  exportCSV: async () => {
    return api.get('/api/candidates/export');
  },

  sendTestLinks: async (data: Array<{ jobId: string; userId: string; candidateIds: string[] }>) => {
    return api.post('/api/candidates/send-email/testLinks', data);
  },

  sendTestStatus: async (data: { jobId: string; userId: string; candidateIds: string[] }) => {
    return api.post('/api/candidates/send-email/test', data);
  },

  getTestResult: async (data: { jobId: string; candidateId: string }) => {
    return api.post('/api/candidates/results/by-candidate', {
      job_id: data.jobId,
      candidate_id: data.candidateId,
    });
  },
  getCandidateHistory: async (data: { candidateId: string }) => {
    return api.post('/api/candidates/candidate-job-history', {
      candidate_id: data.candidateId,
    })
  },

  // Get candidates with analysis for a specific job
  getCandidatesWithAnalysis: async (jobId: string, params?: {
    sortBy?: string;
    order?: 'asc' | 'desc';
    minScore?: number;
    maxScore?: number;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params?.order) queryParams.append('order', params.order);
    if (params?.minScore !== undefined) queryParams.append('minScore', params.minScore.toString());
    if (params?.maxScore !== undefined) queryParams.append('maxScore', params.maxScore.toString());

    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
    
    return api.get<{
      success: boolean;
      data: {
        total: number;
        candidates: Array<{
          candidateJobId: string;
          candidate: {
            id: string;
            firstName: string;
            lastName: string;
            email: string;
            phone: string | null;
          };
          matchScore: number | null;
          strengths: string[] | null;
          matchReasons: string[] | null;
          missingSkills: string[] | null;
          talentAcqNotes: string | null;
          onboardingPlan: string | null;
          hasAnalysis: boolean;
          currentStatus: string;
          resumeUrl: string | null;
        }>;
      };
      message: string;
      error: Record<string, unknown>;
    }>(`/api/jobs/${jobId}/candidates-with-analysis${query}`);
  },

  // Manually trigger analysis for a single candidate
  analyzeSingleCandidate: async (candidateJobId: string) => {
    return api.post<{
      success: boolean;
      data: {
        candidateJobId: string;
        analysis: {
          id: string;
          candidateJobId: string;
          matchScore: number;
          matchReasons: string[];
          missingSkills: string[];
          strengths: string[];
          onboardingPlan: string;
          talentAcqNotes: string;
          analyzedAt: string;
          updatedAt: string;
        };
        candidate: {
          id: string;
          name: string;
          email: string;
        };
      };
      message: string;
      error: Record<string, unknown>;
    }>(`/api/candidate-jobs/${candidateJobId}/analyze`);
  },

  // Batch analyze candidates for a job
  batchAnalyzeCandidates: async (jobId: string, candidateJobIds?: string[]) => {
    return api.post<{
      success: boolean;
      data: {
        total: number;
        analyzed: number;
        failed: number;
        results: Array<{
          candidateJobId: string;
          analysis?: {
            matchScore: number;
            matchReasons: string[];
            missingSkills: string[];
            strengths: string[];
            onboardingPlan: string;
            talentAcqNotes: string;
          };
          error?: string;
        }>;
      };
      message: string;
      error: Record<string, unknown>;
    }>(`/api/jobs/${jobId}/analyze-candidates`, candidateJobIds ? { candidateJobIds } : {});
  }
};

// Admin API - matches actual backend endpoints
export const adminAPI = {
  // Roles
  getRoles: async () => {
    return api.get<{
      success: boolean;
      data: {
        roles: Role[];
      };
      message: string;
      error: Record<string, unknown>;
    }>('/api/admin/roles');
  },

  createRole: async (data: { name: string; isActive?: boolean }) => {
    return api.post<Role>('/api/admin/roles', data);
  },

  updateRole: async (id: string, data: { name?: string; isActive?: boolean }) => {
    return api.put<Role>(`/api/admin/roles/${id}`, data);
  },

  deleteRole: async (id: string) => {
    return api.delete(`/api/admin/roles/${id}`);
  },

  assignPermissionsToRole: async (data: { roleId: string; permissionIds: string[] }) => {
    return api.post<{
      success: boolean;
      message: string;
      data: {
        roleId: string;
        roleName: string;
        totalPermissions: number;
        added: number;
        removed: number;
        unchanged: number;
        currentPermissions: Array<{
          id: string;
          name: string;
          key: string;
          resource: {
            id: string;
            name: string;
          };
        }>;
      };
      error: Record<string, unknown>;
    }>('/api/admin/permissions/roles/assign-permissions', data);
  },

  // Users
  createUser: async (data: { name: string; email: string; password: string; roleIds: string[] }) => {
    return api.post<User>('/api/admin/users', data);
  },

  getAllUsers: async () => {
    return api.get<{
      success: boolean;
      data: {
        page: number;
        totalPages: number;
        totalItems: number;
        users: User[];
      };
      message: string;
      error: Record<string, unknown>;
    }>('/api/admin/users');
  },

  updateUser: async (id: string, data: { name?: string; email?: string; isActive?: boolean }) => {
    return api.put<User>(`/api/admin/users/${id}`, data);
  },

  deleteUser: async (id: string) => {
    return api.delete(`/api/admin/users/${id}`);
  },

  // User Roles
  assignRoles: async (data: { userId: string; roleIds: string[] }) => {
    return api.post('/api/admin/users/assign-roles', data);
  },

  removeRoles: async (data: { userId: string; roleIds: string[] }) => {
    return api.post('/api/admin/users/remove-roles', data);
  },

  updateUserRoles: async (data: { userId: string; roleIds: string[] }) => {
    return api.put('/api/admin/users/roles', data);
  },

  getUserRoles: async (userId: string) => {
    return api.get<{
      success: boolean;
      data: {
        roles: Array<{
          id: string;
          name: string;
          key: string;
          isActive: boolean;
        }>;
      };
      message: string;
      error: Record<string, unknown>;
    }>(`/api/admin/users/${userId}/roles`);
  },

  // Permissions
  createPermission: async (data: { name: string; resourceId: string; description?: string; isActive?: boolean }) => {
    return api.post<Permission>('/api/admin/permissions', data);
  },

  updatePermission: async (id: string, data: { name: string; resourceId: string; description?: string; isActive?: boolean }) => {
    return api.put<Permission>(`/api/admin/permissions/${id}`, data);
  },

  getPermissions: async () => {
    return api.get<{
      success: boolean;
      data: {
        permissions: Permission[];
        total: number;
      };
      message: string;
      error: Record<string, unknown>;
    }>('/api/admin/permissions');
  },

  // Resources
  createResource: async (data: { name: string; description?: string; isActive?: boolean }) => {
    return api.post<Resource>('/api/admin/resources', data);
  },

  getResources: async () => {
    return api.get<{
      success: boolean;
      data: {
        data: Resource[];
      };
      message: string;
      error: Record<string, unknown>;
    }>('/api/admin/resources');
  },

  updateResource: async (id: string, data: { name: string; description?: string; isActive?: boolean }) => {
    return api.put<Resource>(`/api/admin/resources/${id}`, data);
  },

  deleteResource: async (id: string) => {
    return api.delete(`/api/admin/resources/${id}`);
  },

  // Permissions
  deletePermission: async (id: string) => {
    return api.delete(`/api/admin/permissions/${id}`);
  }
};

// Dashboard API - placeholder for now
export const dashboardAPI = {
  getMetrics: async () => {
    // This would need to be implemented based on actual backend endpoints
    return Promise.resolve({
      totalJobs: 0,
      activeJobs: 0,
      totalCandidates: 0,
      totalApplications: 0,
      recentApplications: 0,
      hiringRate: 0,
      averageTimeToHire: 0,
      topDepartments: [],
      applicationsByStatus: []
    } as DashboardMetrics);
  },

  getAnalytics: async () => {
    // Fetch analytics data from backend - using the correct endpoint
    const response = await api.get<{ success: boolean; data: DashboardAnalytics; message: string; error: any }>('/api/dashboard/analytics');
    return response.data;
  }
};

// Reports API
export const reportsAPI = {
  // Get Jobs Reports
  getJobsReports: async (params: {
    type: 'by-role' | 'by-project';
    project?: string;
    status?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<JobReportResponse> => {
    const queryParams = new URLSearchParams();
    queryParams.append('type', params.type);
    if (params.project) queryParams.append('project', params.project);
    if (params.status) queryParams.append('status', params.status);
    if (params.search) queryParams.append('search', params.search);
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());

    const response = await api.get<{
      jobs: Array<{
        id: string;
        jobRole: string;
        projectName: string;
        status: string;
        createdAt: string;
      }>;
      total: number;
      page: number;
      pageSize: number;
    }>(`/api/reports/jobs?${queryParams.toString()}`);
    return {
      success: true,
      data: response,
      message: 'Jobs report retrieved successfully'
    };
  },

  // Get Candidate Reports
  getCandidateReports: async (params: {
    type: 'by-role' | 'work-type';
    project?: string;
    status?: string;
    search?: string;
    jobRole?: string;
    workType?: string;
    page?: number;
    pageSize?: number;
  }): Promise<CandidateReportResponse> => {
    const queryParams = new URLSearchParams();
    queryParams.append('type', params.type);
    if (params.project) queryParams.append('project', params.project);
    if (params.status) queryParams.append('status', params.status);
    if (params.search) queryParams.append('search', params.search);
    if (params.jobRole) queryParams.append('jobRole', params.jobRole);
    if (params.workType) queryParams.append('workType', params.workType);
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());

    const response = await api.get<{
      candidates: Array<{
        id: string;
        candidateName: string;
        email: string;
        jobRole: string;
        workType: string;
        status: string;
        createdAt: string;
      }>;
      total: number;
      page: number;
      pageSize: number;
    }>(`/api/reports/candidates?${queryParams.toString()}`);

    return {
      success: true,
      data: response,
      message: 'Candidates report retrieved successfully'
    };
  },

  // Get candidate test reports
  getCandidateTestReports: async (params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    jobRoleIds?: string[];
    customerIds?: string[];
    testStatuses?: string[];
    statuses?: string[];
    passes?: string;
  }) => {
    const requestBody = {
      page: params?.page || 1,
      limit: params?.pageSize || 10,
      search: params?.search || '',
      jobRoleIds: params?.jobRoleIds || [], // Changed to match backend API
      customerIds: params?.customerIds || [],
      testStatuses: params?.testStatuses || [],
      statuses: params?.statuses || [],
      passes: params?.passes || '',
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
      }>('/api/reports/candidate-test', requestBody);

      return response;
    } catch (error) {
      console.error('Error fetching candidate test reports:', error);
      throw error;
    }
  },
};

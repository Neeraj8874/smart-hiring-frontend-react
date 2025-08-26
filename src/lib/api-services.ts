// API Service modules for Vrize Smart Hiring Platform
import { api } from './api';

// Types based on actual backend structure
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
  meta: any;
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
  description?: string;
  descriptionUrl?: string;
  jobSummary?: string;
  jobRoleId: string;
  countryId: string;
  jobTypeId: string;
  projectId: string;
  isActive: boolean;
  isTestRequired: boolean;
  employmentTypeId?: string;
  workingConditionId?: string;
  currentStatusId: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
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
  project?: {
    id: string;
    name: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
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
    status: 'DRAFT' | 'OPEN' | 'CLOSED' | 'ON_HOLD';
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
  code: string;
}

export interface EmploymentType {
  id: string;
  name: string;
  description?: string;
}

export interface Qualification {
  id: string;
  name: string;
  level: string;
}

export interface WorkingCondition {
  id: string;
  name: string;
  description?: string;
}

export interface SkillLevel {
  id: string;
  name: string;
  level: number;
}

export interface Skill {
  id: string;
  name: string;
  category?: string;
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

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: string;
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
  key: string;
  resourceId?: string;
  description?: string;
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
    return api.get<User>('/api/auth/user/details');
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
    description: string;
    projectId: string;
    jobRoleId: string;
    jobTypeId: string;
    countryId: string;
    isTestRequired: boolean;
    skills?: JobSkill[];
    workingConditionId?: string;
    employmentTypeId?: string;
    jobSummary?: string;
    jobDetails?: {
      minSalary: number;
      maxSalary: number;
      workingConditionNote?: string;
      minQualificationIds?: string[];
    };
  }) => {
    return api.post<Job>('/api/jobs/create', jobData);
  },
  
  update: async (id: string, jobData: any) => {
    return api.put<Job>(`/api/jobs/update/${id}`, jobData);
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
      error: any;
    }>('/api/jobs/get');
  },
  
  fetchAll: async (params: {
    page?: number;
    limit?: number;
    search?: string[];
    jobRoleIds?: string[];
    countryIds?: string[];
    skillIds?: string[];
    skillTypes?: string[];
    statuses?: string[];
    minSalary?: number;
    maxSalary?: number;
    isTestRequired?: boolean;
    hasJobDetails?: boolean;
    sortBy?: string;
    order?: 'asc' | 'desc';
    skillLevelIds?: string[];
    minSkillExp?: number;
    maxSkillExp?: number;
    qualificationIds?: string[];
    projectIds?: string[];
    createdAfter?: string;
    createdBefore?: string;
    hasQualifications?: boolean;
    employmentTypeIds?: string[];
    workingConditionIds?: string[];
  }) => {
    // Convert params to query string for GET request
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          value.forEach(v => searchParams.append(key, v));
        } else {
          searchParams.append(key, value.toString());
        }
      }
    });
    const query = searchParams.toString() ? `?${searchParams.toString()}` : '';
    
    return api.get<{
      success: boolean;
      data: {
        pagination: { page: number; limit: number; totalPages: number; totalItems: number; hasNextPage: boolean; hasPrevPage: boolean };
        appliedFilters: any;
        sorting: any;
        summary: any;
        jobs: Job[];
        filters: any;
      };
      message: string;
      error: any;
    }>(`/api/jobs/get${query}`);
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
      error: any;
    }>(`/api/jobs/preview${query}`);
  },
  
  getById: async (id: string) => {
    return api.get<Job>(`/api/jobs/get/${id}`);
  },
  
  getPreviewById: async (id: string) => {
    return api.get<Job>(`/api/jobs/preview/${id}`);
  },
  
  generateJD: async (id: string) => {
    return api.post(`/api/jobs/generate-jd/${id}`);
  }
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
      error: any;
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
      error: any;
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
  
  createSkill: async (data: { name: string }) => {
    return api.post<Skill>('/api/jobs/meta/skills', data);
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
      error: any;
    }>('/api/jobs/meta/job-roles');
  },
  
  getJobTypes: async () => {
    return api.get<{
      success: boolean;
      data: JobType[];
      message: string;
      error: any;
    }>('/api/jobs/meta/job-types');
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
      error: any;
    }>('/api/jobs/meta/projects');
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
  
  getAll: async (params?: { sortBy?: string; order?: 'asc' | 'desc' }) => {
    const searchParams = new URLSearchParams();
    if (params?.sortBy) searchParams.append('sortBy', params.sortBy);
    if (params?.order) searchParams.append('order', params.order);
    const query = searchParams.toString() ? `?${searchParams.toString()}` : '';
    return api.get<Candidate[]>(`/api/candidates${query}`);
  },
  
  fetchAll: async (params: {
    skillIds?: string[];
    skillTypes?: string[];
    minSkillExp?: number;
    maxSkillExp?: number;
    skillLevelIds?: string[];
    qualificationIds?: string[];
    minSalary?: number;
    maxSalary?: number;
    isTestRequired?: boolean;
    search?: string[];
    jobTypeIds?: string[];
    jobRoleIds?: string[];
    projectIds?: string[];
    countryIds?: string[];
  }) => {
    return api.post<{
      success: boolean;
      data: {
        pagination: { page: number; limit: number; totalPages: number; totalItems: number; hasNextPage: boolean; hasPrevPage: boolean };
        appliedFilters: any;
        sorting: any;
        candidates: Candidate[];
        filters: any;
      };
      message: string;
      error: any;
    }>('/api/candidates', params);
  },
  
  exportCSV: async () => {
    return api.get('/api/candidates/export');
  },
  
  sendTestLinks: async (data: { jobId: string; userId: string; candidateIds: string[] }) => {
    return api.post('/api/candidates/send-email/testLinks', data);
  },
  
  sendTestStatus: async (data: { jobId: string; userId: string; candidateIds: string[] }) => {
    return api.post('/api/candidates/send-email/test', data);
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
      error: any;
    }>('/api/admin/roles');
  },
  
  createRole: async (data: { name: string }) => {
    return api.post<Role>('/api/admin/roles', data);
  },
  
  updateRole: async (id: string, data: { name?: string; isActive?: boolean }) => {
    return api.put<Role>(`/api/admin/roles/${id}`, data);
  },
  
  deleteRole: async (id: string) => {
    return api.delete(`/api/admin/roles/${id}`);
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
      error: any;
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
      error: any;
    }>(`/api/admin/users/${userId}/roles`);
  },
  
  // Permissions
  createPermission: async (data: { name: string; key: string; resourceId: string; description?: string }) => {
    return api.post<Permission>('/api/admin/permissions', data);
  },
  
  updatePermission: async (id: string, data: { name: string; key: string; resourceId: string; description?: string }) => {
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
      error: any;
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
      error: any;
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
  }
};

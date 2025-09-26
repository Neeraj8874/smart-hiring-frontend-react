export interface JobFormData {
  // Basic Information
  jobRole: string;
  customer: string;
  projectIds: string[];
  country: string;
  jobType: string;
  isTestRequired: boolean;
  jobDescription: string;
  companyIndustry: string;
  seniorityLevel: string;
  keyResponsibilities: string[];
  
  // Additional Requirements
  skills: Array<{
    skillId: string;
    skillLevel: string;
    skillType: 'primary' | 'secondary';
  }>;
  employmentType: string;
  department: string;
  assessment:string;
  benefitsPerks: string[];
  totalPositions: number;
  minQualifications: string[];
  minSalary?: number;
  maxSalary?: number;
  
  // Job Summary
  jobSummary: string;
  
  // Metadata
  id?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface JobFormData {
  // Basic Information
  jobRole: string;
  project: string;
  stream: string;
  country: string;
  jobType: string;
  isTestRequired: boolean;
  jobDescription: string;
  
  // Additional Requirements
  skills: Array<{
    skillId: string;
    skillLevel: string;
    skillType: 'primary' | 'secondary';
  }>;
  employmentType: string;
  workingCondition: string;
  workingConditionNote: string;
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

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, CheckCircle, Sparkles, Eye, Copy, Download, Zap, ExternalLink, Loader2 } from "lucide-react";
import { jobCreationSteps } from "@/config/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "@/lib/theme";
import { jobsAPI, jobsMetaAPI } from "@/lib/api-services";
import BasicInformation from "@/components/jobs/BasicInformation";
import { JobFormData } from "@/types/job";
import AdditionalRequirements from "@/components/jobs/AdditionalRequirements";
import JobSummary from "@/components/jobs/JobSummary";
import JobPreview from "../../../../components/jobs/JobPreview";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";

// Helper interfaces for API responses
interface CreateJobResponse {
  id?: string;
  data?: {
    id?: string;
    job?: {
      id?: string;
    };
  };
}



interface MetadataItem {
  id: string;
  name: string;
}

interface MetadataResponse {
  data?: {
    items?: MetadataItem[];
  };
  items?: MetadataItem[];
}

const steps = jobCreationSteps.map((step, index) => ({
  ...step,
  id: index + 1,
}));

export default function CreateJobPage() {
  const router = useRouter();
  const { colors } = useTheme();
  const [currentStep, setCurrentStep] = useState(1);
  const [jobData, setJobData] = useState<JobFormData>({
    jobRole: "",
    project: "",
    stream: "",
    country: "",
    jobType: "",
    isTestRequired: false,
    jobDescription: "",
    skills: [],
    employmentType: "",
    workingCondition: "",
    workingConditionNote: "",
    minQualifications: [],
    minSalary: undefined,
    maxSalary: undefined,
    jobSummary: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [generatedJD, setGeneratedJD] = useState<string>("");
  const [jdUrl, setJdUrl] = useState<string | null>(null);
  const [showJDPanel, setShowJDPanel] = useState(false);

  // Fetch metadata for data mapping
  const { data: jobRoles } = useQuery({
    queryKey: ["job-roles"],
    queryFn: () => jobsMetaAPI.getJobRoles(),
  });

  const { data: projects } = useQuery({
    queryKey: ["projects"],
    queryFn: () => jobsMetaAPI.getProjects(),
  });

  const { data: streamsResponse } = useQuery({
    queryKey: ["streams", jobData.project],
    queryFn: () => {
      if (jobData.project) {
        return jobsMetaAPI.getStreamsByProject(jobData.project);
      }
      return jobsMetaAPI.getStreams();
    },
    enabled: !!jobData.project,
  });

  const { data: countries } = useQuery({
    queryKey: ["countries"],
    queryFn: () => jobsMetaAPI.getCountries(),
  });

  const { data: jobTypes } = useQuery({
    queryKey: ["job-types"],
    queryFn: () => jobsMetaAPI.getJobTypes(),
  });

  const { data: employmentTypes } = useQuery({
    queryKey: ["employment-types"],
    queryFn: () => jobsMetaAPI.getEmploymentTypes(),
  });

  const { data: skills } = useQuery({
    queryKey: ["skills"],
    queryFn: () => jobsMetaAPI.getSkills(),
  });

  const { data: skillLevels } = useQuery({
    queryKey: ["skill-levels"],
    queryFn: () => jobsMetaAPI.getSkillLevels(),
  });

  const { data: workingConditions } = useQuery({
    queryKey: ["working-conditions"],
    queryFn: () => jobsMetaAPI.getWorkingConditions(),
  });

  const { data: qualifications } = useQuery({
    queryKey: ["qualifications"],
    queryFn: () => jobsMetaAPI.getQualifications(),
  });

  // Helper functions to map IDs to names with loading states
  const getJobRoleName = (id: string) => {
    if (!jobRoles) return 'Loading...';
    const role = ((jobRoles as MetadataResponse)?.data?.items || (jobRoles as MetadataResponse)?.items || []).find((r: MetadataItem) => r.id === id);
    return role?.name || id;
  };

  const getProjectName = (id: string) => {
    if (!projects) return 'Loading...';
    const project = ((projects as MetadataResponse)?.data?.items || (projects as MetadataResponse)?.items || []).find((p: MetadataItem) => p.id === id);
    return project?.name || id;
  };

  const getStreamName = (id: string) => {
    if (!streamsResponse) return 'Loading...';
    const stream = ((streamsResponse as MetadataResponse)?.data?.items || (streamsResponse as MetadataResponse)?.items || []).find((s: MetadataItem) => s.id === id);
    return stream?.name || id;
  };

  const getCountryName = (id: string) => {
    if (!countries) return 'Loading...';
    const country = countries?.data?.items?.find((c: MetadataItem) => c.id === id);
    return country?.name || id;
  };

  const getJobTypeName = (id: string) => {
    if (!jobTypes) return 'Loading...';
    const type = ((jobTypes as MetadataResponse)?.data?.items || jobTypes?.data || []).find((t: MetadataItem) => t.id === id);
    return type?.name || id;
  };

  const getEmploymentTypeName = (id: string) => {
    if (!employmentTypes) return 'Loading...';
    const type = employmentTypes?.data?.items?.find((t: MetadataItem) => t.id === id);
    return type?.name || id;
  };

  const getSkillName = (id: string) => {
    if (!skills) return 'Loading...';
    const skill = ((skills as MetadataResponse)?.data?.items || (skills as MetadataResponse)?.items || []).find((s: MetadataItem) => s.id === id);
    return skill?.name || id;
  };

  const getSkillLevelName = (id: string) => {
    if (!skillLevels) return 'Loading...';
    const level = ((skillLevels as MetadataResponse)?.data?.items || (skillLevels as MetadataResponse)?.items || []).find((l: MetadataItem) => l.id === id);
    return level?.name || id;
  };

  const getWorkingConditionName = (id: string) => {
    if (!workingConditions) return 'Loading...';
    const condition = ((workingConditions as MetadataResponse)?.data?.items || (workingConditions as MetadataResponse)?.items || []).find((c: MetadataItem) => c.id === id);
    return condition?.name || id;
  };

  const getQualificationName = (id: string) => {
    if (!qualifications) return 'Loading...';
    const qualification = ((qualifications as MetadataResponse)?.data?.items || (qualifications as MetadataResponse)?.items || []).find((q: MetadataItem) => q.id === id);
    return qualification?.name || id;
  };

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStepClick = (step: number) => {
    // Allow navigation to completed steps or current step
    if (step <= currentStep) {
      setCurrentStep(step);
    }
  };

  const updateJobData = (data: Partial<JobFormData>) => {
    setJobData(prev => ({ ...prev, ...data }));
  };

  const handleSaveAsDraft = async () => {
    // Check if mandatory fields are filled
    if (!jobData.jobRole || !jobData.project || !jobData.jobType || !jobData.country) {
      alert('Please fill in all mandatory fields: Job Role, Project, Job Type, and Country');
      return;
    }

    setIsSavingDraft(true);
    try {
      // Prepare the payload for CreateJob API
      const createJobPayload = {
        jobRoleId: jobData.jobRole,
        jobTypeId: jobData.jobType,
        projectId: jobData.project,
        countryId: jobData.country,
        isTestRequired: jobData.isTestRequired,
        description: jobData.jobDescription || undefined,
        descriptionUrl: undefined, // Will be set later if needed
        jobSummary: undefined, // Will be set in update job
        employmentTypeId: jobData.employmentType || undefined,
        workingConditionId: jobData.workingCondition || undefined,
        skills: jobData.skills.length > 0 ? jobData.skills.map(skill => ({
          skillId: skill.skillId,
          skillLevelId: skill.skillLevel,
          type: skill.skillType.toUpperCase() as 'PRIMARY' | 'SECONDARY'
        })) : undefined,
        jobDetails: {
          minSalary: jobData.minSalary || undefined,
          maxSalary: jobData.maxSalary || undefined,
          workingConditionNote: jobData.workingConditionNote || undefined,
          minQualificationIds: jobData.minQualifications && jobData.minQualifications.length > 0 ? jobData.minQualifications : undefined
        }
      };

      const response = await jobsAPI.create(createJobPayload) as CreateJobResponse;
      
      if (response) {
        // Save the job ID to jobData instead of redirecting
        setJobData(prev => ({ ...prev, id: response.id }));
      }
          } catch (error) {
        // Handle error silently or show user-friendly message
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleCreateJob = async () => {
    // Validate job summary
    // if (!jobData.jobSummary || jobData.jobSummary.length < 10) {
    //   alert('Job summary must be at least 10 characters long.');
    //   return;
    // }

    setIsSubmitting(true);
    try {
      const createJobPayload = {
        jobRoleId: jobData.jobRole,
        jobTypeId: jobData.jobType,
        projectId: jobData.project,
        countryId: jobData.country,
        isTestRequired: jobData.isTestRequired,
        description: jobData.jobDescription || undefined,
        descriptionUrl: undefined,
        jobSummary: jobData.jobSummary,
        employmentTypeId: jobData.employmentType || undefined,
        workingConditionId: jobData.workingCondition || undefined,
        skills: jobData.skills.length > 0 ? jobData.skills.map(skill => ({
          skillId: skill.skillId,
          skillLevelId: skill.skillLevel,
          type: skill.skillType.toUpperCase() as 'PRIMARY' | 'SECONDARY'
        })) : undefined,
        jobDetails: {
          minSalary: jobData.minSalary || undefined,
          maxSalary: jobData.maxSalary || undefined,
          workingConditionNote: jobData.workingConditionNote || undefined,
          minQualificationIds: jobData.minQualifications && jobData.minQualifications.length > 0 ? jobData.minQualifications : undefined
        }
      };

      const response = await jobsAPI.create(createJobPayload) as CreateJobResponse;
      
      if (response) {
        // Handle different possible response structures
        let jobId: string | undefined;
        
        // Try different possible response structures
        if (typeof response === 'object') {
          if ('id' in response) {
            jobId = response.id;
          } else if ('data' in response && response.data && typeof response.data === 'object') {
            const data = response.data as { id?: string; job?: { id?: string } };
            if ('id' in data && data.id) {
              jobId = data.id;
            } else if ('job' in data && data.job && typeof data.job === 'object') {
              if ('id' in data.job && data.job.id) {
                jobId = data.job.id;
              }
            }
          }
        }
        
        if (jobId) {
          // Save the job ID to jobData instead of redirecting
          setJobData(prev => ({ ...prev, id: jobId }));
        } else {
          // Handle missing job ID
          // Try to get the job ID from the jobs list as a fallback
          try {
            // Add a small delay to ensure the job is created
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            const jobsResponse = await jobsAPI.getAll();
            
            if (jobsResponse && jobsResponse.data && jobsResponse.data.jobs && jobsResponse.data.jobs.length > 0) {
              // Get the most recent job (assuming it's the one we just created)
              const latestJob = jobsResponse.data.jobs[0];
              
              if (latestJob && latestJob.id) {
                // Save the job ID instead of redirecting
                setJobData(prev => ({ ...prev, id: latestJob.id }));
                return;
              }
            }
          } catch (fallbackError) {
            // Handle fallback error
          }
          
          alert('Job created successfully but could not get job ID. Please check the jobs list.');
          router.push('/jobs');
        }
      } else {
        throw new Error('Failed to create job');
      }
    } catch (error) {
      // Handle error silently or show user-friendly message
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGenerateWithAI = async () => {
    if (!jobData.jobRole || !jobData.project || !jobData.jobType || !jobData.country) {
      alert('Please fill in all mandatory fields first.');
      return;
    }

    setIsSubmitting(true);
    try {
      // Create job and generate JD in a single API call
      const createJobPayload = {
        jobRoleId: jobData.jobRole,
        jobTypeId: jobData.jobType,
        projectId: jobData.project,
        countryId: jobData.country,
        isTestRequired: jobData.isTestRequired,
        description: jobData.jobDescription || undefined,
        descriptionUrl: undefined,
        jobSummary: jobData.jobSummary,
        employmentTypeId: jobData.employmentType || undefined,
        workingConditionId: jobData.workingCondition || undefined,
        skills: jobData.skills.length > 0 ? jobData.skills.map(skill => ({
          skillId: skill.skillId,
          skillLevelId: skill.skillLevel,
          type: skill.skillType.toUpperCase() as 'PRIMARY' | 'SECONDARY'
        })) : undefined,
        jobDetails: {
          minSalary: jobData.minSalary || undefined,
          maxSalary: jobData.maxSalary || undefined,
          workingConditionNote: jobData.workingConditionNote || undefined,
          minQualificationIds: jobData.minQualifications && jobData.minQualifications.length > 0 ? jobData.minQualifications : undefined
        }
      };

      const response = await jobsAPI.createWithJD(createJobPayload);
      
      if (response && response.data) {
        // Save the job ID to jobData
        if (response.data.job && response.data.job.id) {
          setJobData(prev => ({ ...prev, id: response.data.job.id }));
        }
        
        // Show the generated JD in the right panel
        if (response.data.jdGenerated && response.data.jdUrl) {
          setGeneratedJD('Job description generated successfully!');
          setJdUrl(response.data.jdUrl);
          setShowJDPanel(true);
        } else {
          // JD generation was skipped
          setGeneratedJD('Job created successfully but JD generation was skipped.');
          setJdUrl(null);
          setShowJDPanel(true);
        }
      }
    } catch (error) {
      console.error('Error creating job with JD:', error);
      alert('Failed to create job and generate JD. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <BasicInformation
            data={jobData}
            onUpdate={updateJobData}
            onNext={handleNext}
          />
        );
      case 2:
        return (
          <AdditionalRequirements
            data={jobData}
            onUpdate={updateJobData}
            onNext={handleNext}
            onPrevious={handlePrevious}
          />
        );
      case 3:
        return (
          <div className="space-y-4">
            <div className="bg-muted/30 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-[#0d9488] mb-3">Review & Generate</h3>
              {(!jobRoles || !projects || !countries || !jobTypes || !employmentTypes || !skills || !skillLevels || !workingConditions || !qualifications) && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-700">Loading metadata for better data display...</p>
                </div>
              )}
              
              {/* Basic Information */}
              <div className="space-y-3">
                <div className="border-b pb-2">
                  <h4 className="font-medium text-sm text-muted-foreground mb-2">Basic Information</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div><strong>Job Role:</strong> {jobData.jobRole ? getJobRoleName(jobData.jobRole) : 'Not specified'}</div>
                    <div><strong>Project:</strong> {jobData.project ? getProjectName(jobData.project) : 'Not specified'}</div>
                    <div><strong>Stream:</strong> {jobData.stream ? getStreamName(jobData.stream) : 'Not specified'}</div>
                    <div><strong>Country:</strong> {jobData.country ? getCountryName(jobData.country) : 'Not specified'}</div>
                    <div><strong>Job Type:</strong> {jobData.jobType ? getJobTypeName(jobData.jobType) : 'Not specified'}</div>
                    <div><strong>Employment Type:</strong> {jobData.employmentType ? getEmploymentTypeName(jobData.employmentType) : 'Not specified'}</div>
                  </div>
                  {jobData.jobSummary && (
                    <div className="mt-2">
                      <strong>Job Summary:</strong>
                      <div className="mt-1 text-sm bg-background p-2 rounded border">
                        {jobData.jobSummary}
                      </div>
                    </div>
                  )}
                </div>

                {/* Skills */}
                {jobData.skills && jobData.skills.length > 0 && (
                  <div className="border-b pb-2">
                    <h4 className="font-medium text-sm text-muted-foreground mb-2">Skills & Requirements</h4>
                    <div className="flex flex-wrap gap-2">
                      {jobData.skills.map((skill, index) => (
                        <Badge key={index} variant="secondary" className="text-xs bg-[#0d9488]/10 text-[#0d9488] border-[#0d9488]/20">
                          {getSkillName(skill.skillId)} • {getSkillLevelName(skill.skillLevel)} • {skill.skillType}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Salary & Working Conditions */}
                <div className="border-b pb-2">
                  <h4 className="font-medium text-sm text-muted-foreground mb-2">Salary & Working Conditions</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div><strong>Salary Range:</strong> {jobData.minSalary && jobData.maxSalary ? `$${jobData.minSalary} - $${jobData.maxSalary}` : 'Not specified'}</div>
                    <div><strong>Working Condition:</strong> {jobData.workingCondition ? getWorkingConditionName(jobData.workingCondition) : 'Not specified'}</div>
                    <div><strong>Test Required:</strong> {jobData.isTestRequired ? 'Yes' : 'No'}</div>
                  </div>
                  {jobData.workingConditionNote && (
                    <div className="mt-2">
                      <strong>Working Condition Notes:</strong>
                      <div className="mt-1 text-sm bg-background p-2 rounded border">
                        {jobData.workingConditionNote}
                      </div>
                    </div>
                  )}
                </div>

                {/* Qualifications */}
                {jobData.minQualifications && jobData.minQualifications.length > 0 && (
                  <div>
                    <h4 className="font-medium text-sm text-muted-foreground mb-2">Minimum Qualifications</h4>
                    <div className="flex flex-wrap gap-2">
                      {jobData.minQualifications.map((qualId, index) => (
                        <Badge key={index} variant="outline" className="text-xs bg-[#0d9488]/10 text-[#0d9488] border-[#0d9488]/20">
                          {getQualificationName(qualId)}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button variant="outline" onClick={handlePrevious} className="flex-1 sm:flex-none">
                Previous
              </Button>
              <Button 
                onClick={handleGenerateWithAI} 
                disabled={isSubmitting} 
                className="flex items-center gap-2 flex-1 sm:flex-none"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating Job & Generating JD...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate With AI
                  </>
                )}
              </Button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const renderGeneratedJD = () => {
    if (!showJDPanel) {
      return (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center mx-auto mb-4">
            <div className="w-8 h-8 bg-muted-foreground/20 rounded"></div>
          </div>
          <h3 className="text-lg font-semibold mb-2">No job description yet</h3>
          <p className="text-muted-foreground">
            Complete the form and click "Create Job & Generate JD" to create a job and generate a comprehensive JD
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[#0d9488]">Generated Job Description</h3>
          <Button variant="outline" size="sm" onClick={() => setShowJDPanel(false)} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Details
          </Button>
        </div>
        
        <div className="bg-card border rounded-lg p-6">
          <div className="space-y-4">
            <div><strong>Job Title:</strong> {jobData.jobRole ? getJobRoleName(jobData.jobRole) : 'Not specified'}</div>
            <div><strong>Seniority Level:</strong> {jobData.jobType ? getJobTypeName(jobData.jobType) : 'Not specified'}</div>
            <div><strong>Primary Technology Stack:</strong> {jobData.skills && jobData.skills.length > 0 ? jobData.skills.map(s => getSkillName(s.skillId)).join(', ') : 'Not specified'}</div>
            <div><strong>Years of Experience:</strong> {jobData.minSalary && jobData.maxSalary ? `${jobData.minSalary}-${jobData.maxSalary} years` : 'Not specified'}</div>
            <div><strong>Employment Type:</strong> {jobData.employmentType ? getEmploymentTypeName(jobData.employmentType) : 'Not specified'}</div>
            <div><strong>Work Location:</strong> {jobData.country ? getCountryName(jobData.country) : 'Not specified'}</div>
            <div><strong>Company Industry:</strong> {jobData.project ? getProjectName(jobData.project) : 'Not specified'}</div>
            <div><strong>Job Summary:</strong> {jobData.jobSummary || 'Not specified'}</div>
            
            {generatedJD && (
              <div>
                <strong>Generated Description:</strong>
                <div className="mt-2 p-4 bg-muted/30 rounded-lg">
                  <div dangerouslySetInnerHTML={{ __html: generatedJD }} />
                </div>
              </div>
            )}
            
            {jdUrl && (
              <div>
                <strong>JD Document:</strong>
                <div className="mt-2">
                  <Button variant="outline" size="sm" onClick={() => window.open(jdUrl, '_blank')}>
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View JD Document
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background fixed inset-0 overflow-hidden">
      {/* Full Screen Header */}
      <div className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push('/dashboard')}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                  AI Job Description Generator
                  <Zap className="h-5 w-5 text-primary" />
                </h1>
                <p className="text-sm text-muted-foreground">
                  Create comprehensive, professional job descriptions powered by Gemini AI
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={handleSaveAsDraft}
              disabled={isSavingDraft || isSubmitting || !!jobData.id || !jobData.jobRole || !jobData.project || !jobData.jobType || !jobData.country}
              className="flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              {isSavingDraft ? "Saving..." : jobData.id ? "Job Created" : "Save as Draft"}
            </Button>
          </div>
        </div>
      </div>

      {/* Step Navigation */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-center space-x-8">
            {steps.map((step, index) => {
              const isCompleted = currentStep > step.id;
              const isCurrent = currentStep === step.id;
              
              return (
                <div key={step.id} className="flex items-center">
                  <div
                    className={`flex items-center justify-center w-8 h-8 rounded-full ${
                      isCompleted
                        ? 'bg-primary text-primary-foreground'
                        : isCurrent
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      step.id
                    )}
                  </div>
                  <span className={`ml-2 text-sm font-medium ${
                    isCurrent ? 'text-primary' : 'text-muted-foreground'
                  }`}>
                    {step.label}
                  </span>
                  {index < steps.length - 1 && (
                    <div className="w-8 h-px bg-border mx-4" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-4 h-[calc(100vh-180px)] overflow-y-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-full">
          {/* Left Panel - Job Description Details */}
          <Card className="flex flex-col min-h-0 overflow-hidden">
            <CardHeader className="flex-shrink-0 pb-4">
              <CardTitle>Job Description Details</CardTitle>
              <p className="text-sm text-muted-foreground">
                Provide comprehensive information to generate a professional job description
              </p>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-6 min-h-0">
              {renderStepContent()}
            </CardContent>
          </Card>

          {/* Right Panel - Generated Job Description */}
          <Card className="flex flex-col min-h-0 overflow-hidden">
            <CardHeader className="flex-shrink-0 pb-4">
              <CardTitle>Generated Job Description</CardTitle>
              <p className="text-sm text-muted-foreground">
                AI-generated professional job description
              </p>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-6 min-h-0">
              {renderGeneratedJD()}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

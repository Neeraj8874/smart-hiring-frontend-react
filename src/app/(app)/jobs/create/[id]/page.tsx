"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Save, CheckCircle, Sparkles, Eye, Copy, Download, Zap, ExternalLink, Loader2, Send } from "lucide-react";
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
import JobPreview from "../../../../../components/jobs/JobPreview";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useNotify } from "@/components/ui/NotificationProvider";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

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

export default function EditJobPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;
  const { colors } = useTheme();
  const [currentStep, setCurrentStep] = useState(1);
  const [jobData, setJobData] = useState<JobFormData>({
    jobRole: "",
    customer: "",
    project: "",
    country: "",
    jobType: "",
    isTestRequired: false,
    jobDescription: "",
    companyIndustry: "",
    seniorityLevel: "",
    keyResponsibilities: [],
    skills: [],
    employmentType: "",
    department: "",
    benefitsPerks: [],
    totalPositions: 1,
    minQualifications: [],
    minSalary: undefined,
    maxSalary: undefined,
    jobSummary: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [generatedJD, setGeneratedJD] = useState<string>("");
  const [jdUrl, setJdUrl] = useState<string | null>(null);
  const [showJDPanel, setShowJDPanel] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [showPublishConfirmation, setShowPublishConfirmation] = useState(false);
  const { notify } = useNotify();

  // Fetch existing job data
  const { data: existingJob, isLoading: isLoadingJob } = useQuery({
    queryKey: ["job", jobId],
    queryFn: () => jobsAPI.getById(jobId),
    enabled: !!jobId,
  });

  // Fetch metadata for data mapping
  const { data: jobRoles } = useQuery({
    queryKey: ["job-roles"],
    queryFn: () => jobsMetaAPI.getJobRoles(),
  });

  const { data: customers } = useQuery({
    queryKey: ["customers"],
    queryFn: () => jobsMetaAPI.getCustomers(),
  });

  const { data: projectsResponse } = useQuery({
    queryKey: ["projects", jobData.customer],
    queryFn: async () => {
      if (jobData.customer) {
        console.log("Fetching projects for customer:", jobData.customer);
        const result = await jobsMetaAPI.getProjectsByCustomer(jobData.customer);
        console.log("Projects response:", result);
        return result;
      }
      return { data: { items: [] } };
    },
    enabled: !!jobData.customer,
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

  const { data: departments } = useQuery({
    queryKey: ["departments"],
    queryFn: () => jobsMetaAPI.getDepartments(),
  });

  const { data: domains } = useQuery({
    queryKey: ["domains"],
    queryFn: () => jobsMetaAPI.getDomains(),
  });

  const { data: skills } = useQuery({
    queryKey: ["skills"],
    queryFn: () => jobsMetaAPI.getSkills(),
  });

  const { data: skillLevels } = useQuery({
    queryKey: ["skill-levels"],
    queryFn: () => jobsMetaAPI.getSkillLevels(),
  });

  const { data: benefitsPerks } = useQuery({
    queryKey: ["benefits-perks"],
    queryFn: () => jobsMetaAPI.getBenefitsPerks(),
  });

  const { data: qualifications } = useQuery({
    queryKey: ["qualifications"],
    queryFn: () => jobsMetaAPI.getQualifications(),
  });

  const { data: seniorityLevels } = useQuery({
    queryKey: ["seniority-levels"],
    queryFn: () => jobsMetaAPI.getSeniorityLevels(),
  });

  // Load existing job data when available
  useEffect(() => {
    if (existingJob) {
      // Check if the response is wrapped in a data property
      const job = (existingJob as any)?.data || existingJob;
      
      // Map job skills from jobSkills array to the expected format
      const mappedSkills = job.jobSkills?.map((jobSkill: any) => ({
        skillId: jobSkill.skillId,
        skillLevel: jobSkill.skillLevelId,
        skillType: jobSkill.type?.toLowerCase() || 'primary'
      })) || [];
      
      const mappedJobData = {
        id: job.id || "",
        jobRole: job.jobRoleId || "",
        customer: job.customerId || "",
        project: job.projectId || "", // Map project if available
        country: job.countryId || "",
        jobType: job.jobTypeId || "",
        isTestRequired: job.isTestRequired || false,
        jobDescription: job.description || "",
        companyIndustry: job.domain?.id || "",
        seniorityLevel: job.seniorityLevel?.id || "",
        keyResponsibilities: job.keyResp || [],
        skills: mappedSkills,
        employmentType: job.employmentTypeId || job.employmentType?.id || "",
        department: job.department?.id || "",
        benefitsPerks: job.jobDetails?.benefitsPerksIds || [],
        totalPositions: job.totalPositions || 1,
        minQualifications: job.jobDetails?.jobDetailQualifications?.map((q: any) => q.qualificationId) || [],
        minSalary: job.jobDetails?.minSalary,
        maxSalary: job.jobDetails?.maxSalary,
        jobSummary: job.jobSummary || "",
        status: job.currentStatus?.status || "",
        createdAt: job.createdAt || "",
        updatedAt: job.updatedAt || "",
        descriptionUrl: job.descriptionUrl || "", // Map description URL
      };
      
      console.log("Setting job data:", mappedJobData);
      console.log("Customer ID:", mappedJobData.customer);
      console.log("Project ID:", mappedJobData.project);
      console.log("Description URL:", mappedJobData.descriptionUrl);
      setJobData(mappedJobData);
      
      // Set JD URL and show panel if description URL exists
      if (mappedJobData.descriptionUrl) {
        setJdUrl(mappedJobData.descriptionUrl);
        setShowJDPanel(true);
        setGeneratedJD('Job description loaded successfully!');
      }
    }
  }, [existingJob]);

  // Helper functions for data mapping
  const getJobRoleName = (id: string) => {
    return jobRoles?.data?.items?.find(role => role.id === id)?.name || id;
  };

  const getCustomerName = (id: string) => {
    return customers?.data?.items?.find(customer => customer.id === id)?.name || id;
  };

  const getProjectName = (id: string) => {
    if (Array.isArray(projectsResponse)) {
      return projectsResponse.find((project: any) => project.id === id)?.name || id;
    }
    return (projectsResponse as any)?.data?.items?.find((project: any) => project.id === id)?.name || id;
  };

  const getCountryName = (id: string) => {
    return countries?.data?.items?.find(country => country.id === id)?.name || id;
  };

  const getJobTypeName = (id: string) => {
    return jobTypes?.data?.find((type: any) => type.id === id)?.name || id;
  };

  const getEmploymentTypeName = (id: string) => {
    return employmentTypes?.data?.items?.find(type => type.id === id)?.name || id;
  };

  const getDepartmentName = (id: string) => {
    return departments?.data?.items?.find(dept => dept.id === id)?.name || id;
  };

  const getDomainName = (id: string) => {
    return domains?.data?.items?.find(domain => domain.id === id)?.name || id;
  };

  const getSkillLevelExperienceRange = (skillLevelId: string) => {
    if (Array.isArray(skillLevels)) {
      const skillLevel = skillLevels.find((level: any) => level.id === skillLevelId);
      if (!skillLevel) return "Unknown level";
      
      // Map skill level names to experience ranges
      const levelMap: Record<string, string> = {
        "Beginner": "0-1 years",
        "Intermediate": "1-3 years", 
        "Advanced": "3-5 years",
        "Expert": "5+ years",
        "Senior": "5+ years"
      };
      
      return levelMap[skillLevel.name] || skillLevel.name;
    }
    return "Unknown level";
  };

  const getSalaryRange = (job: any) => {
    if (job.jobDetails?.minSalary && job.jobDetails?.maxSalary) {
      return `${job.jobDetails.minSalary} - ${job.jobDetails.maxSalary}`;
    } else if (job.jobDetails?.minSalary) {
      return `From ${job.jobDetails.minSalary}`;
    } else if (job.jobDetails?.maxSalary) {
      return `Up to ${job.jobDetails.maxSalary}`;
    }
    return null;
  };

  const getSkillName = (skillId: string) => {
    if (Array.isArray(skills)) {
      return skills.find((skill: any) => skill.id === skillId)?.name || skillId;
    }
    return (skills as any)?.data?.items?.find((skill: any) => skill.id === skillId)?.name || skillId;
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

  const handleSaveDraft = async () => {
    setIsSavingDraft(true);
    try {
      const createJobPayload = {
        jobRoleId: jobData.jobRole,
        jobTypeId: jobData.jobType,
        customerId: jobData.customer,
        countryId: jobData.country,
        isTestRequired: jobData.isTestRequired,
        description: jobData.jobDescription,
        descriptionUrl: jdUrl || undefined,
        domainId: jobData.companyIndustry,
        departmentId: jobData.department,
        keyResp: jobData.keyResponsibilities,
        totalPositions: jobData.totalPositions || undefined,
        jobSummary: jobData.jobSummary,
        employmentTypeId: jobData.employmentType,
        workingConditionId: "remote", // Default value
        skills: jobData.skills.map(skill => ({
          skillId: skill.skillId,
          skillLevelId: skill.skillLevel,
          type: skill.skillType as 'PRIMARY' | 'SECONDARY'
        })),
        jobDetails: {
          minSalary: jobData.minSalary,
          maxSalary: jobData.maxSalary,
          minQualificationIds: jobData.minQualifications && jobData.minQualifications.length > 0 ? jobData.minQualifications : undefined,
          benefitsPerksIds: jobData.benefitsPerks && jobData.benefitsPerks.length > 0 ? jobData.benefitsPerks : undefined,
          workingConditionNote: "Remote work available"
        }
      };

      const response = await jobsAPI.update(jobId, createJobPayload as any);
      
      if (response) {
        notify("Job updated successfully", "success");
        router.push("/jobs");
      }
    } catch (error: any) {
      console.error("Error updating job:", error);
      notify(error.message || "Failed to update job", "error");
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const updateJobPayload = {
        jobRoleId: jobData.jobRole,
        jobTypeId: jobData.jobType,
        customerId: jobData.customer,
        countryId: jobData.country,
        isTestRequired: jobData.isTestRequired,
        description: jobData.jobDescription || undefined,
        descriptionUrl: jdUrl || undefined,
        jobSummary: jobData.jobSummary,
        employmentTypeId: jobData.employmentType || undefined,
        seniorityLevelId: jobData.seniorityLevel || undefined,
        departmentId: jobData.department || undefined,
        domainId: jobData.companyIndustry || undefined,
        totalPositions: jobData.totalPositions || 1,
        keyResp: jobData.keyResponsibilities && jobData.keyResponsibilities.length > 0 ? jobData.keyResponsibilities : undefined,
        skills: jobData.skills.length > 0 ? jobData.skills.map(skill => ({
          skillId: skill.skillId,
          skillLevelId: skill.skillLevel,
          type: skill.skillType.toUpperCase() as 'PRIMARY' | 'SECONDARY'
        })) : undefined,
        jobDetails: {
          minSalary: jobData.minSalary || undefined,
          maxSalary: jobData.maxSalary || undefined,
          minQualificationIds: jobData.minQualifications && jobData.minQualifications.length > 0 ? jobData.minQualifications : undefined,
          benefitsPerksIds: jobData.benefitsPerks && jobData.benefitsPerks.length > 0 ? jobData.benefitsPerks : undefined
        },
        generateJD: true,
        jdTemplate: "basic"
      };

      const response = await jobsAPI.updateWithJD(jobId, updateJobPayload);
      
      if (response && response.data) {
        notify(response.message, "success");
        
        // Update job data with the response
        if (response.data.job && response.data.job.id) {
          setJobData(prev => ({ ...prev, id: response.data.job.id }));
        }
        
        // Show the generated JD in the right panel
        if (response.data.jdGenerated && response.data.jdUrl) {
          setGeneratedJD('Job description updated and regenerated successfully!');
          setJdUrl(response.data.jdUrl);
          setShowJDPanel(true);
        } else {
          setGeneratedJD('Job updated successfully but JD generation was skipped.');
          setJdUrl(null);
          setShowJDPanel(true);
        }
      }
    } catch (error: any) {
      console.error("Error updating job:", error);
      notify(error.message || "Failed to update job", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePublishJob = () => {
    if (!jobId) {
      notify("Job ID not found. Please try again.", "error");
      return;
    }

    // Show confirmation dialog
    setShowPublishConfirmation(true);
  };

  const handleConfirmPublish = async () => {
    if (!jobId) {
      notify("Job ID not found. Please try again.", "error");
      return;
    }

    setIsPublishing(true);
    setShowPublishConfirmation(false);
    
    try {
      await jobsAPI.updateStatus(jobId, 'OPEN', 'Job published from edit flow');
      notify("Job published successfully!", "success");
      // Redirect to jobs section after successful publish
      router.push('/jobs');
    } catch (error: any) {
      console.error("Error publishing job:", error);
      notify(error.message || "Failed to publish job. Please try again.", "error");
    } finally {
      setIsPublishing(false);
    }
  };

  const handleEditJob = () => {
    // This is already the edit page, so we can just refresh or show a message
    notify("You are already editing this job", "info");
  };

  const handleOpenJD = () => {
    if (jdUrl) {
      window.open(jdUrl, '_blank');
    } else {
      notify("No job description URL available", "error");
    }
  };

  const updateJobData = (data: Partial<JobFormData>) => {
    setJobData(prev => ({ ...prev, ...data }));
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
          <JobSummary
            data={jobData}
            onUpdate={updateJobData}
            onNext={handleNext}
            onPrevious={handlePrevious}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            isJobCreated={true}
            onEditJob={handleEditJob}
            onPublishJob={handlePublishJob}
            isEditMode={true}
            jobStatus={jobData.status}
            onOpenJD={handleOpenJD}
          />
        );
      default:
        return null;
    }
  };

  if (isLoadingJob || !existingJob) {
    return (
      <div className="min-h-screen bg-background fixed inset-0 overflow-hidden">
        <div className="flex items-center justify-center h-full">
          <div className="flex items-center space-x-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Loading job details...</span>
          </div>
        </div>
      </div>
    );
  }

  const renderGeneratedJD = () => {
    if (!showJDPanel) {
      return (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center mx-auto mb-4">
            <div className="w-8 h-8 bg-muted-foreground/20 rounded"></div>
          </div>
          <h3 className="text-lg font-semibold mb-2">No job description yet</h3>
          <p className="text-muted-foreground">
            Complete the form and click "Update Job & Generate JD" to update the job and generate a comprehensive JD
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
            onClick={() => {
              // Copy JD content to clipboard
              const jdContent = `
Job Title: ${jobData.jobRole ? getJobRoleName(jobData.jobRole) : 'Not specified'}
Company Overview: Join our team at a leading ${jobData.customer ? getCustomerName(jobData.customer) : 'Healthcare IT'} company dedicated to revolutionizing ${jobData.customer ? 'technology solutions' : 'healthcare technology'}. We are seeking a talented ${jobData.jobRole ? getJobRoleName(jobData.jobRole) : 'Software Developer'} to contribute to our innovative solutions in the ${jobData.customer ? getCustomerName(jobData.customer) : 'healthcare'} industry.

Job Summary: ${jobData.jobSummary || 'We are looking for a skilled professional to join our dynamic team. This position offers the opportunity to make a meaningful impact while working in a collaborative environment.'}

${jobData.keyResponsibilities && jobData.keyResponsibilities.length > 0 ? `Key Responsibilities:\n${jobData.keyResponsibilities.map(resp => `• ${resp}`).join('\n')}` : ''}

${jobData.skills && jobData.skills.filter(skill => skill.skillType.toLowerCase() === 'primary').length > 0 ? `Primary Skills:\n${jobData.skills.filter(skill => skill.skillType.toLowerCase() === 'primary').map(skill => `• ${getSkillLevelExperienceRange(skill.skillLevel)} experience in ${getSkillName(skill.skillId)}`).join('\n')}` : ''}

${jobData.skills && jobData.skills.filter(skill => skill.skillType.toLowerCase() === 'secondary').length > 0 ? `Secondary Skills:\n${jobData.skills.filter(skill => skill.skillType.toLowerCase() === 'secondary').map(skill => `• ${getSkillLevelExperienceRange(skill.skillLevel)} experience in ${getSkillName(skill.skillId)}`).join('\n')}` : ''}
              `.trim();
              
              navigator.clipboard.writeText(jdContent).then(() => {
                setIsCopied(true);
                setTimeout(() => setIsCopied(false), 2000);
              });
            }}
          >
            {isCopied ? (
              <>
                <CheckCircle className="h-4 w-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy JD
              </>
            )}
          </Button>
          
          {jdUrl && (
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
              onClick={() => window.open(jdUrl, '_blank')}
            >
              <ExternalLink className="h-4 w-4" />
              View PDF
            </Button>
          )}
          {/* Publish Job Button - Show when job is created and status allows publishing */}
          {jobId && jobData.status && !['OPEN', 'CLOSED'].includes(jobData.status) && (
            <Button
              onClick={handlePublishJob}
              disabled={isPublishing}
              size="sm"
              className="flex items-center gap-2"
            >
              {isPublishing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Publishing...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Publish Job
                </>
              )}
            </Button>
          )}
        </div>

        {/* Generated Content */}
        <div className="prose prose-sm max-w-none">
          <div className="bg-muted/50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-foreground mb-3">Generated Job Description</h3>
            <div className="text-sm text-muted-foreground whitespace-pre-wrap">
              {generatedJD || 'Job description will appear here after generation...'}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background fixed inset-0 overflow-hidden">
      {/* Full Screen Header */}
      <div className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push('/jobs')}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back to Jobs</span>
                <span className="sm:hidden">Back</span>
              </Button>
              <Separator orientation="vertical" className="h-6 hidden sm:block" />
              <div className="min-w-0 flex-1">
                <h1 className="text-lg sm:text-2xl font-bold text-foreground flex items-center gap-2">
                  <span className="hidden sm:inline">AI Job Description Generator</span>
                  <span className="sm:hidden">Edit Job</span>
                  <Zap className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">
                  Edit comprehensive, professional job descriptions powered by Gemini AI
                </p>
              </div>
            </div>
            {/* TODO: Add save as draft button */}
            {/* <Button
              variant="outline"
              onClick={handleSaveAsDraft}
              disabled={isSavingDraft || isSubmitting || !!jobData.id || !jobData.jobRole || !jobData.project || !jobData.jobType || !jobData.country}
              className="flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              {isSavingDraft ? "Saving..." : jobData.id ? "Job Created" : "Save as Draft"}
            </Button> */}
          </div>
        </div>
      </div>

      {/* Step Navigation */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-center space-x-2 sm:space-x-4 md:space-x-8">
            {steps.map((step, index) => {
              const isCompleted = currentStep > step.id;
              const isCurrent = currentStep === step.id;

              return (
                <div key={step.id} className="flex items-center">
                  <div
                    className={`flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full ${isCompleted
                      ? 'bg-primary text-primary-foreground'
                      : isCurrent
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                      }`}
                  >
                    {isCompleted ? (
                      <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                    ) : (
                      <span className="text-xs sm:text-sm font-medium">{step.id}</span>
                    )}
                  </div>
                  <span className={`ml-1 sm:ml-2 text-xs sm:text-sm font-medium ${isCurrent ? 'text-primary' : 'text-muted-foreground'
                    }`}>
                    {step.label}
                  </span>
                  {index < steps.length - 1 && (
                    <div className="w-2 sm:w-4 md:w-8 h-px bg-border mx-1 sm:mx-2 md:mx-4" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-4 h-[calc(100vh-180px)] overflow-y-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 min-h-full">
          {/* Left Panel - Job Description Details */}
          <Card className="flex flex-col min-h-0 overflow-hidden">
            <CardHeader className="flex-shrink-0 pb-3 sm:pb-4">
              <CardTitle className="text-lg sm:text-xl">Job Description Details</CardTitle>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Provide comprehensive information to generate a professional job description
              </p>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 sm:p-6 min-h-0">
              {renderStepContent()}
            </CardContent>
          </Card>

          {/* Right Panel - Generated Job Description */}
          <Card className="flex flex-col min-h-0 overflow-hidden">
            <CardHeader className="flex-shrink-0 pb-3 sm:pb-4">
              <CardTitle className="text-lg sm:text-xl">Generated Job Description</CardTitle>
              <p className="text-xs sm:text-sm text-muted-foreground">
                AI-generated professional job description
              </p>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 sm:p-6 min-h-0">
              {renderGeneratedJD()}
              
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Publish Confirmation Dialog */}
      <AlertDialog open={showPublishConfirmation} onOpenChange={setShowPublishConfirmation}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Publish Job</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to publish this job? This will change job status to Open.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmPublish}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isPublishing ? 'Publishing...' : 'Publish Job'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

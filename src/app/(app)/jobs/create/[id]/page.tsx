"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Save, CheckCircle, Sparkles, Eye, Copy, Download, Zap, ExternalLink, Loader2, Send, ChevronDown } from "lucide-react";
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
import ConfirmationMessageToast from "@/components/ui/confirmationMessageToast";
import { useSmoothScroll } from "@/lib/utils";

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
    projectIds: [],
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
    assessment: "",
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
  const [aiJobDescription, setAiJobDescription] = useState<{
    jobSummary: string;
    keyResponsibilities: string[];
    primaryRequirements: string[];
    secondaryRequirements: string[];
    educationalRequirements: string[];
  } | null>(null);
  const [showJDPanel, setShowJDPanel] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [showPublishConfirmation, setShowPublishConfirmation] = useState(false);
  const { notify } = useNotify();
  const { scrollToTop, scrollToElement } = useSmoothScroll();
  const [showScrollIndicator, setShowScrollIndicator] = useState(false);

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
        projectIds: (job as any).jobProjects
          ? (job as any).jobProjects.map((jp: any) => jp.project?.id).filter((id: string) => id)
          : job.projectIds || [], // Map projects from new jobProjects structure or fallback to old structure
        country: job.countryId || "",
        jobType: job.jobTypeId || "",
        isTestRequired: job.isTestRequired || false,
        jobDescription: job.description || "",
        companyIndustry: job.domain?.id || "",
        seniorityLevel: job.seniorityLevel?.id || "",
        keyResponsibilities: job.keyResp || [],
        skills: mappedSkills,
        employmentType: job.employmentTypeId || job.employmentType?.id || "",
        department: job.departmentId || job.department?.id || "",
        assessment: job.assessment || "",
        benefitsPerks: job.jobDetails?.jobDetailBenefitsPerks?.map((bp: any) => bp.benefitsPerksId) || [],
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

      setJobData(mappedJobData);

      // Set JD URL and show panel if description URL exists
      if (mappedJobData.descriptionUrl) {
        setJdUrl(mappedJobData.descriptionUrl);
        setShowJDPanel(true);
        setGeneratedJD('Job description loaded successfully!');
      }

      // Set AI job description if available
      if (job.aiJobDescription) {
        setAiJobDescription(job.aiJobDescription);
      }
    }
  }, [existingJob]);

  const handleConfirmationClose = useCallback(() => {
    setShowPublishConfirmation(false);
  }, []);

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
    if (!skillLevels) return '';

    // Handle different data structures for skillLevels
    let levelsArray: any[] = [];
    if (Array.isArray(skillLevels)) {
      levelsArray = skillLevels;
    } else if ((skillLevels as any)?.data?.items && Array.isArray((skillLevels as any).data.items)) {
      levelsArray = (skillLevels as any).data.items;
    } else if ((skillLevels as any)?.data && Array.isArray((skillLevels as any).data)) {
      levelsArray = (skillLevels as any).data;
    }

    if (levelsArray.length > 0) {
      const level = levelsArray.find((l: any) => l.id === skillLevelId);
      if (level && level.minExp !== undefined && level.maxExp !== undefined) {
        if (level.maxExp === null) {
          return `${level.minExp}+ years`;
        }
        return `${level.minExp} to ${level.maxExp} years`;
      }
    }
    return '';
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
        projectIds: jobData.projectIds && jobData.projectIds.length > 0 ? jobData.projectIds : undefined,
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
    scrollToTop('.h-\\[calc\\(100vh-180px\\)\\]');

    try {
      const updateJobPayload = {
        jobRoleId: jobData.jobRole,
        jobTypeId: jobData.jobType,
        customerId: jobData.customer,
        countryId: jobData.country,
        projectIds: jobData.projectIds && jobData.projectIds.length > 0 ? jobData.projectIds : undefined,
        isTestRequired: jobData.isTestRequired,
        assessmentId: jobData.assessment,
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
        jdTemplate: "ai"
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
          // Set AI job description if available
          if (response.data.aiJobDescription) {
            setAiJobDescription(response.data.aiJobDescription);
            setShowScrollIndicator(true);
          }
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
      notify("Job published successfully!", "success", () => {
        router.push("/jobs");
      });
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
    // Show loader when submitting
    if (isSubmitting) {
      return (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center mx-auto mb-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Generating Job Description...</h3>
          <p className="text-muted-foreground">
            Please wait while we update and generate a comprehensive JD
          </p>
        </div>
      );
    }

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
                Copy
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
              <Eye className="h-4 w-4" />
              Preview JD
            </Button>
          )}
          {jdUrl && (
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
              onClick={() => {
                // Download JD directly
                if (jdUrl) {
                  const link = document.createElement('a');
                  link.href = jdUrl;
                  link.download = `job-description-${jobData.jobRole ? getJobRoleName(jobData.jobRole).replace(/\s+/g, '-').toLowerCase() : 'jd'}.pdf`;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }
              }}
              disabled={!jdUrl}
            >
              <Download className="h-4 w-4" />
              Export PDF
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
        <div className="bg-card border rounded-lg p-6">
          <div className="space-y-4">
            {/* Job Title */}
            <div>
              <strong className="text-sm font-semibold text-foreground">Job Title:</strong>
              <p className="text-sm mt-1">
                {jobData.jobRole ? getJobRoleName(jobData.jobRole) : 'Not specified'}
                {jobData.employmentType && ` (${getEmploymentTypeName(jobData.employmentType)}, ${jobData.country ? getCountryName(jobData.country) : 'Remote'})`}
              </p>
            </div>

            {/* Company Overview */}
            <div>
              <strong className="text-sm font-semibold text-foreground">Company Overview:</strong>
              <p className="text-sm mt-1">
                Join our team at a leading {jobData.customer ? getCustomerName(jobData.customer) : 'Healthcare IT'} company dedicated to revolutionizing {jobData.customer ? 'technology solutions' : 'healthcare technology'}. We are seeking a talented {jobData.jobRole ? getJobRoleName(jobData.jobRole) : 'Software Developer'} to contribute to our innovative solutions in the {jobData.customer ? getCustomerName(jobData.customer) : 'healthcare'} industry.
              </p>
            </div>

            {/* Job Summary */}
            <div>
              <strong className="text-sm font-semibold text-foreground">Job Summary:</strong>
              <p className="text-sm mt-1">
                {jobData.jobSummary || 'We are looking for a skilled professional to join our dynamic team. This position offers the opportunity to make a meaningful impact while working in a collaborative environment.'}
              </p>
            </div>

            {/* Key Responsibilities */}
            {jobData.keyResponsibilities && jobData.keyResponsibilities.length > 0 && (
              <div>
                <strong className="text-sm font-semibold text-foreground">Key Responsibilities:</strong>
                <ul className="text-sm mt-1 space-y-1">
                  {jobData.keyResponsibilities.map((resp, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 bg-foreground rounded-full mt-2 flex-shrink-0"></span>
                      <span>{resp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Primary Skills */}
            {jobData.skills && jobData.skills.filter(skill => skill.skillType.toLowerCase() === 'primary').length > 0 && (
              <div>
                <strong className="text-sm font-semibold text-foreground">Primary Skills:</strong>
                <ul className="text-sm mt-1 space-y-1">
                  {jobData.skills
                    .filter(skill => skill.skillType.toLowerCase() === 'primary')
                    .map((skill, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-foreground rounded-full mt-2 flex-shrink-0"></span>
                        <span>
                          {getSkillLevelExperienceRange(skill.skillLevel)} experience in {getSkillName(skill.skillId)}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            )}

            {/* Secondary Skills */}
            {jobData.skills && jobData.skills.filter(skill => skill.skillType.toLowerCase() === 'secondary').length > 0 && (
              <div>
                <strong className="text-sm font-semibold text-foreground">Secondary Skills:</strong>
                <ul className="text-sm mt-1 space-y-1">
                  {jobData.skills
                    .filter(skill => skill.skillType.toLowerCase() === 'secondary')
                    .map((skill, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-foreground rounded-full mt-2 flex-shrink-0"></span>
                        <span>
                          {getSkillLevelExperienceRange(skill.skillLevel)} experience in {getSkillName(skill.skillId)}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* AI Job Description */}
        {aiJobDescription && (
          <div className="mt-4">
            <strong className="text-sm font-semibold text-foreground" data-ai-jd-section>AI Generated Job Description:</strong>
            <div className="mt-2 p-4 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium text-purple-800">AI Enhanced Content</span>
              </div>

              <div className="space-y-4 text-sm text-gray-700">
                {/* Job Summary */}
                <div>
                  <strong className="text-sm font-semibold text-foreground">Job Summary:</strong>
                  <p className="mt-1 leading-relaxed">{aiJobDescription.jobSummary}</p>
                </div>

                {/* Key Responsibilities */}
                {aiJobDescription.keyResponsibilities && aiJobDescription.keyResponsibilities.length > 0 && (
                  <div>
                    <strong className="text-sm font-semibold text-foreground">Key Responsibilities:</strong>
                    <ul className="mt-1 space-y-1">
                      {aiJobDescription.keyResponsibilities.map((resp, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 flex-shrink-0"></span>
                          <span>{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Primary Requirements */}
                {aiJobDescription.primaryRequirements && aiJobDescription.primaryRequirements.length > 0 && (
                  <div>
                    <strong className="text-sm font-semibold text-foreground">Primary Requirements:</strong>
                    <ul className="mt-1 space-y-1">
                      {aiJobDescription.primaryRequirements.map((req, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 flex-shrink-0"></span>
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Secondary Requirements */}
                {aiJobDescription.secondaryRequirements && aiJobDescription.secondaryRequirements.length > 0 && (
                  <div>
                    <strong className="text-sm font-semibold text-foreground">Secondary Requirements:</strong>
                    <ul className="mt-1 space-y-1">
                      {aiJobDescription.secondaryRequirements.map((req, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 flex-shrink-0"></span>
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Educational Requirements */}
                {aiJobDescription.educationalRequirements && aiJobDescription.educationalRequirements.length > 0 && (
                  <div>
                    <strong className="text-sm font-semibold text-foreground">Educational Requirements:</strong>
                    <ul className="mt-1 space-y-1">
                      {aiJobDescription.educationalRequirements.map((req, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 flex-shrink-0"></span>
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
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
            <CardHeader className="flex-shrink-0 pb-3 sm:pb-4 relative">
              {!isSubmitting && (
                <>
                  <CardTitle className="text-lg sm:text-xl">Generated Job Description</CardTitle>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    AI-generated professional job description
                  </p>
                </>
              )}

              {/* Small circular button */}
              {showScrollIndicator && !isSubmitting && (
                <div className="absolute top-1/2 right-9 -translate-y-1/2">
                  <div className="relative group">
                    <button className="bg-primary text-primary-foreground h-10 w-10 flex items-center justify-center rounded-full shadow-lg border animate-bounce"
                      onClick={() => scrollToElement('.h-\\[calc\\(100vh-180px\\)\\]', '[data-ai-jd-section]')}
                    >
                      <ChevronDown className="h-5 w-5" />
                    </button>

                    {/* Tooltip text on hover */}
                    <span className="absolute right-full mr-3 top-1/4 -translate-y-1/2 whitespace-nowrap 
                       bg-primary text-primary-foreground text-xs font-medium 
                       px-3 py-1 rounded-md shadow opacity-0 group-hover:opacity-100 
                       transition-opacity duration-200">
                      Scroll down to see AI generated JD
                    </span>
                  </div>
                </div>
              )}
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 sm:p-6 min-h-0">
              {renderGeneratedJD()}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Publish Confirmation Dialog */}
      <ConfirmationMessageToast
        open={showPublishConfirmation}
        onClose={handleConfirmationClose}
        onSubmit={() => {
          handleConfirmPublish();
        }}
        cancelButtonLabel="Cancel"
        submitButtonLabel="Publish Job"
        confirmationMessage={`Are you sure you want to publish this job? This will change the job status to Open.`}
        heading="Publish Job"
      />
    </div>
  );
}

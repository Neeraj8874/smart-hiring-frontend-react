"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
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

export default function CreateJobPage() {
  const router = useRouter();
  const { colors } = useTheme();
  const [currentStep, setCurrentStep] = useState(1);
  const [jobData, setJobData] = useState<JobFormData>({
    jobRole: "",
    customer: "",
    projectIds: [],
    country: "",
    jobType: "",
    isTestRequired: true,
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
    queryFn: () => {
      if (jobData.customer) {
        return jobsMetaAPI.getProjectsByCustomer(jobData.customer);
      }
      // return jobsMetaAPI.getProjects();
    },
    // enabled: !!jobData.customer,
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



  const { data: qualifications } = useQuery({
    queryKey: ["qualifications"],
    queryFn: () => jobsMetaAPI.getQualifications(),
  });

  const { data: domains } = useQuery({
    queryKey: ["domains"],
    queryFn: () => jobsMetaAPI.getDomains(),
  });

  const { data: seniorityLevels } = useQuery({
    queryKey: ["seniority-levels"],
    queryFn: () => jobsMetaAPI.getSeniorityLevels(),
  });

  const { data: departments } = useQuery({
    queryKey: ["departments"],
    queryFn: () => jobsMetaAPI.getDepartments(),
  });

  const { data: benefitsPerks } = useQuery({
    queryKey: ["benefits-perks"],
    queryFn: () => jobsMetaAPI.getBenefitsPerks(),
  });

  // Helper functions to map IDs to names with loading states
  const getJobRoleName = (id: string) => {
    if (!jobRoles) return 'Loading...';
    const role = ((jobRoles as MetadataResponse)?.data?.items || (jobRoles as MetadataResponse)?.items || []).find((r: MetadataItem) => r.id === id);
    return role?.name || id;
  };

  const getCustomerName = (id: string) => {
    if (!customers) return 'Loading...';
    const customer = ((customers as MetadataResponse)?.data?.items || (customers as MetadataResponse)?.items || []).find((c: MetadataItem) => c.id === id);
    return customer?.name || id;
  };

  const getProjectName = (id: string) => {
    if (!projectsResponse) return 'Loading...';
    const project = ((projectsResponse as MetadataResponse)?.data?.items || (projectsResponse as MetadataResponse)?.items || []).find((p: MetadataItem) => p.id === id);
    return project?.name || id;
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

  const getSkillLevelExperienceRange = (id: string) => {
    if (!skillLevels) return '';
    const level = ((skillLevels as MetadataResponse)?.data?.items || (skillLevels as MetadataResponse)?.items || []).find((l: any) => l.id === id) as any;
    if (level && level.minExp !== undefined && level.maxExp !== undefined) {
      if (level.maxExp === null) {
        return `${level.minExp}+ years`;
      }
      return `${level.minExp} to ${level.maxExp} years`;
    }
    return '';
  };

  const handleConfirmationClose = useCallback(() => {
    setShowPublishConfirmation(false);
  }, []);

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
    if (!jobData.jobRole || !jobData.customer || !jobData.jobType || !jobData.country) {
      alert('Please fill in all mandatory fields: Job Role, Customer, Job Type, and Country');
      return;
    }

    setIsSavingDraft(true);
    try {
      // Prepare the payload for CreateJob API
      const createJobPayload = {
        jobRoleId: jobData.jobRole,
        jobTypeId: jobData.jobType,
        customerId: jobData.customer,
        countryId: jobData.country,
        projectIds: jobData.projectIds && jobData.projectIds.length > 0 ? jobData.projectIds : undefined,
        isTestRequired: jobData.isTestRequired,
        description: jobData.jobDescription || undefined,
        descriptionUrl: undefined, // Will be set later if needed
        jobSummary: undefined, // Will be set in update job
        employmentTypeId: jobData.employmentType || undefined,
        companyIndustryId: jobData.companyIndustry || undefined,
        seniorityLevelId: jobData.seniorityLevel || undefined,
        keyResp: jobData.keyResponsibilities || undefined,
        skills: jobData.skills.length > 0 ? jobData.skills.map(skill => ({
          skillId: skill.skillId,
          skillLevelId: skill.skillLevel,
          type: skill.skillType.toUpperCase() as 'PRIMARY' | 'SECONDARY'
        })) : undefined,
        jobDetails: {
          minSalary: jobData.minSalary || undefined,
          maxSalary: jobData.maxSalary || undefined,
          minQualificationIds: jobData.minQualifications && jobData.minQualifications.length > 0 ? jobData.minQualifications : undefined,
          benefitsPerksIds: jobData.benefitsPerks && jobData.benefitsPerks.length > 0 ? jobData.benefitsPerks : undefined,
          departmentId: jobData.department || undefined,
          totalPositions: jobData.totalPositions || undefined
        }
      };

      const response = await jobsAPI.create(createJobPayload) as CreateJobResponse;

      if (response) {
        // Save the job ID to jobData instead of redirecting
        setJobData(prev => ({ ...prev, id: response.id, status: 'DRAFT' }));
      }
    } catch (error) {
      // Handle error silently or show user-friendly message
    } finally {
      setIsSavingDraft(false);
    }
  };


  const handleGenerateWithAI = async () => {
    scrollToTop('.h-\\[calc\\(100vh-180px\\)\\]');

    if (!jobData.jobRole || !jobData.customer || !jobData.jobType || !jobData.country) {
      alert('Please fill in all mandatory fields first.');
      return;
    }

    setIsSubmitting(true);
    try {
      // Create job and generate JD in a single API call
      const createJobPayload = {
        jobRoleId: jobData.jobRole,
        jobTypeId: jobData.jobType,
        customerId: jobData.customer,
        countryId: jobData.country,
        projectIds: jobData.projectIds && jobData.projectIds.length > 0 ? jobData.projectIds : undefined,
        isTestRequired: jobData.isTestRequired,
        assessmentId: jobData.assessment,
        description: jobData.jobDescription || undefined,
        descriptionUrl: undefined,
        jobSummary: jobData.jobSummary,
        employmentTypeId: jobData.employmentType || undefined,
        seniorityLevelId: jobData.seniorityLevel || undefined,
        departmentId: jobData.department || undefined,
        domainId: jobData.companyIndustry || undefined,
        totalPositions: jobData.totalPositions || undefined,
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

      const response = await jobsAPI.createWithJD(createJobPayload);

      if (response && response.data) {
        // Save the job ID to jobData
        notify(response.message, "success")
        if (response.data.job && response.data.job.id) {
          setJobData(prev => ({
            ...prev,
            id: response.data.job.id,
            status: response.data.job.currentStatus?.status || 'DRAFT'
          }));
        }

        // Show the generated JD in the right panel
        if (response.data.jdGenerated && response.data.jdUrl) {
          notify(response.message, "success")
          setGeneratedJD('Job description generated successfully!');
          setJdUrl(response.data.jdUrl);
          // Set AI job description if available
          if (response.data.aiJobDescription) {
            setAiJobDescription(response.data.aiJobDescription);
            setShowScrollIndicator(true);
          }
          setShowJDPanel(true);
        } else {
          // JD generation was skipped
          setGeneratedJD('Job created successfully but JD generation was skipped.');
          setJdUrl(null);
          setShowJDPanel(true);
        }

      }
    } catch (error: any) {
      notify(error.message, "success")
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
          <JobSummary
            data={jobData}
            onUpdate={updateJobData}
            onNext={handleGenerateWithAI}
            onPrevious={handlePrevious}
            onSubmit={handleGenerateWithAI}
            isSubmitting={isSubmitting}
            isJobCreated={!!jobData.id}
            onEditJob={handleEditJob}
            onPublishJob={handlePublishJob}
            isCreateMode={true}
          />
        );
      default:
        return null;
    }
  };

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
            Please wait while we generate a comprehensive JD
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
            Complete the form and click "Create Job & Generate JD" to create a job and generate a comprehensive JD
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {/* Header Section */}
        {/* <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Generated Job Description</h3>
            <p className="text-sm text-muted-foreground">AI-generated professional job description</p>
          </div>
        </div> */}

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
                // Show "Copied" state for 2 seconds
                setIsCopied(true);
                setTimeout(() => {
                  setIsCopied(false);
                }, 2000);
                console.log('JD content copied to clipboard');
              }).catch(err => {
                console.error('Failed to copy: ', err);
              });
            }}
          >
            <Copy className="h-4 w-4" />
            {isCopied ? 'Copied!' : 'Copy'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
            onClick={() => {
              // Open JD PDF in new tab (same as View JD Document)
              if (jdUrl) {
                window.open(jdUrl, '_blank');
              }
            }}
            disabled={!jdUrl}
          >
            <Eye className="h-4 w-4" />
            Preview JD
          </Button>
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
          {/* Publish Job Button - Show when job is created and status allows publishing */}
          {jobData.id && jobData.status && !['OPEN', 'CLOSED', 'Open', 'Closed'].includes(jobData.status) && (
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

        {/* Preview Badge */}
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">
            <Eye className="h-3 w-3 mr-1" />
            Preview
          </Badge>
          <span className="text-xs text-muted-foreground">
            The Preview content will be similar to the PDF version
          </span>
        </div>

        {/* Job Description Content */}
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

            {/* AI Job Description */}
            {aiJobDescription && (
              <div>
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
        </div>
      </div>
    );
  };

  const handlePublishJob = () => {
    if (!jobData.id) {
      notify("Job ID not found. Please try again.", "error");
      return;
    }

    // Show confirmation dialog
    setShowPublishConfirmation(true);
  };

  const handleConfirmPublish = async () => {
    if (!jobData.id) {
      notify("Job ID not found. Please try again.", "error");
      return;
    }

    setIsPublishing(true);
    setShowPublishConfirmation(false);

    try {
      await jobsAPI.updateStatus(jobData.id, 'OPEN', 'Job published from create flow');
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
    if (jobData.id) {
      router.push(`/jobs/create/${jobData.id}`);
    }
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
                disabled={isSubmitting}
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
                  <span className="sm:hidden">Create Job</span>
                  <Zap className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">
                  Create comprehensive, professional job descriptions powered by Gemini AI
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
              {showScrollIndicator && (
                <div className="absolute top-1/2 right-9 -translate-y-1/2">
                  <div className="relative group">
                    <button className="bg-primary text-primary-foreground h-10 w-10 flex items-center justify-center rounded-full shadow-lg border animate-bounce" onClick={() => scrollToElement('.h-\\[calc\\(100vh-180px\\)\\]', '[data-ai-jd-section]')}>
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

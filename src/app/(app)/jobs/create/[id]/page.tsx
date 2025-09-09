"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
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
import JobPreview from "../../../../../components/jobs/JobPreview";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useNotify } from "@/components/ui/NotificationProvider";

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
    openPositions: 1,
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
  const [isCopied, setIsCopied] = useState(false);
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
    queryFn: () => {
      if (jobData.customer) {
        return jobsMetaAPI.getProjectsByCustomer(jobData.customer);
      }
      return Promise.resolve({ data: { items: [] } });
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
    if (existingJob?.data) {
      const job = existingJob.data;
      setJobData({
        jobRole: job.jobRoleId || "",
        customer: job.customerId || "",
        project: job.projectId || "",
        country: job.countryId || "",
        jobType: job.jobTypeId || "",
        isTestRequired: job.isTestRequired || false,
        jobDescription: job.description || "",
        companyIndustry: job.domainId || "",
        seniorityLevel: job.seniorityLevelId || "",
        keyResponsibilities: job.keyResp || [],
        skills: job.skills || [],
        employmentType: job.employmentTypeId || "",
        department: job.departmentId || "",
        benefitsPerks: job.benefitsPerksIds || [],
        openPositions: job.openPositions || 1,
        minQualifications: job.jobDetails?.minQualificationIds || [],
        minSalary: job.jobDetails?.minSalary,
        maxSalary: job.jobDetails?.maxSalary,
        jobSummary: job.jobSummary || "",
      });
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
    return projectsResponse?.data?.items?.find(project => project.id === id)?.name || id;
  };

  const getCountryName = (id: string) => {
    return countries?.data?.items?.find(country => country.id === id)?.name || id;
  };

  const getJobTypeName = (id: string) => {
    return jobTypes?.data?.items?.find(type => type.id === id)?.name || id;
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
    const skillLevel = skillLevels?.data?.items?.find(level => level.id === skillLevelId);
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
        descriptionUrl: jdUrl,
        domainId: jobData.companyIndustry,
        departmentId: jobData.department,
        keyResp: jobData.keyResponsibilities,
        openPositions: jobData.openPositions,
        benefitsPerksIds: jobData.benefitsPerks,
        jobSummary: jobData.jobSummary,
        employmentTypeId: jobData.employmentType,
        workingConditionId: "remote", // Default value
        skills: jobData.skills.map(skill => ({
          skillId: skill.skillId,
          skillLevelId: skill.skillLevelId,
          type: skill.skillType as 'PRIMARY' | 'SECONDARY'
        })),
        jobDetails: {
          minSalary: jobData.minSalary,
          maxSalary: jobData.maxSalary,
          workingConditionNote: "Remote work available",
          minQualificationIds: jobData.minQualifications
        }
      };

      const response = await jobsAPI.update(jobId, createJobPayload);
      
      if (response.data) {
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
      const createJobPayload = {
        jobRoleId: jobData.jobRole,
        jobTypeId: jobData.jobType,
        customerId: jobData.customer,
        countryId: jobData.country,
        isTestRequired: jobData.isTestRequired,
        description: jobData.jobDescription,
        descriptionUrl: jdUrl,
        domainId: jobData.companyIndustry,
        departmentId: jobData.department,
        keyResp: jobData.keyResponsibilities,
        openPositions: jobData.openPositions,
        benefitsPerksIds: jobData.benefitsPerks,
        jobSummary: jobData.jobSummary,
        employmentTypeId: jobData.employmentType,
        workingConditionId: "remote", // Default value
        skills: jobData.skills.map(skill => ({
          skillId: skill.skillId,
          skillLevelId: skill.skillLevelId,
          type: skill.skillType as 'PRIMARY' | 'SECONDARY'
        })),
        jobDetails: {
          minSalary: jobData.minSalary,
          maxSalary: jobData.maxSalary,
          workingConditionNote: "Remote work available",
          minQualificationIds: jobData.minQualifications
        }
      };

      const response = await jobsAPI.update(jobId, createJobPayload);
      
      if (response.data) {
        notify("Job updated and published successfully", "success");
        router.push("/jobs");
      }
    } catch (error: any) {
      console.error("Error updating job:", error);
      notify(error.message || "Failed to update job", "error");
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
            onDataChange={setJobData}
            onNext={handleNext}
          />
        );
      case 2:
        return (
          <AdditionalRequirements
            data={jobData}
            onDataChange={setJobData}
            onNext={handleNext}
            onPrevious={handlePrevious}
          />
        );
      case 3:
        return (
          <JobSummary
            data={jobData}
            onDataChange={setJobData}
            onNext={handleNext}
            onPrevious={handlePrevious}
          />
        );
      case 4:
        return (
          <JobPreview
            data={jobData}
            onDataChange={setJobData}
            onSubmit={handleSubmit}
            onPrevious={handlePrevious}
            isSubmitting={isSubmitting}
            isSavingDraft={isSavingDraft}
            onSaveDraft={handleSaveDraft}
            generatedJD={generatedJD}
            setGeneratedJD={setGeneratedJD}
            jdUrl={jdUrl}
            setJdUrl={setJdUrl}
            showJDPanel={showJDPanel}
            setShowJDPanel={setShowJDPanel}
            isCopied={isCopied}
            setIsCopied={setIsCopied}
            getJobRoleName={getJobRoleName}
            getCustomerName={getCustomerName}
            getProjectName={getProjectName}
            getCountryName={getCountryName}
            getJobTypeName={getJobTypeName}
            getEmploymentTypeName={getEmploymentTypeName}
            getDepartmentName={getDepartmentName}
            getDomainName={getDomainName}
            getSkillLevelExperienceRange={getSkillLevelExperienceRange}
            getSalaryRange={getSalaryRange}
          />
        );
      default:
        return null;
    }
  };

  if (isLoadingJob) {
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

  return (
    <div className="min-h-screen bg-background fixed inset-0 overflow-hidden">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.back()}
                className="flex items-center space-x-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-lg font-semibold">Edit Job</h1>
                <p className="text-sm text-muted-foreground">
                  {existingJob?.data?.jobRole?.name || 'Loading...'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-xs">
                Step {currentStep} of {steps.length}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-4 py-4 overflow-x-auto">
            {steps.map((step, index) => (
              <div
                key={step.id}
                className={`flex items-center space-x-2 whitespace-nowrap ${
                  currentStep > step.id
                    ? "text-green-600"
                    : currentStep === step.id
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    currentStep > step.id
                      ? "bg-green-100 text-green-600"
                      : currentStep === step.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {currentStep > step.id ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    step.id
                  )}
                </div>
                <span className="text-sm font-medium">{step.name}</span>
                {index < steps.length - 1 && (
                  <div className="w-8 h-px bg-border ml-4" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <span>{steps[currentStep - 1]?.name}</span>
                {currentStep === 4 && (
                  <Badge variant="secondary" className="ml-2">
                    <Sparkles className="h-3 w-3 mr-1" />
                    Preview
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {renderStepContent()}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, CheckCircle } from "lucide-react";
import { jobCreationSteps } from "@/config/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "@/lib/theme";
import { jobsAPI } from "@/lib/api-services";
import BasicInformation from "@/components/jobs/BasicInformation";
import { JobFormData } from "@/types/job";
import AdditionalRequirements from "@/components/jobs/AdditionalRequirements";
import JobSummary from "@/components/jobs/JobSummary";
import JobPreview from "../../../../components/jobs/JobPreview";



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

      const response = await jobsAPI.create(createJobPayload);
      
      if (response) {
        // Redirect to update job screen with the created job ID
        router.push(`/jobs/create/${response.id}`);
      }
    } catch (error) {
      console.error('Error saving job as draft:', error);
      alert('Failed to save job as draft. Please try again.');
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleCreateJob = async () => {
    // Validate job summary
    if (!jobData.jobSummary || jobData.jobSummary.length < 10) {
      alert('Job summary must be at least 10 characters long.');
      return;
    }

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

      const response = await jobsAPI.create(createJobPayload);
      
      if (response) {
        // Handle different possible response structures
        let jobId: string | undefined;
        
        // Try different possible response structures
        if (typeof response === 'object') {
          if ('id' in response) {
            jobId = response.id;
          } else if ('data' in response && (response as any).data && typeof (response as any).data === 'object') {
            if ('id' in (response as any).data) {
              jobId = (response as any).data.id;
            } else if ('job' in (response as any).data && (response as any).data.job && typeof (response as any).data.job === 'object' && 'id' in (response as any).data.job) {
              jobId = (response as any).data.job.id;
            }
          }
        }
        
        if (jobId) {
          // Redirect to update job page with the created job ID
          router.push(`/jobs/create/${jobId}`);
        } else {
          console.error('No job ID found in response:', response);
          // Try to get the job ID from the jobs list as a fallback
          try {
            // Add a small delay to ensure the job is created
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            const jobsResponse = await jobsAPI.getAll();
            
            if (jobsResponse && jobsResponse.data && jobsResponse.data.jobs && jobsResponse.data.jobs.length > 0) {
              // Get the most recent job (assuming it's the one we just created)
              const latestJob = jobsResponse.data.jobs[0];
              
              if (latestJob && latestJob.id) {
                router.push(`/jobs/create/${latestJob.id}`);
                return;
              }
            }
          } catch (fallbackError) {
            console.error('Fallback error:', fallbackError);
          }
          
          alert('Job created successfully but could not get job ID. Please check the jobs list.');
          router.push('/jobs');
        }
      } else {
        throw new Error('Failed to create job');
      }
    } catch (error) {
      console.error('Error creating job:', error);
      alert('Failed to create job. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    // This function is now handled by the JobPreview component
    // The job creation is done in handleCreateJob
    // The generate-jd API is called from JobPreview component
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
            onSubmit={handleCreateJob}
            isSubmitting={isSubmitting}
          />
        );
      case 4:
        return (
          <JobPreview
            data={jobData}
            onPrevious={handlePrevious}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
          />
        );
      default:
        return null;
    }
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
                <h1 className="text-2xl font-bold text-foreground">Create New Job</h1>
                <p className="text-sm text-muted-foreground">
                  Step {currentStep} of {steps.length} - {steps[currentStep - 1].label}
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

      <div className="container mx-auto px-6 py-8 h-[calc(100vh-80px)] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-full">
          {/* Stepper Sidebar */}
          <div className="lg:col-span-1 h-full overflow-y-auto">
            <Card className="h-full flex flex-col">
              <CardHeader>
                <CardTitle className="text-lg">Job Creation Steps</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto">
                <div className="space-y-4">
                  {steps.map((step, index) => {
                    const isCompleted = currentStep > step.id;
                    const isCurrent = currentStep === step.id;
                    const Icon = step.icon;

                    return (
                      <div
                        key={step.id}
                        className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                          isCurrent
                            ? 'bg-primary/10 border border-primary/20'
                            : isCompleted
                            ? 'bg-muted/50'
                            : 'hover:bg-muted/30'
                        }`}
                        onClick={() => handleStepClick(step.id)}
                      >
                        <div
                          className={`flex items-center justify-center w-8 h-8 rounded-full ${
                            isCompleted
                              ? 'bg-primary text-primary-foreground'
                              : isCurrent
                              ? 'bg-primary/20 text-primary'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle className="h-4 w-4" />
                          ) : step.icon ? (
                            <step.icon className="h-4 w-4" />
                          ) : null}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div
                            className={`text-sm font-medium ${
                              isCurrent
                                ? 'text-primary'
                                : isCompleted
                                ? 'text-foreground'
                                : 'text-muted-foreground'
                            }`}
                          >
                            {step.label}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {step.description}
                          </div>
                        </div>
                        {index < steps.length - 1 && (
                          <div
                            className={`w-px h-8 ml-4 ${
                              isCompleted ? 'bg-primary/20' : 'bg-border'
                            }`}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 h-full overflow-y-auto">
            <Card className="h-full flex flex-col">
              <CardHeader>
                                  <div className="flex items-center gap-3">
                    <div
                      className="flex items-center justify-center w-10 h-10 rounded-lg"
                      style={{ backgroundColor: colors.primary + '20' }}
                    >
                                             {(() => {
                         const Icon = steps[currentStep - 1].icon;
                         return Icon ? <Icon className="h-5 w-5 text-primary" /> : null;
                       })()}
                    </div>
                    <div>
                      <CardTitle className="text-xl">{steps[currentStep - 1].label}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {steps[currentStep - 1].description}
                      </p>
                    </div>
                  </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto">
                {renderStepContent()}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

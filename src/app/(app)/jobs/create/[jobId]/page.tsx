"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Save, CheckCircle } from "lucide-react";
import { jobCreationSteps } from "@/config/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "@/lib/theme";
import { jobsAPI, Job } from "@/lib/api-services";
import BasicInformation from "@/components/jobs/BasicInformation";
import { JobFormData } from "@/types/job";
import AdditionalRequirements from "@/components/jobs/AdditionalRequirements";
import JobSummary from "@/components/jobs/JobSummary";
import JobPreview from "../../../../../components/jobs/JobPreview";

const steps = jobCreationSteps.map((step, index) => ({
  ...step,
  id: index + 1,
}));

export default function UpdateJobPage() {
  const router = useRouter();
  const params = useParams();
  const { colors } = useTheme();
  const jobId = params.jobId as string;
  
  // Default to step 4 (Preview & Submit) for update job page
  const [currentStep, setCurrentStep] = useState(4);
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
  const [isLoading, setIsLoading] = useState(true);

    // Fetch existing job data
  useEffect(() => {
    const fetchJobData = async () => {
      if (!jobId || jobId === 'undefined') {
        console.error('Invalid job ID:', jobId);
        alert('Invalid job ID. Redirecting to jobs list.');
        router.push('/jobs');
        return;
      }
      
      try {
        setIsLoading(true);
        
        let response;
        try {
          response = await jobsAPI.getById(jobId);
        } catch (apiError) {
          console.error('API call failed:', apiError);
          // Try alternative endpoint
          try {
            response = await jobsAPI.getPreviewById(jobId);
          } catch (altError) {
            console.error('Alternative API call also failed:', altError);
            throw apiError; // Throw the original error
          }
        }
        
        if (response) {
          // Check if job is editable based on status
          const jobStatus = response.currentStatus?.status || 'DRAFT';
          
          if (jobStatus === 'OPEN') {
            alert('This job is currently open and cannot be edited. Please close the job first to make it editable.');
            router.push('/jobs');
            return;
          }
           
           // Transform API response to JobFormData format
           const transformedData: JobFormData = {
             id: response.id,
             jobRole: response.jobRoleId || "",
             project: response.projectId || "",
             stream: (response as any).streamId || "", // Add stream ID if available
             country: response.countryId || "",
             jobType: response.jobTypeId || "",
             isTestRequired: response.isTestRequired || false,
             jobDescription: response.description || "",
             skills: response.jobSkills?.map(skill => ({
               skillId: skill.skillId,
               skillLevel: skill.skillLevelId,
               skillType: skill.type.toLowerCase() as 'primary' | 'secondary'
             })) || [],
             employmentType: response.employmentTypeId || "",
             workingCondition: response.workingConditionId || "",
             workingConditionNote: response.jobDetails?.workingConditionNote || "",
             minQualifications: response.jobDetails?.jobDetailQualifications?.map(q => q.qualificationId) || [],
             minSalary: response.jobDetails?.minSalary,
             maxSalary: response.jobDetails?.maxSalary,
             jobSummary: response.jobSummary || "",
           };
          
          // Check if we have the essential data
          if (!transformedData.jobRole && !transformedData.project && !transformedData.country && !transformedData.jobType) {
            console.warn('Essential job data is missing. This might indicate an API response structure issue.');
            // Set minimal data to prevent errors
            setJobData({
              ...transformedData,
              jobRole: transformedData.jobRole || "Unknown",
              project: transformedData.project || "Unknown", 
              country: transformedData.country || "Unknown",
              jobType: transformedData.jobType || "Unknown"
            });
          } else {
            setJobData(transformedData);
          }
        }
      } catch (error) {
        console.error('Error fetching job data:', error);
        
        // For debugging, create some test data
        const testData: JobFormData = {
          id: jobId, // Use the jobId from URL as the ID
          jobRole: "test-role-id",
          project: "test-project-id", 
          stream: "test-stream-id",
          country: "test-country-id",
          jobType: "test-job-type-id",
          isTestRequired: false,
          jobDescription: "Test job description for debugging purposes.",
          skills: [],
          employmentType: "",
          workingCondition: "",
          workingConditionNote: "",
          minQualifications: [],
          minSalary: undefined,
          maxSalary: undefined,
          jobSummary: "Test job summary for debugging purposes.",
        };
        
        setJobData(testData);
        } finally {
          setIsLoading(false);
        }
    };

    fetchJobData();
  }, [jobId]);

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
    // Allow navigation to any step in update mode
    setCurrentStep(step);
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
             // Prepare the payload for UpdateJob API - send only the fields that need to be updated
       const updateJobPayload = {
         jobRoleId: jobData.jobRole,
         jobTypeId: jobData.jobType,
         projectId: jobData.project,
         countryId: jobData.country,
         isTestRequired: jobData.isTestRequired,
         description: jobData.jobDescription || undefined,
         descriptionUrl: undefined,
         jobSummary: jobData.jobSummary || undefined,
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

      const response = await jobsAPI.update(jobId, updateJobPayload as any);
      
      if (response) {
        alert('Job updated successfully!');
      }
    } catch (error) {
      console.error('Error updating job:', error);
      alert('Failed to update job. Please try again.');
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleUpdateJob = async () => {
    // Validate job summary
    if (!jobData.jobSummary || jobData.jobSummary.length < 10) {
      alert('Job summary must be at least 10 characters long.');
      return;
    }

    setIsSubmitting(true);
    try {
      const updateJobPayload = {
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

      const response = await jobsAPI.update(jobId, updateJobPayload as any);
      
      if (response) {
        updateJobData({ id: response.id });
        // Move to next step (Preview & Submit)
        handleNext();
      } else {
        throw new Error('Failed to update job');
      }
    } catch (error) {
      console.error('Error updating job:', error);
      alert('Failed to update job. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    // This function is handled by the JobPreview component
    // The job update is done in handleUpdateJob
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
            onSubmit={handleUpdateJob}
            isSubmitting={isSubmitting}
          />
        );
      case 4:
        return (
          <JobPreview
            data={jobData}
            jobId={jobId} // Pass jobId as fallback
            onPrevious={handlePrevious}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
          />
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading job data...</p>
        </div>
      </div>
    );
  }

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
                <h1 className="text-2xl font-bold text-foreground">Update Job</h1>
                <p className="text-sm text-muted-foreground">
                  Step {currentStep} of {steps.length} - {steps[currentStep - 1].label}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={handleSaveAsDraft}
              disabled={isSavingDraft || isSubmitting || !jobData.jobRole || !jobData.project || !jobData.jobType || !jobData.country}
              className="flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              {isSavingDraft ? "Saving..." : "Save Changes"}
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
                <CardTitle className="text-lg">Job Update Steps</CardTitle>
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

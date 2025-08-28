"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, CheckCircle, FileText, Settings, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "@/lib/theme";
import { jobsAPI } from "@/lib/api-services";
import BasicInformation from "@/components/jobs/BasicInformation";
import AdditionalRequirements from "@/components/jobs/AdditionalRequirements";
import JobSummary from "@/components/jobs/JobSummary";
import JobPreview from "../../../../../components/jobs/JobPreview";
import { JobFormData } from "@/types/job";



const steps = [
  {
    id: 1,
    title: "Basic Information",
    description: "Job details and requirements",
    icon: FileText,
  },
  {
    id: 2,
    title: "Additional Requirements",
    description: "Skills, employment type, and conditions",
    icon: Settings,
  },
  {
    id: 3,
    title: "Job Summary",
    description: "Review and confirm details",
    icon: UserCheck,
  },
  {
    id: 4,
    title: "Preview & Submit",
    description: "Final review and submission",
    icon: CheckCircle,
  },
];

export default function UpdateJobPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;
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
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load existing job data
  useEffect(() => {
    const loadJobData = async () => {
      if (!jobId) return;
      
      try {
        // Fetch job details from API
        const response = await jobsAPI.getById(jobId);
        if (response) {
          setJobData({
            id: response.id,
            jobRole: response.jobRoleId || "",
            project: response.projectId || "",
            stream: "", // Will be populated if available
            country: response.countryId || "",
            jobType: response.jobTypeId || "",
            isTestRequired: response.isTestRequired || false,
            jobDescription: response.description || "",
            skills: [], // Will be populated from skills array
            employmentType: response.employmentTypeId || "",
            workingCondition: response.workingConditionId || "",
            workingConditionNote: "", // Will be populated from jobDetails
            minQualifications: [], // Will be populated from jobDetails
            status: response.currentStatusId,
            createdAt: response.createdAt,
            updatedAt: response.updatedAt,
          });
        }
      } catch (error) {
        console.error('Error loading job data:', error);
        alert('Failed to load job data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    loadJobData();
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
    // Allow navigation to completed steps or current step
    if (step <= currentStep) {
      setCurrentStep(step);
    }
  };

  const updateJobData = (data: Partial<JobFormData>) => {
    setJobData(prev => ({ ...prev, ...data }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Update job with all data
      const updatePayload = {
        jobRoleId: jobData.jobRole,
        jobTypeId: jobData.jobType,
        projectId: jobData.project,
        countryId: jobData.country,
        isTestRequired: jobData.isTestRequired,
        description: jobData.jobDescription,
        descriptionUrl: undefined,
        jobSummary: "Job summary will be generated",
        employmentTypeId: jobData.employmentType,
        workingConditionId: jobData.workingCondition,
        skills: jobData.skills.map(skill => ({
          skillId: skill.skillId,
          skillLevelId: skill.skillLevel,
          type: skill.skillType.toUpperCase() as 'PRIMARY' | 'SECONDARY'
        }))
      };

      await jobsAPI.update(jobId, updatePayload);

      // Generate JD
      const generateResponse = await fetch(`/api/jobs/${jobId}/generate-jd`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (generateResponse.ok) {
        router.push('/jobs');
      }
    } catch (error) {
      console.error('Error updating job:', error);
      alert('Failed to update job. Please try again.');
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
            onNext={handleNext}
            onPrevious={handlePrevious}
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background fixed inset-0 overflow-hidden">
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading job data...</p>
          </div>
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
                  Step {currentStep} of {steps.length} - {steps[currentStep - 1].title}
                </p>
              </div>
            </div>
            <Badge variant="outline" className="text-sm">
              Job ID: {jobId}
            </Badge>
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
                          ) : (
                            <Icon className="h-4 w-4" />
                          )}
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
                            {step.title}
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
                      return <Icon className="h-5 w-5" style={{ color: colors.primary }} />;
                    })()}
                  </div>
                  <div>
                    <CardTitle className="text-xl">{steps[currentStep - 1].title}</CardTitle>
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

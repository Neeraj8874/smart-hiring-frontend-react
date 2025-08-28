"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle, Circle, FileText, Settings, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "@/lib/theme";
import BasicInformation from "@/components/jobs/BasicInformation";
import AdditionalRequirements from "@/components/jobs/AdditionalRequirements";
import JobSummary from "@/components/jobs/JobSummary";
import JobPreview from "../../../../components/jobs/JobPreview";

interface JobFormData {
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
  minQualifications: string;
  
  // Metadata
  id?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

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
    minQualifications: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      // Step 1: Create job
      if (!jobData.id) {
        const createResponse = await fetch('/api/jobs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(jobData),
        });
        const createdJob = await createResponse.json();
        updateJobData({ id: createdJob.id });
      }

      // Step 2: Update job with additional data
      const updateResponse = await fetch(`/api/jobs/${jobData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(jobData),
      });

      // Step 3: Generate JD
      const generateResponse = await fetch(`/api/jobs/${jobData.id}/generate-jd`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (generateResponse.ok) {
        router.push('/jobs');
      }
    } catch (error) {
      console.error('Error creating job:', error);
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
                  Step {currentStep} of {steps.length} - {steps[currentStep - 1].title}
                </p>
              </div>
            </div>
            <Badge variant="outline" className="text-sm">
              Draft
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

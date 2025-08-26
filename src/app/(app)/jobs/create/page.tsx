"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Check, 
  X,
  Briefcase,
  Building,
  DollarSign,
  Users,
  Settings,
  ArrowLeft,
  Save
} from "lucide-react";
import { cn } from "@/lib/utils";
import { jobsAPI, jobsMetaAPI } from "@/lib/api-services";

// Stepper steps configuration
const STEPS = [
  {
    id: 1,
    title: "Basic Information",
    description: "Job description and summary",
    icon: Briefcase,
  },
  {
    id: 2,
    title: "Job Details",
    description: "Role, type, project, and location",
    icon: Building,
  },
  {
    id: 3,
    title: "Requirements",
    description: "Skills and qualifications",
    icon: Users,
  },
  {
    id: 4,
    title: "Compensation",
    description: "Salary range",
    icon: DollarSign,
  },
  {
    id: 5,
    title: "Additional Details",
    description: "Working conditions and notes",
    icon: Settings,
  },
  {
    id: 6,
    title: "Review & Publish",
    description: "Final review and publication",
    icon: Check,
  },
];

// Job form state interface
interface JobFormData {
  description: string;
  jobSummary: string;
  jobRoleId: string;
  jobTypeId: string;
  projectId: string;
  countryId: string;
  employmentTypeId: string;
  skills: Array<{
    skillId: string;
    type: 'PRIMARY' | 'SECONDARY';
    skillLevelId: string;
  }>;
  minQualificationIds: string[];
  minSalary: number;
  maxSalary: number;
  workingConditionId: string;
  workingConditionNote: string;
  isTestRequired: boolean;
  isActive: boolean;
}

export default function CreateJobPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [jobId, setJobId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState<JobFormData>({
    description: '',
    jobSummary: '',
    jobRoleId: '',
    jobTypeId: '',
    projectId: '',
    countryId: '',
    employmentTypeId: '',
    skills: [],
    minQualificationIds: [],
    minSalary: 0,
    maxSalary: 0,
    workingConditionId: '',
    workingConditionNote: '',
    isTestRequired: false,
    isActive: true,
  });

  // Fetch metadata for dropdowns
  const { data: jobRolesResponse } = useQuery({
    queryKey: ["job-roles"],
    queryFn: () => jobsMetaAPI.getJobRoles(),
  });

  const { data: jobTypesResponse } = useQuery({
    queryKey: ["job-types"],
    queryFn: () => jobsMetaAPI.getJobTypes(),
  });

  const { data: countriesResponse } = useQuery({
    queryKey: ["countries"],
    queryFn: () => jobsMetaAPI.getCountries(),
  });

  const { data: projectsResponse } = useQuery({
    queryKey: ["projects"],
    queryFn: () => jobsMetaAPI.getProjects(),
  });

  const { data: employmentTypesResponse } = useQuery({
    queryKey: ["employment-types"],
    queryFn: () => jobsMetaAPI.getEmploymentTypes(),
  });

  const { data: skillsResponse } = useQuery({
    queryKey: ["skills"],
    queryFn: () => jobsMetaAPI.getSkills(),
  });

  const { data: skillLevelsResponse } = useQuery({
    queryKey: ["skill-levels"],
    queryFn: () => jobsMetaAPI.getSkillLevels(),
  });

  const { data: workingConditionsResponse } = useQuery({
    queryKey: ["working-conditions"],
    queryFn: () => jobsMetaAPI.getWorkingConditions(),
  });

  // Mutations
  const createJobMutation = useMutation({
    mutationFn: (data: any) => jobsAPI.create(data),
    onSuccess: (response: any) => {
      setJobId(response.data?.id || response.id);
      setIsCreating(false);
      setCurrentStep(2);
    },
    onError: (error) => {
      console.error('Error creating job:', error);
      setIsCreating(false);
    },
  });

  const updateJobMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => jobsAPI.update(id, data),
    onSuccess: () => {
      if (currentStep < 6) {
        setCurrentStep(currentStep + 1);
      } else {
        router.push('/jobs');
      }
    },
    onError: (error) => {
      console.error('Error updating job:', error);
    },
  });

  // Handle form data changes
  const updateFormData = (field: keyof JobFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  // Handle next step
  const handleNext = async () => {
    if (currentStep === 1) {
      setIsCreating(true);
      const createPayload = {
        description: formData.description,
        projectId: formData.projectId,
        jobRoleId: formData.jobRoleId,
        jobTypeId: formData.jobTypeId,
        countryId: formData.countryId,
        isTestRequired: formData.isTestRequired,
        jobSummary: formData.jobSummary,
      };
      createJobMutation.mutate(createPayload);
    } else if (jobId) {
      let updatePayload: any = {};
      
      switch (currentStep) {
        case 2:
          updatePayload = { employmentTypeId: formData.employmentTypeId };
          break;
        case 3:
          updatePayload = { skills: formData.skills };
          break;
        case 4:
          updatePayload = { 
            jobDetails: {
              minSalary: formData.minSalary,
              maxSalary: formData.maxSalary,
            }
          };
          break;
        case 5:
          updatePayload = { 
            workingConditionId: formData.workingConditionId,
            jobDetails: { workingConditionNote: formData.workingConditionNote }
          };
          break;
        case 6:
          updatePayload = { isActive: formData.isActive };
          break;
      }
      
      updateJobMutation.mutate({ id: jobId, data: updatePayload });
    }
  };

  // Handle previous step
  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Add skill
  const addSkill = () => {
    setFormData(prev => ({
      ...prev,
      skills: [...prev.skills, { skillId: '', type: 'PRIMARY', skillLevelId: '' }],
    }));
  };

  // Remove skill
  const removeSkill = (index: number) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index),
    }));
  };

  // Update skill
  const updateSkill = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.map((skill, i) => 
        i === index ? { ...skill, [field]: value } : skill
      ),
    }));
  };

  // Helper function to get data from API responses
  const getDataFromResponse = (response: any) => {
    if (Array.isArray(response)) return response;
    if (response?.data?.items) return response.data.items; // For job roles, skills, etc.
    if (response?.data) return Array.isArray(response.data) ? response.data : response.data;
    return [];
  };

  // Render step content
  const renderStepContent = () => {
    const jobRoles = getDataFromResponse(jobRolesResponse);
    const jobTypes = getDataFromResponse(jobTypesResponse);
    const countries = getDataFromResponse(countriesResponse);
    const projects = getDataFromResponse(projectsResponse);
    const employmentTypes = getDataFromResponse(employmentTypesResponse);
    const skills = getDataFromResponse(skillsResponse);
    const skillLevels = getDataFromResponse(skillLevelsResponse);
    const workingConditions = getDataFromResponse(workingConditionsResponse);

    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="description">Job Description *</Label>
              <Textarea
                id="description"
                placeholder="Enter detailed job description..."
                value={formData.description}
                onChange={(e) => updateFormData('description', e.target.value)}
                rows={6}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="jobSummary">Job Summary</Label>
              <Textarea
                id="jobSummary"
                placeholder="Brief summary of the job..."
                value={formData.jobSummary}
                onChange={(e) => updateFormData('jobSummary', e.target.value)}
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="projectId">Project *</Label>
                <Select value={formData.projectId} onValueChange={(value) => updateFormData('projectId', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project: any) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="jobRoleId">Job Role *</Label>
                <Select value={formData.jobRoleId} onValueChange={(value) => updateFormData('jobRoleId', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select job role" />
                  </SelectTrigger>
                  <SelectContent>
                    {jobRoles.map((role: any) => (
                      <SelectItem key={role.id} value={role.id}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="jobTypeId">Job Type *</Label>
                <Select value={formData.jobTypeId} onValueChange={(value) => updateFormData('jobTypeId', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select job type" />
                  </SelectTrigger>
                  <SelectContent>
                    {jobTypes.map((type: any) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="countryId">Country *</Label>
                <Select value={formData.countryId} onValueChange={(value) => updateFormData('countryId', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country: any) => (
                      <SelectItem key={country.id} value={country.id}>
                        {country.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="isTestRequired"
                checked={formData.isTestRequired}
                onCheckedChange={(checked) => updateFormData('isTestRequired', checked)}
              />
              <Label htmlFor="isTestRequired">Test Required</Label>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="employmentTypeId">Employment Type</Label>
              <Select value={formData.employmentTypeId} onValueChange={(value) => updateFormData('employmentTypeId', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select employment type" />
                </SelectTrigger>
                <SelectContent>
                  {employmentTypes.map((employmentType: any) => (
                    <SelectItem key={employmentType.id} value={employmentType.id}>
                      {employmentType.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Required Skills</Label>
                <Button type="button" variant="outline" size="sm" onClick={addSkill}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Skill
                </Button>
              </div>
              
              {formData.skills.map((skill, index) => (
                <Card key={index}>
                  <CardContent className="pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Skill</Label>
                        <Select 
                          value={skill.skillId} 
                          onValueChange={(value) => updateSkill(index, 'skillId', value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select skill" />
                          </SelectTrigger>
                          <SelectContent>
                            {skills.map((skillItem: any) => (
                              <SelectItem key={skillItem.id} value={skillItem.id}>
                                {skillItem.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Skill Level</Label>
                        <Select 
                          value={skill.skillLevelId} 
                          onValueChange={(value) => updateSkill(index, 'skillLevelId', value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select level" />
                          </SelectTrigger>
                          <SelectContent>
                            {skillLevels.map((level: any) => (
                              <SelectItem key={level.id} value={level.id}>
                                {level.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Type</Label>
                        <Select 
                          value={skill.type} 
                          onValueChange={(value) => updateSkill(index, 'type', value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PRIMARY">Primary</SelectItem>
                            <SelectItem value="SECONDARY">Secondary</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeSkill(index)}
                      className="mt-2"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="minSalary">Minimum Salary</Label>
                <Input
                  id="minSalary"
                  type="number"
                  placeholder="0"
                  value={formData.minSalary}
                  onChange={(e) => updateFormData('minSalary', Number(e.target.value))}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="maxSalary">Maximum Salary</Label>
                <Input
                  id="maxSalary"
                  type="number"
                  placeholder="0"
                  value={formData.maxSalary}
                  onChange={(e) => updateFormData('maxSalary', Number(e.target.value))}
                />
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="workingConditionId">Working Condition</Label>
              <Select value={formData.workingConditionId} onValueChange={(value) => updateFormData('workingConditionId', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select working condition" />
                </SelectTrigger>
                <SelectContent>
                  {workingConditions.map((workingCondition: any) => (
                    <SelectItem key={workingCondition.id} value={workingCondition.id}>
                      {workingCondition.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="workingConditionNote">Working Condition Notes</Label>
              <Textarea
                id="workingConditionNote"
                placeholder="Additional notes about working conditions..."
                value={formData.workingConditionNote}
                onChange={(e) => updateFormData('workingConditionNote', e.target.value)}
                rows={4}
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => updateFormData('isActive', checked)}
              />
              <Label htmlFor="isActive">Job is Active</Label>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Job Summary</CardTitle>
                <CardDescription>Review all the information before publishing</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Description</Label>
                    <p className="text-sm text-muted-foreground mt-1">{formData.description}</p>
                  </div>
                  
                  <div>
                    <Label className="text-sm font-medium">Summary</Label>
                    <p className="text-sm text-muted-foreground mt-1">{formData.jobSummary}</p>
                  </div>
                  
                  <div>
                    <Label className="text-sm font-medium">Salary Range</Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      ${formData.minSalary} - ${formData.maxSalary}
                    </p>
                  </div>
                  
                  <div>
                    <Label className="text-sm font-medium">Test Required</Label>
                    <Badge variant={formData.isTestRequired ? "default" : "secondary"}>
                      {formData.isTestRequired ? "Yes" : "No"}
                    </Badge>
                  </div>
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Skills ({formData.skills.length})</Label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {formData.skills.map((skill, index) => (
                      <Badge key={index} variant="outline">
                        {skill.skillId} ({skill.type})
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Create New Job</h1>
            <p className="text-muted-foreground">
              Step {currentStep} of {STEPS.length}: {STEPS[currentStep - 1].title}
            </p>
          </div>
        </div>
        
        {jobId && (
          <Badge variant="outline">
            Job ID: {jobId.slice(0, 8)}...
          </Badge>
        )}
      </div>

      {/* Stepper */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => {
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;
              const Icon = step.icon;
              
              return (
                <div key={step.id} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center border-2",
                        isActive
                          ? "bg-primary border-primary text-primary-foreground"
                          : isCompleted
                          ? "bg-green-500 border-green-500 text-white"
                          : "bg-muted border-muted-foreground text-muted-foreground"
                      )}
                    >
                      {isCompleted ? (
                        <Check className="h-5 w-5" />
                      ) : (
                        <Icon className="h-5 w-5" />
                      )}
                    </div>
                    <div className="mt-2 text-center">
                      <p className={cn(
                        "text-sm font-medium",
                        isActive ? "text-primary" : "text-muted-foreground"
                      )}>
                        {step.title}
                      </p>
                      <p className="text-xs text-muted-foreground hidden md:block">
                        {step.description}
                      </p>
                    </div>
                  </div>
                  
                  {index < STEPS.length - 1 && (
                    <div className={cn(
                      "w-16 h-0.5 mx-4",
                      isCompleted ? "bg-green-500" : "bg-muted"
                    )} />
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Step Content */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {(() => {
              const Icon = STEPS[currentStep - 1].icon;
              return <Icon className="h-5 w-5" />;
            })()}
            {STEPS[currentStep - 1].title}
          </CardTitle>
          <CardDescription>
            {STEPS[currentStep - 1].description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {renderStepContent()}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentStep === 1}
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>
        
        <div className="flex items-center space-x-2">
          {currentStep < 6 && (
            <Button
              variant="outline"
              onClick={() => router.push('/jobs')}
            >
              Save as Draft
            </Button>
          )}
          
          <Button
            onClick={handleNext}
            disabled={isCreating || updateJobMutation.isPending}
          >
            {currentStep === 6 ? (
              <>
                <Save className="h-4 w-4 mr-2" />
                Publish Job
              </>
            ) : (
              <>
                Next
                <ChevronRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  CheckCircle, 
  FileText, 
  Upload, 
  Download,
  Eye,
  Send,
  Loader2
} from "lucide-react";
import { jobsMetaAPI } from "@/lib/api-services";
import { Label } from "@/components/ui/label";

interface JobFormData {
  jobRole: string;
  project: string;
  stream: string;
  country: string;
  jobType: string;
  isTestRequired: boolean;
  jobDescription: string;
  skills: Array<{
    skillId: string;
    skillLevel: string;
    skillType: 'primary' | 'secondary';
  }>;
  employmentType: string;
  workingCondition: string;
  workingConditionNote: string;
  minQualifications: string;
  id?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface JobPreviewProps {
  data: JobFormData;
  onPrevious: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export default function JobPreview({ 
  data, 
  onPrevious, 
  onSubmit, 
  isSubmitting 
}: JobPreviewProps) {
  const [submissionStep, setSubmissionStep] = useState<'idle' | 'creating' | 'updating' | 'generating' | 'completed'>('idle');

  // Fetch metadata for display names
  const { data: jobRoles } = useQuery({
    queryKey: ["job-roles"],
    queryFn: () => jobsMetaAPI.getJobRoles(),
  });

  const { data: projects } = useQuery({
    queryKey: ["projects"],
    queryFn: () => jobsMetaAPI.getProjects(),
  });

  const { data: countries } = useQuery({
    queryKey: ["countries"],
    queryFn: () => jobsMetaAPI.getCountries(),
  });

  const { data: jobTypes } = useQuery({
    queryKey: ["job-types"],
    queryFn: () => jobsMetaAPI.getJobTypes(),
  });

  const { data: skills } = useQuery({
    queryKey: ["skills"],
    queryFn: () => jobsMetaAPI.getSkills(),
  });

  const { data: skillLevels } = useQuery({
    queryKey: ["skill-levels"],
    queryFn: () => jobsMetaAPI.getSkillLevels(),
  });

  const { data: employmentTypes } = useQuery({
    queryKey: ["employment-types"],
    queryFn: () => jobsMetaAPI.getEmploymentTypes(),
  });

  const { data: workingConditions } = useQuery({
    queryKey: ["working-conditions"],
    queryFn: () => jobsMetaAPI.getWorkingConditions(),
  });

  // Helper functions to get display names
  const getDisplayName = (id: string, data: any[], field: string = 'name') => {
    const item = data?.find((item: any) => item.id === id);
    return item?.[field] || 'Not selected';
  };

  const getSkillDisplayName = (skillId: string) => {
    return getDisplayName(skillId, (skills?.data as any)?.items || skills?.data);
  };

  const getSkillLevelDisplayName = (levelId: string) => {
    return getDisplayName(levelId, (skillLevels?.data as any)?.items || skillLevels?.data);
  };

  const getEmploymentTypeDisplayName = (typeId: string) => {
    return getDisplayName(typeId, employmentTypes?.data?.items);
  };

  const getWorkingConditionDisplayName = (conditionId: string) => {
    return getDisplayName(conditionId, (workingConditions?.data as any)?.items || workingConditions?.data);
  };

  const getJobRoleDisplayName = (roleId: string) => {
    return getDisplayName(roleId, jobRoles?.data?.items);
  };

  const getProjectDisplayName = (projectId: string) => {
    return getDisplayName(projectId, projects?.data?.items);
  };

  const getCountryDisplayName = (countryId: string) => {
    return getDisplayName(countryId, countries?.data?.items);
  };

  const getJobTypeDisplayName = (typeId: string) => {
    return getDisplayName(typeId, (jobTypes?.data as any)?.items || jobTypes?.data);
  };

  const handleSubmit = async () => {
    setSubmissionStep('creating');
    onSubmit();
  };

  const getStepIcon = (step: string) => {
    switch (step) {
      case 'creating':
        return <FileText className="h-4 w-4" />;
      case 'updating':
        return <Upload className="h-4 w-4" />;
      case 'generating':
        return <Download className="h-4 w-4" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <Eye className="h-4 w-4" />;
    }
  };

  const getStepStatus = (step: string) => {
    if (submissionStep === 'idle') return 'pending';
    if (submissionStep === step) return 'active';
    if (['creating', 'updating', 'generating', 'completed'].indexOf(submissionStep) > ['creating', 'updating', 'generating', 'completed'].indexOf(step)) {
      return 'completed';
    }
    return 'pending';
  };

  return (
    <div className="space-y-6">
      {/* Preview Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Eye className="h-6 w-6 text-blue-600" />
            <div>
              <CardTitle className="text-xl">Job Preview & Submission</CardTitle>
              <p className="text-sm text-muted-foreground">
                Final review and submission of your job posting
              </p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Job Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Job Preview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Job Header */}
          <div className="border-b pb-4">
            <h2 className="text-2xl font-bold text-foreground mb-2">
              {getJobRoleDisplayName(data.jobRole)}
            </h2>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>{getProjectDisplayName(data.project)}</span>
              <span>•</span>
              <span>{getCountryDisplayName(data.country)}</span>
              <span>•</span>
              <span>{getJobTypeDisplayName(data.jobType)}</span>
              {data.stream && (
                <>
                  <span>•</span>
                  <span>{data.stream}</span>
                </>
              )}
            </div>
          </div>

          {/* Job Description */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Job Description</h3>
            <div className="prose prose-sm max-w-none">
              <p className="whitespace-pre-wrap text-sm leading-relaxed">
                {data.jobDescription}
              </p>
            </div>
          </div>

          {/* Skills */}
          {data.skills.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Required Skills</h3>
              <div className="flex flex-wrap gap-2">
                {data.skills.map((skill, index) => (
                  <Badge key={index} variant={skill.skillType === 'primary' ? 'default' : 'secondary'}>
                    {getSkillDisplayName(skill.skillId)} ({getSkillLevelDisplayName(skill.skillLevel)})
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Employment Details */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Employment Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Employment Type</Label>
                <p className="text-sm font-medium mt-1">
                  {getEmploymentTypeDisplayName(data.employmentType)}
                </p>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Working Condition</Label>
                <p className="text-sm font-medium mt-1">
                  {getWorkingConditionDisplayName(data.workingCondition)}
                </p>
              </div>
            </div>
            {data.workingConditionNote && (
              <div className="mt-4">
                <Label className="text-sm font-medium text-muted-foreground">Working Condition Notes</Label>
                <p className="text-sm mt-1 whitespace-pre-wrap">
                  {data.workingConditionNote}
                </p>
              </div>
            )}
          </div>

          {/* Qualifications */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Minimum Qualifications</h3>
            <div className="prose prose-sm max-w-none">
              <p className="whitespace-pre-wrap text-sm leading-relaxed">
                {data.minQualifications}
              </p>
            </div>
          </div>

          {/* Additional Info */}
          <div className="flex items-center gap-4 pt-4 border-t">
            <Badge variant={data.isTestRequired ? "default" : "secondary"}>
              Test Required: {data.isTestRequired ? "Yes" : "No"}
            </Badge>
            <Badge variant="outline">
              Status: Draft
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Submission Process */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Submission Process</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                getStepStatus('creating') === 'completed' 
                  ? 'bg-green-100 text-green-600' 
                  : getStepStatus('creating') === 'active'
                  ? 'bg-blue-100 text-blue-600'
                  : 'bg-muted text-muted-foreground'
              }`}>
                {getStepStatus('creating') === 'active' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  getStepIcon('creating')
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Create Job</p>
                <p className="text-xs text-muted-foreground">Initial job creation</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                getStepStatus('updating') === 'completed' 
                  ? 'bg-green-100 text-green-600' 
                  : getStepStatus('updating') === 'active'
                  ? 'bg-blue-100 text-blue-600'
                  : 'bg-muted text-muted-foreground'
              }`}>
                {getStepStatus('updating') === 'active' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  getStepIcon('updating')
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Update Job Details</p>
                <p className="text-xs text-muted-foreground">Add skills and requirements</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                getStepStatus('generating') === 'completed' 
                  ? 'bg-green-100 text-green-600' 
                  : getStepStatus('generating') === 'active'
                  ? 'bg-blue-100 text-blue-600'
                  : 'bg-muted text-muted-foreground'
              }`}>
                {getStepStatus('generating') === 'active' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  getStepIcon('generating')
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Generate Job Description</p>
                <p className="text-xs text-muted-foreground">Create final JD document</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-6">
        <Button
          variant="outline"
          onClick={onPrevious}
          disabled={isSubmitting}
        >
          Previous Step
        </Button>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            disabled={isSubmitting}
          >
            <Eye className="h-4 w-4 mr-2" />
            Preview JD
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-8"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Submit Job
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

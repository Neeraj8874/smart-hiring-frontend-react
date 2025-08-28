"use client";

import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, AlertCircle, Edit } from "lucide-react";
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

interface JobSummaryProps {
  data: JobFormData;
  onUpdate: (data: Partial<JobFormData>) => void;
  onNext: () => void;
  onPrevious: () => void;
}

export default function JobSummary({ data, onUpdate, onNext, onPrevious }: JobSummaryProps) {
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

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <CheckCircle className="h-6 w-6 text-green-600" />
            <div>
              <CardTitle className="text-xl">Job Summary</CardTitle>
              <p className="text-sm text-muted-foreground">
                Review all the information before proceeding to the final step
              </p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Basic Information Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Job Role</Label>
              <p className="text-sm font-medium mt-1">
                {getJobRoleDisplayName(data.jobRole)}
              </p>
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Project</Label>
              <p className="text-sm font-medium mt-1">
                {getProjectDisplayName(data.project)}
              </p>
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Stream</Label>
              <p className="text-sm font-medium mt-1">
                {data.stream || 'Not specified'}
              </p>
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Country</Label>
              <p className="text-sm font-medium mt-1">
                {getCountryDisplayName(data.country)}
              </p>
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Job Type</Label>
              <p className="text-sm font-medium mt-1">
                {getJobTypeDisplayName(data.jobType)}
              </p>
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Test Required</Label>
              <Badge variant={data.isTestRequired ? "default" : "secondary"} className="mt-1">
                {data.isTestRequired ? "Yes" : "No"}
              </Badge>
            </div>
          </div>
          
          <Separator />
          
          <div>
            <Label className="text-sm font-medium text-muted-foreground">Job Description</Label>
            <p className="text-sm mt-1 whitespace-pre-wrap">
              {data.jobDescription || 'No description provided'}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Skills Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Required Skills</CardTitle>
        </CardHeader>
        <CardContent>
          {data.skills.length === 0 ? (
            <p className="text-sm text-muted-foreground">No skills specified</p>
          ) : (
            <div className="space-y-3">
              {data.skills.map((skill, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge variant={skill.skillType === 'primary' ? 'default' : 'secondary'}>
                      {skill.skillType}
                    </Badge>
                    <div>
                      <p className="text-sm font-medium">
                        {getSkillDisplayName(skill.skillId)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Level: {getSkillLevelDisplayName(skill.skillLevel)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Employment Details Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Employment Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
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
            <>
              <Separator />
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Working Condition Notes</Label>
                <p className="text-sm mt-1 whitespace-pre-wrap">
                  {data.workingConditionNote}
                </p>
              </div>
            </>
          )}
          
          <Separator />
          
          <div>
            <Label className="text-sm font-medium text-muted-foreground">Minimum Qualifications</Label>
            <p className="text-sm mt-1 whitespace-pre-wrap">
              {data.minQualifications || 'No qualifications specified'}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Validation Status */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Validation Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="text-sm">Basic information completed</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="text-sm">Employment details completed</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="text-sm">Skills and qualifications added</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="text-sm">Ready for preview and submission</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-6">
        <Button
          variant="outline"
          onClick={onPrevious}
        >
          Previous Step
        </Button>
        <Button
          onClick={onNext}
          className="px-8"
        >
          Preview & Submit
        </Button>
      </div>
    </div>
  );
}

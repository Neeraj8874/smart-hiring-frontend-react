"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { JobFormData } from "@/types/job";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, AlertCircle, Edit, Loader2 } from "lucide-react";
import { jobsMetaAPI } from "@/lib/api-services";
import { Label } from "@/components/ui/label";
import MDEditor from '@uiw/react-md-editor';



interface JobSummaryProps {
  data: JobFormData;
  onUpdate: (data: Partial<JobFormData>) => void;
  onNext: () => void;
  onPrevious: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export default function JobSummary({ data, onUpdate, onNext, onPrevious, onSubmit, isSubmitting }: JobSummaryProps) {
  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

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

  const { data: qualifications } = useQuery({
    queryKey: ["qualifications"],
    queryFn: () => jobsMetaAPI.getQualifications(),
  });

  const { data: streams } = useQuery({
    queryKey: ["streams", data.project],
    queryFn: () => data.project ? jobsMetaAPI.getStreamsByProject(data.project) : jobsMetaAPI.getStreams(),
    enabled: !!data.project,
  });

  // Helper functions to get display names
  const getDisplayName = (id: string, data: any, field: string = 'name') => {
    const dataArray = Array.isArray(data) ? data : [];
    const item = dataArray.find((item: any) => item.id === id);
    return item?.[field] || 'Not selected';
  };

  const getSkillDisplayName = (skillId: string) => {
    const skillsData = (skills as any)?.data?.items || (skills as any)?.data || skills || [];
    return getDisplayName(skillId, skillsData);
  };

  const getSkillLevelDisplayName = (levelId: string) => {
    const levelsData = (skillLevels as any)?.data?.items || (skillLevels as any)?.data || skillLevels || [];
    return getDisplayName(levelId, levelsData);
  };

  const getEmploymentTypeDisplayName = (typeId: string) => {
    const typesData = (employmentTypes as any)?.data?.items || (employmentTypes as any)?.data || employmentTypes || [];
    return getDisplayName(typeId, typesData);
  };

  const getWorkingConditionDisplayName = (conditionId: string) => {
    const conditionsData = (workingConditions as any)?.data?.items || (workingConditions as any)?.data || workingConditions || [];
    return getDisplayName(conditionId, conditionsData);
  };

  const getJobRoleDisplayName = (roleId: string) => {
    const rolesData = (jobRoles as any)?.data?.items || (jobRoles as any)?.data || jobRoles || [];
    return getDisplayName(roleId, rolesData);
  };

  const getProjectDisplayName = (projectId: string) => {
    const projectsData = (projects as any)?.data?.items || (projects as any)?.data || projects || [];
    return getDisplayName(projectId, projectsData);
  };

  const getCountryDisplayName = (countryId: string) => {
    const countriesData = (countries as any)?.data?.items || (countries as any)?.data || countries || [];
    return getDisplayName(countryId, countriesData);
  };

  const getJobTypeDisplayName = (typeId: string) => {
    const typesData = (jobTypes as any)?.data?.items || (jobTypes as any)?.data || jobTypes || [];
    return getDisplayName(typeId, typesData);
  };

  const getStreamDisplayName = (streamId: string) => {
    const streamsData = (streams as any)?.data?.items || (streams as any)?.data || streams || [];
    const result = getDisplayName(streamId, streamsData);
    return result;
  };

  // Get currency symbol from country data
  const getCurrencySymbol = (countryId: string) => {
    if (!countries?.data?.items) return '$';
    
    const country = countries.data.items.find((c: any) => c.id === countryId);
    if (!country) return '$';
    
    return country.currencySymbol || '$';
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
                {data.stream ? getStreamDisplayName(data.stream) : 'Not specified'}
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
            {data.minQualifications && data.minQualifications.length > 0 ? (
              <div className="mt-1 space-y-1">
                {data.minQualifications.map((qualificationId, index) => {
                  const qualification = (qualifications as any)?.data?.items?.find((q: any) => q.id === qualificationId) || 
                                     (qualifications as any)?.data?.find((q: any) => q.id === qualificationId) ||
                                     qualifications?.find((q: any) => q.id === qualificationId);
                  return qualification ? (
                    <div key={index} className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      <span className="text-sm">{qualification.name}</span>
                    </div>
                  ) : null;
                })}
              </div>
            ) : (
              <p className="text-sm mt-1 text-muted-foreground">No qualifications specified</p>
            )}
          </div>

          {/* Salary Range */}
          {(data.minSalary || data.maxSalary) && (
            <>
              <Separator />
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Salary Range</Label>
                <p className="text-sm font-medium mt-1">
                  {data.minSalary && data.maxSalary 
                    ? `${getCurrencySymbol(data.country)}${data.minSalary.toLocaleString()} - ${getCurrencySymbol(data.country)}${data.maxSalary.toLocaleString()}`
                    : data.minSalary 
                    ? `From ${getCurrencySymbol(data.country)}${data.minSalary.toLocaleString()}`
                    : `Up to ${getCurrencySymbol(data.country)}${data.maxSalary?.toLocaleString()}`
                  }
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Job Summary Editor */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Job Summary <span className="text-red-500">*</span></CardTitle>
          <p className="text-sm text-muted-foreground">
            Write a comprehensive summary of the job position. You can use markdown formatting.
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div data-color-mode="light">
              <MDEditor
                value={data.jobSummary || ''}
                onChange={(value) => onUpdate({ jobSummary: value || '' })}
                height={300}
                preview="edit"
              />
            </div>
            {(data.jobSummary || '').length < 10 && (
              <p className="text-xs text-red-500">
                Job summary must be at least 10 characters long.
              </p>
            )}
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
          disabled={isSubmitting}
        >
          Previous Step
        </Button>
        <Button
          onClick={onSubmit}
          disabled={isSubmitting || (data.jobSummary || '').length < 10}
          className="px-8"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Creating Job...
            </>
          ) : (
            <>
              <CheckCircle className="h-4 w-4 mr-2" />
              Create Job
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

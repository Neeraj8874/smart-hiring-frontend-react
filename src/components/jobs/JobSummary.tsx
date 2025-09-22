"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { JobFormData } from "@/types/job";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, AlertCircle, Edit, Loader2, Sparkles, ExternalLink } from "lucide-react";
import { jobsMetaAPI, jobsAPI } from "@/lib/api-services";
import { Label } from "@/components/ui/label";
import { useTheme } from "@/lib/theme";



interface JobSummaryProps {
  data: JobFormData;
  onUpdate: (data: Partial<JobFormData>) => void;
  onNext: () => void;
  onPrevious: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  isJobCreated?: boolean; // Track if job has been created
  onEditJob?: () => void; // Callback for edit button
  onPublishJob?: () => void; // Callback for publish button
  isEditMode?: boolean; // Track if we're in edit mode
  jobStatus?: string; // Job status for conditional button logic
  onOpenJD?: () => void; // Callback for open JD button
  isCreateMode?: boolean; // Track if we're in create mode
}

export default function JobSummary({ data, onUpdate, onNext, onPrevious, onSubmit, isSubmitting, isJobCreated = false, onEditJob, onPublishJob, isEditMode = false, jobStatus, onOpenJD, isCreateMode = false }: JobSummaryProps) {
  const { colors } = useTheme();

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Fetch metadata for display names
  const { data: jobRoles } = useQuery({
    queryKey: ["job-roles"],
    queryFn: () => jobsMetaAPI.getJobRoles(),
  });

  const { data: customers } = useQuery({
    queryKey: ["customers"],
    queryFn: () => jobsMetaAPI.getCustomers(),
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



  const { data: qualifications } = useQuery({
    queryKey: ["qualifications"],
    queryFn: () => jobsMetaAPI.getQualifications(),
  });

  const { data: projects } = useQuery({
    queryKey: ["projects", data.customer],
    queryFn: () => jobsMetaAPI.getProjectsByCustomer(data.customer),
    enabled: !!data.customer && data.customer.trim() !== "",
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

  const getSkillLevelExperienceRange = (levelId: string) => {
    const levelsData = (skillLevels as any)?.data?.items || (skillLevels as any)?.data || skillLevels || [];
    const level = levelsData.find((l: any) => l.id === levelId) as any;
    if (level && level.minExp !== undefined && level.maxExp !== undefined) {
      if (level.maxExp === null) {
        return `${level.minExp}+ years`;
      }
      return `${level.minExp} to ${level.maxExp} years`;
    }
    return '';
  };

  const getEmploymentTypeDisplayName = (typeId: string) => {
    const typesData = (employmentTypes as any)?.data?.items || (employmentTypes as any)?.data || employmentTypes || [];
    return getDisplayName(typeId, typesData);
  };

  const getDomainDisplayName = (id: string) => {
    const domainsData = (domains as any)?.data?.items || (domains as any)?.data || domains || [];
    return getDisplayName(id, domainsData);
  };

  const getSeniorityLevelDisplayName = (id: string) => {
    const levelsData = (seniorityLevels as any)?.data?.items || (seniorityLevels as any)?.data || seniorityLevels || [];
    return getDisplayName(id, levelsData);
  };

  const getDepartmentDisplayName = (id: string) => {
    const deptsData = (departments as any)?.data?.items || (departments as any)?.data || departments || [];
    return getDisplayName(id, deptsData);
  };

  const getBenefitDisplayName = (id: string) => {
    const benefitsData = (benefitsPerks as any)?.data?.items || (benefitsPerks as any)?.data || benefitsPerks || [];
    return getDisplayName(id, benefitsData);
  };

  const getJobRoleDisplayName = (roleId: string) => {
    const rolesData = (jobRoles as any)?.data?.items || (jobRoles as any)?.data || jobRoles || [];
    return getDisplayName(roleId, rolesData);
  };

  const getCustomerDisplayName = (customerId: string) => {
    const customersData = (customers as any)?.data?.items || (customers as any)?.data || customers || [];
    return getDisplayName(customerId, customersData);
  };

  const getCountryDisplayName = (countryId: string) => {
    const countriesData = (countries as any)?.data?.items || (countries as any)?.data || countries || [];
    return getDisplayName(countryId, countriesData);
  };

  const getJobTypeDisplayName = (typeId: string) => {
    const typesData = (jobTypes as any)?.data?.items || (jobTypes as any)?.data || jobTypes || [];
    return getDisplayName(typeId, typesData);
  };

  const getProjectDisplayName = (projectId: string) => {
    const projectsData = (projects as any)?.data?.items || [];
    if (!Array.isArray(projectsData)) {
      return 'Unknown';
    }
    const result = getDisplayName(projectId, projectsData);
    return result;
  };

  const getProjectsDisplayNames = (projectIds: string[]) => {
    if (!projectIds || projectIds.length === 0) return 'Not specified';
    const projectsData = (projects as any)?.data?.items || [];
    if (!Array.isArray(projectsData)) {
      return 'Not specified';
    }
    const projectNames = projectIds.map(id => getDisplayName(id, projectsData)).filter(name => name !== 'Unknown');
    return projectNames.length > 0 ? projectNames.join(', ') : 'Not specified';
  };

  // Helper function to get project names from jobProjects array (new API structure)
  const getJobProjectsDisplayNames = (jobProjects: any[]) => {
    if (!jobProjects || jobProjects.length === 0) return 'Not specified';
    const projectNames = jobProjects.map(jp => jp.project?.name).filter(name => name);
    return projectNames.length > 0 ? projectNames.join(', ') : 'Not specified';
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
            {data.id ? (
              <CheckCircle className="h-6 w-6 text-green-600" />
            ) : (
              <AlertCircle className="h-6 w-6 text-blue-600" />
            )}
            <div>
              <CardTitle className="text-xl">
                {isEditMode ? 'Review & Update Job' : data.id ? 'Job Created Successfully' : 'Review & Generate'}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {isEditMode
                  ? 'Review all the information before updating the job description'
                  : data.id
                    ? 'Job has been created and JD generated. Form is now read-only.'
                    : 'Review all the information before proceeding to the final step'
                }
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
              <Label className="text-sm font-medium text-muted-foreground">Customer</Label>
              <p className="text-sm font-medium mt-1">
                {getCustomerDisplayName(data.customer)}
              </p>
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Projects</Label>
              <p className="text-sm font-medium mt-1">
                {/* Handle both old (projectIds) and new (jobProjects) structures */}
                {(data as any).jobProjects 
                  ? getJobProjectsDisplayNames((data as any).jobProjects)
                  : getProjectsDisplayNames(data.projectIds || [])
                }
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
              <Badge
                variant="secondary"
                className="mt-1"
                style={{
                  backgroundColor: colors.teal,
                  color: colors.input,
                  borderColor: colors.teal
                }}
              >
                {data.isTestRequired ? "Yes" : "No"}
              </Badge>
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Company Industry/Domain</Label>
              <p className="text-sm font-medium mt-1">
                {data.companyIndustry ? getDomainDisplayName(data.companyIndustry) : 'Not specified'}
              </p>
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Seniority Level</Label>
              <p className="text-sm font-medium mt-1">
                {data.seniorityLevel ? getSeniorityLevelDisplayName(data.seniorityLevel) : 'Not specified'}
              </p>
            </div>
          </div>

          {/* Key Responsibilities */}
          {data.keyResponsibilities && data.keyResponsibilities.length > 0 && (
            <>
              <Separator />
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Key Responsibilities</Label>
                <div className="mt-2 space-y-1">
                  {data.keyResponsibilities.map((resp, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      <span className="text-sm">{resp}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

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
          <CardTitle className="text-lg">Skills</CardTitle>
        </CardHeader>
        <CardContent>
          {data.skills.length === 0 ? (
            <p className="text-sm text-muted-foreground">No skills specified</p>
          ) : (
            <div className="space-y-4">
              {/* Primary Skills */}
              {data.skills.filter(skill => skill.skillType.toLowerCase() === 'primary').length > 0 && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Primary Skills</Label>
                  <div className="mt-2 space-y-2">
                    {data.skills
                      .filter(skill => skill.skillType.toLowerCase() === 'primary')
                      .map((skill, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-primary rounded-full"></div>
                          <span className="text-sm">
                            {getSkillLevelExperienceRange(skill.skillLevel)} experience in {getSkillDisplayName(skill.skillId)}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Secondary Skills */}
              {data.skills.filter(skill => skill.skillType.toLowerCase() === 'secondary').length > 0 && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Secondary Skills</Label>
                  <div className="mt-2 space-y-2">
                    {data.skills
                      .filter(skill => skill.skillType.toLowerCase() === 'secondary')
                      .map((skill, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-primary rounded-full"></div>
                          <span className="text-sm">
                            {getSkillLevelExperienceRange(skill.skillLevel)} experience in {getSkillDisplayName(skill.skillId)}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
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
              <Label className="text-sm font-medium text-muted-foreground">Department</Label>
              <p className="text-sm font-medium mt-1">
                {data.department ? getDepartmentDisplayName(data.department) : 'Not specified'}
              </p>
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Total Positions</Label>
              <p className="text-sm font-medium mt-1">
                {data.totalPositions || 1}
              </p>
            </div>
          </div>

          {/* Benefits and Perks */}
          {data.benefitsPerks && data.benefitsPerks.length > 0 && (
            <>
              <Separator />
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Benefits and Perks</Label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {data.benefitsPerks.map((benefitId, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="px-2 py-1"
                      style={{
                        backgroundColor: `${colors.teal}`,
                        color: colors.input,
                        borderColor: `${colors.teal}`
                      }}
                    >
                      {getBenefitDisplayName(benefitId)}
                    </Badge>
                  ))}
                </div>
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

      {/* Job Summary Display */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Job Summary</CardTitle>
          <p className="text-sm text-muted-foreground">
            Review the job summary for this position
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.jobSummary && data.jobSummary.trim() ? (
              <div className="p-4 bg-muted/30 rounded-lg border">
                <div className="prose prose-sm max-w-none">
                  <div dangerouslySetInnerHTML={{
                    __html: data.jobSummary.replace(/\n/g, '<br/>')
                  }} />
                </div>
              </div>
            ) : (
              <div className="p-4 bg-muted/30 rounded-lg border text-center">
                <p className="text-muted-foreground">No job summary provided</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Validation Status */}
      {/* <Card>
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
      </Card> */}

      {/* Navigation */}
      <div className="flex items-center justify-between pt-6">
        <Button
          variant="outline"
          onClick={onPrevious}
          disabled={isSubmitting || (isCreateMode && (isJobCreated || !!data.id))}
        >
          Previous Step
        </Button>
        {isEditMode ? (
          // Show Update JD only for Draft/Reopen status, otherwise show View JD
          jobStatus && ['DRAFT', 'REOPEN'].includes(jobStatus) ? (
            <Button
              onClick={onSubmit}
              disabled={isSubmitting || (data.jobSummary || '').length < 10}
              className="px-8"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Updating Job & Generating JD...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Update JD
                </>
              )}
            </Button>
          ) : (
            <Button
              onClick={onOpenJD}
              className="px-8"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Open JD
            </Button>
          )
        ) : isJobCreated ? (
          <Button
            onClick={onEditJob}
            className="px-8"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit Job
          </Button>
        ) : (
          <Button
            onClick={onSubmit}
            disabled={isSubmitting || (data.jobSummary || '').length < 10}
            className="px-8"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Creating Job & Generating JD...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Generate With AI
              </>
            )}
          </Button>
        )}
      </div>

    </div>
  );
}

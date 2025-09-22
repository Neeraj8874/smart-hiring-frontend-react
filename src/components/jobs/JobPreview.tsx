"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { JobFormData } from "@/types/job";
import { Separator } from "@/components/ui/separator";
import { 
  CheckCircle, 
  FileText, 
  Upload, 
  Download,
  Eye,
  Send,
  Loader2,
  Sparkles
} from "lucide-react";
import { jobsMetaAPI, jobsAPI } from "@/lib/api-services";
import { Label } from "@/components/ui/label";



interface JobPreviewProps {
  data: JobFormData;
  jobId?: string; // Optional jobId as fallback
  onPrevious: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  isJobCreated?: boolean; // Track if job has been created
  onEditJob?: () => void; // Callback for edit button
  onPublishJob?: () => void; // Callback for publish button
}

export default function JobPreview({ 
  data, 
  jobId: jobIdProp,
  onPrevious, 
  onSubmit, 
  isSubmitting,
  isJobCreated = false,
  onEditJob,
  onPublishJob
}: JobPreviewProps) {
  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);



  const [submissionStep, setSubmissionStep] = useState<'idle' | 'creating' | 'updating' | 'generating' | 'completed'>('idle');
  const [isPublishing, setIsPublishing] = useState(false);

  // Fetch metadata for display names
  const { data: jobRoles, isLoading: jobRolesLoading } = useQuery({
    queryKey: ["job-roles"],
    queryFn: () => jobsMetaAPI.getJobRoles(),
  });

  const { data: customers, isLoading: customersLoading } = useQuery({
    queryKey: ["customers"],
    queryFn: () => jobsMetaAPI.getCustomers(),
  });

  const { data: countries, isLoading: countriesLoading } = useQuery({
    queryKey: ["countries"],
    queryFn: () => jobsMetaAPI.getCountries(),
  });

  const { data: jobTypes, isLoading: jobTypesLoading } = useQuery({
    queryKey: ["job-types"],
    queryFn: () => jobsMetaAPI.getJobTypes(),
  });

  const { data: skills, isLoading: skillsLoading } = useQuery({
    queryKey: ["skills"],
    queryFn: () => jobsMetaAPI.getSkills(),
  });

  const { data: skillLevels, isLoading: skillLevelsLoading } = useQuery({
    queryKey: ["skill-levels"],
    queryFn: () => jobsMetaAPI.getSkillLevels(),
  });

  const { data: employmentTypes, isLoading: employmentTypesLoading } = useQuery({
    queryKey: ["employment-types"],
    queryFn: () => jobsMetaAPI.getEmploymentTypes(),
  });

  const { data: workingConditions, isLoading: workingConditionsLoading } = useQuery({
    queryKey: ["working-conditions"],
    queryFn: () => jobsMetaAPI.getWorkingConditions(),
  });



  // Helper functions to get display names
  const getDisplayName = (id: string, data: any[], field: string = 'name') => {
    const item = data?.find((item: any) => item.id === id);
    return item?.[field] || 'Not selected';
  };

  const getSkillDisplayName = (skillId: string) => {
    return getDisplayName(skillId, (skills as any)?.data?.items || (skills as any)?.data || skills || []);
  };

  const getSkillLevelDisplayName = (levelId: string) => {
    return getDisplayName(levelId, (skillLevels as any)?.data?.items || (skillLevels as any)?.data || skillLevels || []);
  };

  const getEmploymentTypeDisplayName = (typeId: string) => {
    return getDisplayName(typeId, (employmentTypes as any)?.data?.items || (employmentTypes as any)?.data || employmentTypes || []);
  };

  const getWorkingConditionDisplayName = (conditionId: string) => {
    return getDisplayName(conditionId, (workingConditions as any)?.data?.items || (workingConditions as any)?.data || workingConditions || []);
  };

  // Get currency symbol from country data
  const getCurrencySymbol = (countryId: string) => {
    if (!countries?.data?.items) return '$';
    
    const country = countries.data.items.find((c: any) => c.id === countryId);
    if (!country) return '$';
    
    return country.currencySymbol || '$';
  };

  const getJobRoleDisplayName = (roleId: string) => {
    const displayName = getDisplayName(roleId, (jobRoles as any)?.data?.items || (jobRoles as any)?.data || jobRoles || []);
    return displayName === 'Not selected' ? `Job Role (${roleId})` : displayName;
  };

  const getCustomerDisplayName = (customerId: string) => {
    const displayName = getDisplayName(customerId, (customers as any)?.data?.items || (customers as any)?.data || customers || []);
    return displayName === 'Not selected' ? `Customer (${customerId})` : displayName;
  };

  const getCountryDisplayName = (countryId: string) => {
    const displayName = getDisplayName(countryId, (countries as any)?.data?.items || (countries as any)?.data || countries || []);
    return displayName === 'Not selected' ? `Country (${countryId})` : displayName;
  };

  const getJobTypeDisplayName = (typeId: string) => {
    const displayName = getDisplayName(typeId, (jobTypes?.data as any)?.items || jobTypes?.data);
    return displayName === 'Not selected' ? `Job Type (${typeId})` : displayName;
  };

  const getProjectDisplayName = (projectId: string) => {
    // For now, return the project ID as display name since we don't have projects API call here
    return projectId || 'Not selected';
  };

  const getProjectsDisplayNames = (projectIds: string[]) => {
    if (!projectIds || projectIds.length === 0) return 'Not specified';
    // For now, return the project IDs as display names since we don't have projects API call here
    return projectIds.length > 0 ? projectIds.join(', ') : 'Not specified';
  };

  // Helper function to get project names from jobProjects array (new API structure)
  const getJobProjectsDisplayNames = (jobProjects: any[]) => {
    if (!jobProjects || jobProjects.length === 0) return 'Not specified';
    const projectNames = jobProjects.map(jp => jp.project?.name).filter(name => name);
    return projectNames.length > 0 ? projectNames.join(', ') : 'Not specified';
  };

  const handleGenerateJD = async () => {
    setSubmissionStep('generating');
    try {
      // Get job ID from data or from URL params
      let jobId = data.id;
      
      // If data.id is not available, try to get it from props or URL params
      if (!jobId) {
        // First try the jobId prop
        if (jobIdProp) {
          jobId = jobIdProp;
        } else {
          // Fallback to URL params
          const urlParams = new URLSearchParams(window.location.search);
          const pathSegments = window.location.pathname.split('/');
          const jobIdFromUrl = pathSegments[pathSegments.length - 1];
          
          // Check if the last segment looks like a UUID
          const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
          if (uuidRegex.test(jobIdFromUrl)) {
            jobId = jobIdFromUrl;
          }
        }
      }
      
              if (!jobId) {
          // Handle missing job ID
          setSubmissionStep('idle');
          return;
        }

      // Call the generate-jd API using the API service
      const response = await jobsAPI.generateJD(jobId);

      if (response) {
        setSubmissionStep('completed');
        // Redirect to jobs page after successful generation
        window.location.href = '/jobs';
      } else {
        throw new Error('Failed to generate job description');
      }
    } catch (error) {
      setSubmissionStep('idle');
      // Handle error silently or show user-friendly message
    }
  };

  const handlePublishJob = async () => {
    const jobId = data.id || jobIdProp;
    if (!jobId) {
      alert('Job ID not found. Please try again.');
      return;
    }

    setIsPublishing(true);
    try {
      await jobsAPI.updateStatus(jobId, 'OPEN', 'Job published from create flow');
      if (onPublishJob) {
        onPublishJob();
      }
      alert('Job published successfully!');
    } catch (error) {
      console.error('Error publishing job:', error);
      alert('Failed to publish job. Please try again.');
    } finally {
      setIsPublishing(false);
    }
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

  // Check if any metadata is still loading
  const isMetadataLoading = jobRolesLoading || customersLoading || countriesLoading || jobTypesLoading || 
                           skillsLoading || skillLevelsLoading || employmentTypesLoading || workingConditionsLoading;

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

      {/* Loading State */}
      {isMetadataLoading && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mr-3"></div>
              <span className="text-muted-foreground">Loading job details...</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Job Preview */}
      {!isMetadataLoading && (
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
              <span>{getCustomerDisplayName(data.customer)}</span>
              <span>•</span>
              <span>{getCountryDisplayName(data.country)}</span>
              <span>•</span>
              <span>{getJobTypeDisplayName(data.jobType)}</span>
              {/* Handle both old (projectIds) and new (jobProjects) structures */}
              {((data as any).jobProjects && (data as any).jobProjects.length > 0) || (data.projectIds && data.projectIds.length > 0) ? (
                <>
                  <span>•</span>
                  <span>
                    {(data as any).jobProjects 
                      ? getJobProjectsDisplayNames((data as any).jobProjects)
                      : getProjectsDisplayNames(data.projectIds || [])
                    }
                  </span>
                </>
              ) : null}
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
            </div>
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

          {/* Salary Range */}
          {(data.minSalary || data.maxSalary) && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Salary Range</h3>
              <div className="prose prose-sm max-w-none">
                <p className="text-sm font-medium">
                  {data.minSalary && data.maxSalary 
                    ? `${getCurrencySymbol(data.country)}${data.minSalary.toLocaleString()} - ${getCurrencySymbol(data.country)}${data.maxSalary.toLocaleString()}`
                    : data.minSalary 
                    ? `From ${getCurrencySymbol(data.country)}${data.minSalary.toLocaleString()}`
                    : `Up to ${getCurrencySymbol(data.country)}${data.maxSalary?.toLocaleString()}`
                  }
                </p>
              </div>
            </div>
          )}

          {/* Job Summary */}
          {data.jobSummary && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Job Summary</h3>
              <div className="prose prose-sm max-w-none">
                <div 
                  className="text-sm leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: data.jobSummary }}
                />
              </div>
            </div>
          )}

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
      )}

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
          {isJobCreated ? (
            <Button
              onClick={onEditJob}
              className="px-6"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Edit Job
            </Button>
          ) : (
            <Button
              onClick={handleGenerateJD}
              disabled={isSubmitting || submissionStep === 'generating'}
              className="px-6"
            >
              {submissionStep === 'generating' ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate with AI
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

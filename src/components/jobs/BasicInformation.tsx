"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { jobsMetaAPI } from "@/lib/api-services";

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

interface BasicInformationProps {
  data: JobFormData;
  onUpdate: (data: Partial<JobFormData>) => void;
  onNext: () => void;
}

export default function BasicInformation({ data, onUpdate, onNext }: BasicInformationProps) {
  const [isValid, setIsValid] = useState(false);

  // Fetch metadata
  const { data: jobRoles } = useQuery({
    queryKey: ["job-roles"],
    queryFn: () => jobsMetaAPI.getJobRoles(),
  });

  const { data: projects } = useQuery({
    queryKey: ["projects"],
    queryFn: () => jobsMetaAPI.getProjects(),
  });

  const { data: streamsResponse } = useQuery({
    queryKey: ["streams", data.project],
    queryFn: () => {
      if (data.project) {
        return jobsMetaAPI.getStreamsByProject(data.project);
      }
      return jobsMetaAPI.getStreams();
    },
    enabled: !!data.project,
  });

  const { data: countries } = useQuery({
    queryKey: ["countries"],
    queryFn: () => jobsMetaAPI.getCountries(),
  });

  const { data: jobTypes } = useQuery({
    queryKey: ["job-types"],
    queryFn: () => jobsMetaAPI.getJobTypes(),
  });

  // Validation
  useEffect(() => {
    const requiredFields = [
      data.jobRole,
      data.project,
      data.country,
      data.jobType,
      data.jobDescription,
    ];
    setIsValid(requiredFields.every(field => field && field.trim() !== ""));
  }, [data]);

  const handleNext = () => {
    if (isValid) {
      onNext();
    }
  };

  return (
    <div className="space-y-6">
      {/* Basic Details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Basic Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="jobRole" className="text-sm font-medium">
                Job Role <span className="text-red-500">*</span>
              </Label>
              <Select value={data.jobRole} onValueChange={(value) => onUpdate({ jobRole: value })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select job role" />
                </SelectTrigger>
                <SelectContent className="w-full min-w-[200px]">
                  {jobRoles?.data?.items?.map((role: any) => (
                    <SelectItem key={role.id} value={role.id}>
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="project" className="text-sm font-medium">
                Project <span className="text-red-500">*</span>
              </Label>
              <Select value={data.project} onValueChange={(value) => onUpdate({ project: value, stream: "" })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select project" />
                </SelectTrigger>
                <SelectContent className="w-full min-w-[200px]">
                  {projects?.data?.items?.map((project: any) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="stream" className="text-sm font-medium">
                Stream
              </Label>
              <Select 
                value={data.stream} 
                onValueChange={(value) => onUpdate({ stream: value })}
                disabled={!data.project}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={data.project ? "Select stream" : "Select project first"} />
                </SelectTrigger>
                <SelectContent className="w-full min-w-[200px]">
                  {(streamsResponse as any)?.data?.items?.map((stream: any) => (
                    <SelectItem key={stream.id} value={stream.id}>
                      {stream.name}
                    </SelectItem>
                  )) || (streamsResponse as any)?.data?.map((stream: any) => (
                    <SelectItem key={stream.id} value={stream.id}>
                      {stream.name}
                    </SelectItem>
                  )) || (streamsResponse as any)?.map((stream: any) => (
                    <SelectItem key={stream.id} value={stream.id}>
                      {stream.name}
                    </SelectItem>
                  )) || []}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="country" className="text-sm font-medium">
                Country <span className="text-red-500">*</span>
              </Label>
              <Select value={data.country} onValueChange={(value) => onUpdate({ country: value })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent className="w-full min-w-[200px]">
                  {countries?.data?.items?.map((country: any) => (
                    <SelectItem key={country.id} value={country.id}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="jobType" className="text-sm font-medium">
                Job Type <span className="text-red-500">*</span>
              </Label>
              <Select value={data.jobType} onValueChange={(value) => onUpdate({ jobType: value })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select job type" />
                </SelectTrigger>
                <SelectContent className="w-full min-w-[200px]">
                  {((jobTypes?.data as any)?.items || jobTypes?.data || []).map((type: any) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <Switch
              id="isTestRequired"
              checked={data.isTestRequired}
              onCheckedChange={(checked) => onUpdate({ isTestRequired: checked })}
            />
            <Label htmlFor="isTestRequired" className="text-sm font-medium">
              Test Required
            </Label>
            <Badge variant="outline" className="ml-2">
              {data.isTestRequired ? "Yes" : "No"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Job Description */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Job Description</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="jobDescription" className="text-sm font-medium">
              Job Description <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="jobDescription"
              placeholder="Enter detailed job description..."
              value={data.jobDescription}
              onChange={(e) => onUpdate({ jobDescription: e.target.value })}
              rows={6}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground">
              Provide a comprehensive description of the role, responsibilities, and expectations.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-end pt-6">
        <Button
          onClick={handleNext}
          disabled={!isValid}
          className="px-8"
        >
          Next Step
        </Button>
      </div>
    </div>
  );
}

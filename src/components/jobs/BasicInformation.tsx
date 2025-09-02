"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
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
import { JobFormData } from "@/types/job";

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

  const { data: employmentTypes } = useQuery({
    queryKey: ["employment-types"],
    queryFn: () => jobsMetaAPI.getEmploymentTypes(),
  });

  // Remove scroll to top as it interferes with container scrolling

  // Validation
  useEffect(() => {
    const requiredFields = [
      data.jobRole,
      data.project,
      data.country,
      data.jobType,
      data.jobSummary,
    ];
    setIsValid(requiredFields.every(field => field && field.trim() !== ""));
  }, [data]);

  const handleNext = () => {
    if (isValid) {
      onNext();
    }
  };

  return (
    <div className="space-y-3 w-full">
      {/* Critical Required Fields */}
      <div>
        <h3 className="text-lg font-semibold text-[#0d9488] mb-2">Critical Required Fields</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="jobRole" className="text-sm font-medium">
              Job Role <span className="text-red-500">*</span>
            </Label>
            <Select value={data.jobRole} onValueChange={(value) => onUpdate({ jobRole: value })}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select job role" />
              </SelectTrigger>
              <SelectContent className="w-full min-w-[200px] max-h-[200px]">
                {((jobRoles as any)?.data?.items || (jobRoles as any)?.data || jobRoles || []).map((role: any) => (
                  <SelectItem key={role.id} value={role.id}>
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="project" className="text-sm font-medium">
              Project <span className="text-red-500">*</span>
            </Label>
            <Select value={data.project} onValueChange={(value) => onUpdate({ project: value, stream: "" })}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent className="w-full min-w-[200px] max-h-[200px]">
                {((projects as any)?.data?.items || (projects as any)?.data || projects || []).map((project: any) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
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
              <SelectContent className="w-full min-w-[200px] max-h-[200px]">
                {((streamsResponse as any)?.data?.items || (streamsResponse as any)?.data || streamsResponse || []).map((stream: any) => (
                  <SelectItem key={stream.id} value={stream.id}>
                    {stream.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="country" className="text-sm font-medium">
              Country <span className="text-red-500">*</span>
            </Label>
            <Select value={data.country} onValueChange={(value) => onUpdate({ country: value })}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select country" />
              </SelectTrigger>
              <SelectContent className="w-full min-w-[200px] max-h-[200px]">
                {countries?.data?.items?.map((country: any) => (
                  <SelectItem key={country.id} value={country.id}>
                    {country.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="jobType" className="text-sm font-medium">
              Job Type <span className="text-red-500">*</span>
            </Label>
            <Select value={data.jobType} onValueChange={(value) => onUpdate({ jobType: value })}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select job type" />
              </SelectTrigger>
              <SelectContent className="w-full min-w-[200px] max-h-[200px]">
                {((jobTypes?.data as any)?.items || jobTypes?.data || []).map((type: any) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="employmentType" className="text-sm font-medium">
              Employment Type <span className="text-red-500">*</span>
            </Label>
            <Select value={data.employmentType} onValueChange={(value) => onUpdate({ employmentType: value })}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select employment type" />
              </SelectTrigger>
              <SelectContent className="w-full min-w-[200px] max-h-[200px]">
                {employmentTypes?.data?.items?.map((type: any) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Job Summary with Markdown */}
      <div className="space-y-1">
        <Label htmlFor="jobSummary" className="text-sm font-medium">
          Job Summary <span className="text-red-500">*</span>
        </Label>
        <Textarea
          id="jobSummary"
          placeholder="Enter job summary with markdown support..."
          value={data.jobSummary}
          onChange={(e) => onUpdate({ jobSummary: e.target.value })}
          rows={3}
          className="resize-none shadow-sm"
        />
        <p className="text-xs text-muted-foreground">
          Support markdown formatting for rich text content
        </p>
      </div>

      {/* Navigation */}
      <div className="flex justify-end">
        <Button
          onClick={handleNext}
          disabled={!isValid}
          className="px-8"
        >
          Next
        </Button>
      </div>
    </div>
  );
}

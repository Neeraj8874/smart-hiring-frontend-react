"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import { jobsMetaAPI } from "@/lib/api-services";
import { JobFormData } from "@/types/job";
import { useTheme } from "@/lib/theme";

interface AdditionalRequirementsProps {
  data: JobFormData;
  onUpdate: (data: Partial<JobFormData>) => void;
  onNext: () => void;
  onPrevious: () => void;
}

export default function AdditionalRequirements({ data, onUpdate, onNext, onPrevious }: AdditionalRequirementsProps) {
  const { colors } = useTheme();
  const [isValid, setIsValid] = useState(false);
  const [skillInputs, setSkillInputs] = useState({
    skillId: "",
    skillLevel: "",
    skillType: 'primary' as 'primary' | 'secondary'
  });


  // Fetch metadata
  const { data: skills } = useQuery({
    queryKey: ["skills"],
    queryFn: () => jobsMetaAPI.getSkills(),
  });

  const { data: skillLevels } = useQuery({
    queryKey: ["skill-levels"],
    queryFn: () => jobsMetaAPI.getSkillLevels(),
  });



  const { data: qualifications } = useQuery({
    queryKey: ["qualifications"],
    queryFn: () => jobsMetaAPI.getQualifications(),
  });

  const { data: countries } = useQuery({
    queryKey: ["countries"],
    queryFn: () => jobsMetaAPI.getCountries(),
  });

  const { data: departments } = useQuery({
    queryKey: ["departments"],
    queryFn: () => jobsMetaAPI.getDepartments(),
  });

  const { data: assessments } = useQuery({
    queryKey: ["assessments"],
    queryFn: () => jobsMetaAPI.getAssesments(),
  });

  const { data: benefitsPerks } = useQuery({
    queryKey: ["benefits-perks"],
    queryFn: () => jobsMetaAPI.getBenefitsPerks(),
  });

  // Get currency symbol from country data
  const getCurrencySymbol = (countryId: string) => {
    if (!countries?.data?.items) return '$';

    const country = countries.data.items.find((c: any) => c.id === countryId);
    if (!country) return '$';

    return country.currencySymbol || '$';
  };

  // Remove scroll to top as it interferes with container scrolling

  // Validation
  useEffect(() => {
    const isValidQualifications = data.minQualifications && data.minQualifications.length > 0;
    const isValidAssessment = !data.isTestRequired || (!!data.assessment);
    // Check for required skills: at least one primary and one secondary
    const hasPrimarySkill = data.skills.some(skill => skill.skillType === 'primary');
    const hasSecondarySkill = data.skills.some(skill => skill.skillType === 'secondary');
    const isValidSkills = hasPrimarySkill && hasSecondarySkill;
    if (!data.isTestRequired) data.assessment = "";
    setIsValid(isValidQualifications && isValidSkills && isValidAssessment);
  }, [data]);

  const addSkill = () => {
    if (skillInputs.skillId && skillInputs.skillLevel && skillInputs.skillType) {
      // Check if the same skill with same level already exists
      const isDuplicate = data.skills.some(skill =>
        skill.skillId === skillInputs.skillId &&
        skill.skillLevel === skillInputs.skillLevel
      );

      if (isDuplicate) {
        const skillName = ((skills as any)?.data?.items || (skills as any)?.data || skills || []).find((s: any) => s.id === skillInputs.skillId)?.name || skillInputs.skillId;
        const levelName = ((skillLevels as any)?.data?.items || (skillLevels as any)?.data || skillLevels || []).find((l: any) => l.id === skillInputs.skillLevel)?.name || skillInputs.skillLevel;
        alert(`"${skillName}" with level "${levelName}" is already added. Please select a different skill or level.`);
        return;
      }

      const newSkills = [...data.skills, {
        skillId: skillInputs.skillId,
        skillLevel: skillInputs.skillLevel,
        skillType: skillInputs.skillType,
      }];
      onUpdate({ skills: newSkills });
      setSkillInputs({
        skillId: "",
        skillLevel: "",
        skillType: 'primary'
      });
    }
  };

  const removeSkill = (index: number) => {
    const newSkills = data.skills.filter((_, i) => i !== index);
    onUpdate({ skills: newSkills });
  };

  const handleNext = () => {
    if (isValid) {
      onNext();
    }
  };

  return (
    <div className="space-y-3 w-full">
      {/* Skills Section */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 mb-2">
          <Label className="text-sm font-medium">Skills</Label>
          <span className="text-red-500 text-sm">*</span>
          <span className="text-xs text-muted-foreground">(One primary and one secondary skill required)</span>
        </div>

        <div className="grid grid-cols-1 sm:[grid-template-columns:1fr_1fr_1fr_auto] gap-3 items-end">
          <div className="min-w-0 sm:col-span-1">
            <Select
              value={skillInputs.skillId}
              onValueChange={(value) => setSkillInputs(prev => ({ ...prev, skillId: value }))}
            >
              <SelectTrigger className="shadow-[0px_2px_4px_rgba(0,0,0,0.08)] w-full">
                <SelectValue placeholder="Select skill" />
              </SelectTrigger>
              <SelectContent className="max-h-[200px]">
                {((skills as any)?.data?.items || (skills as any)?.data || skills || []).map((skillItem: any) => (
                  <SelectItem key={skillItem.id} value={skillItem.id}>
                    {skillItem.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="min-w-0 sm:col-span-1">
            <Select
              value={skillInputs.skillLevel}
              onValueChange={(value) => setSkillInputs(prev => ({ ...prev, skillLevel: value }))}
            >
              <SelectTrigger className="shadow-[0px_2px_4px_rgba(0,0,0,0.08)] w-full">
                <SelectValue placeholder="Select level" />
              </SelectTrigger>
              <SelectContent className="max-h-[200px]">
                {((skillLevels as any)?.data?.items || (skillLevels as any)?.data || skillLevels || []).map((level: any) => (
                  <SelectItem key={level.id} value={level.id}>
                    {level.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="min-w-0 sm:col-span-1">
            <Select
              value={skillInputs.skillType}
              onValueChange={(value) => setSkillInputs(prev => ({ ...prev, skillType: value as 'primary' | 'secondary' }))}
            >
              <SelectTrigger className="shadow-[0px_2px_4px_rgba(0,0,0,0.08)] w-full">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="primary">Primary</SelectItem>
                <SelectItem value="secondary">Secondary</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            type="button"
            size="sm"
            onClick={addSkill}
            disabled={!skillInputs.skillId || !skillInputs.skillLevel || !skillInputs.skillType}
            className="px-3 h-10 w-full sm:w-auto sm:col-span-1"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {/* Selected Skills Display */}
        {data.skills.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {data.skills.map((skill, index) => {
              const skillName = ((skills as any)?.data?.items || (skills as any)?.data || skills || []).find((s: any) => s.id === skill.skillId)?.name || skill.skillId;
              const skillLevelName = ((skillLevels as any)?.data?.items || (skillLevels as any)?.data || skillLevels || []).find((l: any) => l.id === skill.skillLevel)?.name || skill.skillLevel;
              return (
                <Badge
                  key={index}
                  variant="secondary"
                  className="flex items-center gap-1 transition-colors"
                  style={{
                    backgroundColor: skill.skillType === 'primary' ? '#0d9488' : '#64748b',
                    color: 'white',
                    borderColor: skill.skillType === 'primary' ? '#0d9488' : '#64748b'
                  }}
                >
                  <span>{skillName} • {skillLevelName} • {skill.skillType}</span>
                  <button
                    type="button"
                    className="h-3 w-3 cursor-pointer hover:scale-110 transition-transform"
                    style={{ color: 'white' }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      removeSkill(index);
                    }}
                  >
                    ×
                  </button>
                </Badge>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 ">
        <div className="flex-1 min-w-0">
          <Label htmlFor="department" className="text-sm font-medium mb-2">
            Department
          </Label>
          <Select value={data.department} onValueChange={(value) => onUpdate({ department: value })}>
            <SelectTrigger className="shadow-[0px_2px_4px_rgba(0,0,0,0.08)] w-full">
              <SelectValue placeholder="Select department" />
            </SelectTrigger>
            <SelectContent className="max-h-[200px]">
              {((departments as any)?.data?.items || (departments as any)?.data || departments || []).map((dept: any) => (
                <SelectItem key={dept.id} value={dept.id}>
                  {dept.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1 min-w-0 ">
          <div className="flex items-center gap-1 mb-2">
            <Label htmlFor="testRequired" className="text-sm font-medium">
              Test Required
            </Label>
            <span className="text-red-500 text-sm">*</span>
          </div>
          <Select
            value={data.isTestRequired ? "true" : "false"}
            onValueChange={(value) => onUpdate({ isTestRequired: value === "true" })
            }
          >
            <SelectTrigger className="shadow-[0px_2px_4px_rgba(0,0,0,0.08)] w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="false">No</SelectItem>
              <SelectItem value="true">Yes</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {data.isTestRequired && (
          <div className="flex-1 min-w-0 mb-2">
            <div className="flex items-center gap-1 mb-2">
              <Label htmlFor="assessment" className="text-sm font-medium">
                Assessment Name
              </Label>
              <span className="text-red-500 text-sm">*</span>
            </div>
            {(() => {
              const assessmentList = Array.isArray((assessments as any)?.data)
                ? (assessments as any).data
                : Array.isArray((assessments as any)?.data)
                  ? (assessments as any).data
                  : Array.isArray(assessments)
                    ? assessments
                    : [];
              const uniqueAssessments = Array.isArray(assessmentList)
                ? assessmentList.filter((a: any, index: number, self: any[]) =>
                  a && (a.assessmentId || a.id) && index === self.findIndex((x: any) => (x.assessmentId || x.id) === (a.assessmentId || a.id))
                )
                : [];
              return (
                <Select
                  value={data.assessment || ""}
                  onValueChange={(value) => onUpdate({ assessment: value })}
                >
                  <SelectTrigger className="shadow-[0px_2px_4px_rgba(0,0,0,0.08)] w-full">
                    <SelectValue placeholder="Select assesment" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[200px]">
                    {uniqueAssessments.map((item: any) => {
                      const value = String(item.assessmentId ?? item.id);
                      return (
                        <SelectItem key={value} value={value}>
                          {item.name}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              );
            })()}
          </div>
        )}

        <div className="flex-1 min-w-0 mb-2">
          <div className="flex items-center gap-2 mb-2">
            <Label htmlFor="totalPositions" className="text-sm font-medium">
              Total Positions
            </Label>
          </div>
          <Input
            id="totalPositions"
            type="number"
            min="1"
            placeholder="Enter number of positions"
            value={data.totalPositions || 1}
            onChange={(e) => onUpdate({ totalPositions: parseInt(e.target.value) || 1 })}
            className="shadow-[0px_2px_4px_rgba(0,0,0,0.08)] w-full"
          />
        </div>
      </div>

      {/* Salary & Working Conditions */}
      <div className="space-y-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="minSalary" className="text-sm font-medium">
              Min Salary
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                {getCurrencySymbol(data.country || '')}
              </span>
              <Input
                id="minSalary"
                type="number"
                placeholder="0"
                value={data.minSalary}
                onChange={(e) => onUpdate({ minSalary: e.target.value ? Number(e.target.value) : undefined })}
                className="pl-8"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="maxSalary" className="text-sm font-medium">
              Max Salary
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                {getCurrencySymbol(data.country || '')}
              </span>
              <Input
                id="maxSalary"
                type="number"
                placeholder="0"
                value={data.maxSalary}
                onChange={(e) => onUpdate({ maxSalary: e.target.value ? Number(e.target.value) : undefined })}
                className="pl-8"
              />
            </div>
          </div>
        </div>

        {/* Benefits and Perks */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Benefits and Perks</Label>
          <div className="flex gap-2">
            <Select
              value=""
              onValueChange={(value) => {
                if (value && !data.benefitsPerks.includes(value)) {
                  onUpdate({ benefitsPerks: [...data.benefitsPerks, value] });
                }
              }}
            >
              <SelectTrigger className="flex-1 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
                <SelectValue placeholder="Select benefits/perks" />
              </SelectTrigger>
              <SelectContent className="max-h-[200px]">
                {((benefitsPerks as any)?.data?.items || (benefitsPerks as any)?.data || benefitsPerks || []).map((benefit: any) => (
                  <SelectItem key={benefit.id} value={benefit.id}>
                    {benefit.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {/* <Button
              type="button"
              size="sm"
              variant="outline"
              className="px-3"
            >
              <Plus className="h-4 w-4" />
            </Button> */}
          </div>
          {data.benefitsPerks.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {data.benefitsPerks.map((benefitId, index) => {
                const benefit = ((benefitsPerks as any)?.data?.items || (benefitsPerks as any)?.data || benefitsPerks || []).find((b: any) => b.id === benefitId);
                return (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="px-3 py-1"
                    style={{
                      backgroundColor: `${colors.teal}`,
                      color: colors.input,
                      borderColor: `${colors.teal}`
                    }}
                  >
                    {benefit?.name || benefitId}
                    <button
                      type="button"
                      onClick={() => {
                        const newBenefits = data.benefitsPerks.filter((_, i) => i !== index);
                        onUpdate({ benefitsPerks: newBenefits });
                      }}
                      className="ml-2 text-gray-500 hover:text-gray-700"
                      style={{ color: colors.input }}
                    >
                      ×
                    </button>
                  </Badge>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Qualifications */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">
          Minimum Qualifications <span className="text-red-500">*</span>
        </Label>
        <div className="flex gap-2">
          <Select
            value=""
            onValueChange={(value) => {
              if (value && !data.minQualifications.includes(value)) {
                onUpdate({ minQualifications: [...data.minQualifications, value] });
              }
            }}
          >
            <SelectTrigger className="flex-1 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
              <SelectValue placeholder="Select qualifications" />
            </SelectTrigger>
            <SelectContent className="max-h-[200px]">
              {((qualifications as any)?.data?.items || (qualifications as any)?.data || qualifications || []).map((qualification: any) => (
                <SelectItem key={qualification.id} value={qualification.id}>
                  {qualification.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {/* <Button
            type="button"
            size="sm"
            variant="outline"
            className="px-3"
          >
            <Plus className="h-4 w-4" />
          </Button> */}
        </div>
        {data.minQualifications.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {data.minQualifications.map((qualificationId, index) => {
              const qualification = ((qualifications as any)?.data?.items || (qualifications as any)?.data || qualifications || []).find((q: any) => q.id === qualificationId);
              return (
                <Badge
                  key={index}
                  variant="secondary"
                  className="px-3 py-1"
                  style={{
                    backgroundColor: `${colors.teal}`,
                    color: colors.input,
                    borderColor: `${colors.teal}`
                  }}
                >
                  {qualification?.name || qualificationId}
                  <button
                    type="button"
                    onClick={() => {
                      const newQualifications = data.minQualifications.filter((_, i) => i !== index);
                      onUpdate({ minQualifications: newQualifications });
                    }}
                    className="ml-2 text-gray-500 hover:text-gray-700"
                    style={{ color: colors.input }}
                  >
                    ×
                  </button>
                </Badge>
              );
            })}
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          Select the minimum qualifications required for this position.
        </p>
      </div>

      {/* Navigation */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <Button
          variant="outline"
          onClick={onPrevious}
          className="w-full sm:w-auto"
        >
          Previous
        </Button>
        <Button
          onClick={handleNext}
          disabled={!isValid}
          className="px-8 w-full sm:w-auto"
        >
          Next
        </Button>
      </div>
    </div>
  );
}

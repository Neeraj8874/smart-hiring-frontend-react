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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Check, ChevronsUpDown, Plus, X } from "lucide-react";
import { jobsMetaAPI } from "@/lib/api-services";
import { JobFormData } from "@/types/job";

interface AdditionalRequirementsProps {
  data: JobFormData;
  onUpdate: (data: Partial<JobFormData>) => void;
  onNext: () => void;
  onPrevious: () => void;
}

export default function AdditionalRequirements({ data, onUpdate, onNext, onPrevious }: AdditionalRequirementsProps) {
  const [isValid, setIsValid] = useState(false);
  const [skillInputs, setSkillInputs] = useState({
    skillId: "",
    skillLevel: "",
    skillType: 'primary' as 'primary' | 'secondary'
  });
  const [qualificationsOpen, setQualificationsOpen] = useState(false);

  // Fetch metadata
  const { data: skills } = useQuery({
    queryKey: ["skills"],
    queryFn: () => jobsMetaAPI.getSkills(),
  });

  const { data: skillLevels } = useQuery({
    queryKey: ["skill-levels"],
    queryFn: () => jobsMetaAPI.getSkillLevels(),
  });

  const { data: workingConditions } = useQuery({
    queryKey: ["working-conditions"],
    queryFn: () => jobsMetaAPI.getWorkingConditions(),
  });

  const { data: qualifications } = useQuery({
    queryKey: ["qualifications"],
    queryFn: () => jobsMetaAPI.getQualifications(),
  });

  const { data: countries } = useQuery({
    queryKey: ["countries"],
    queryFn: () => jobsMetaAPI.getCountries(),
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
    const requiredFields = [
      data.workingCondition,
    ];
    const isValidFields = requiredFields.every(field => field && field.trim() !== "");
    const isValidQualifications = data.minQualifications && data.minQualifications.length > 0;
    setIsValid(isValidFields && isValidQualifications);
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
    console.log('Removing skill at index:', index);
    console.log('Current skills:', data.skills);
    const newSkills = data.skills.filter((_, i) => i !== index);
    console.log('New skills:', newSkills);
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <Label className="text-sm font-medium">Skill</Label>
            <Select 
              value={skillInputs.skillId} 
              onValueChange={(value) => setSkillInputs(prev => ({ ...prev, skillId: value }))}
            >
              <SelectTrigger>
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
          
          <div>
            <Label className="text-sm font-medium">Skill Level</Label>
            <Select 
              value={skillInputs.skillLevel} 
              onValueChange={(value) => setSkillInputs(prev => ({ ...prev, skillLevel: value }))}
            >
              <SelectTrigger>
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
          
          <div className="flex gap-2">
            <div className="flex-1">
              <Label className="text-sm font-medium">Type</Label>
              <Select 
                value={skillInputs.skillType} 
                onValueChange={(value) => setSkillInputs(prev => ({ ...prev, skillType: value as 'primary' | 'secondary' }))}
              >
                <SelectTrigger>
                  <SelectValue />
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
              className="px-3"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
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
                  className="flex items-center gap-1 bg-[#0d9488]/10 text-[#0d9488] border-[#0d9488]/20 hover:bg-[#0d9488]/20 transition-colors"
                >
                  <span>{skillName} • {skillLevelName} • {skill.skillType}</span>
                  <button
                    type="button"
                    className="h-3 w-3 cursor-pointer hover:text-[#0d9488] hover:scale-110 transition-transform"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('X clicked for skill at index:', index);
                      removeSkill(index);
                    }}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              );
            })}
          </div>
        )}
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="workingCondition" className="text-sm font-medium">
              Working Condition <span className="text-red-500">*</span>
            </Label>
            <Select value={data.workingCondition} onValueChange={(value) => onUpdate({ workingCondition: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select working condition" />
              </SelectTrigger>
              <SelectContent className="max-h-[200px]">
                {((workingConditions as any)?.data?.items || (workingConditions as any)?.data || workingConditions || []).map((condition: any) => (
                  <SelectItem key={condition.id} value={condition.id}>
                    {condition.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="testRequired" className="text-sm font-medium">
              Test Required
            </Label>
            <Select value={data.isTestRequired ? "true" : "false"} onValueChange={(value) => onUpdate({ isTestRequired: value === "true" })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="true">Yes</SelectItem>
                <SelectItem value="false">No</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1">
          <Label htmlFor="workingConditionNote" className="text-sm font-medium">
            Working Condition Notes
          </Label>
          <Textarea
            id="workingConditionNote"
            placeholder="Enter any additional notes about working conditions..."
            value={data.workingConditionNote}
            onChange={(e) => onUpdate({ workingConditionNote: e.target.value })}
            rows={2}
            className="resize-none"
          />
        </div>
      </div>

      {/* Qualifications */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">
          Minimum Qualifications <span className="text-red-500">*</span>
        </Label>
        <Popover open={qualificationsOpen} onOpenChange={setQualificationsOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              className="w-full justify-between"
            >
              {data.minQualifications.length === 0
                ? "Select qualifications..."
                : `${data.minQualifications.length} qualification(s) selected`}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[400px] p-0">
            <Command>
              <CommandInput placeholder="Search qualifications..." />
              <CommandList>
                <CommandEmpty>No qualification found.</CommandEmpty>
                <CommandGroup>
                  {((qualifications as any)?.data?.items || (qualifications as any)?.data || qualifications || []).map((qualification: any) => {
                    const isSelected = data.minQualifications.includes(qualification.id);
                    return (
                      <CommandItem
                        key={qualification.id}
                        onSelect={() => {
                          const currentQualifications = data.minQualifications;
                          const qualificationId = qualification.id;
                          
                          if (isSelected) {
                            // Remove if already selected
                            onUpdate({
                              minQualifications: currentQualifications.filter(id => id !== qualificationId)
                            });
                          } else {
                            // Add if not selected
                            onUpdate({
                              minQualifications: [...currentQualifications, qualificationId]
                            });
                          }
                        }}
                        className="cursor-pointer"
                      >
                        <Check
                          className={`mr-2 h-4 w-4 ${
                            isSelected ? "opacity-100" : "opacity-0"
                          }`}
                        />
                        {qualification.name}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        
        {/* Selected Qualifications Display */}
        {data.minQualifications.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {data.minQualifications.map((qualificationId) => {
              const qualification = ((qualifications as any)?.data?.items || (qualifications as any)?.data || qualifications || []).find(
                (q: any) => q.id === qualificationId
              );
              return qualification ? (
                <Badge
                  key={qualificationId}
                  variant="secondary"
                  className="flex items-center gap-1 bg-[#0d9488]/10 text-[#0d9488] border-[#0d9488]/20 hover:bg-[#0d9488]/20 transition-colors"
                >
                  <span>{qualification.name}</span>
                  <button
                    type="button"
                    className="h-3 w-3 cursor-pointer hover:text-[#0d9488] hover:scale-110 transition-transform"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('X clicked for qualification:', qualificationId);
                      console.log('Current qualifications:', data.minQualifications);
                      const newQualifications = data.minQualifications.filter(id => id !== qualificationId);
                      console.log('New qualifications:', newQualifications);
                      onUpdate({
                        minQualifications: newQualifications
                      });
                    }}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ) : null;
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

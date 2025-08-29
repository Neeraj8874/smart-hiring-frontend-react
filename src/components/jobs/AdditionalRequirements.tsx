"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2 } from "lucide-react";
import { jobsMetaAPI } from "@/lib/api-services";
import { JobFormData } from "@/types/job";
import { Input } from "@/components/ui/input";



interface AdditionalRequirementsProps {
  data: JobFormData;
  onUpdate: (data: Partial<JobFormData>) => void;
  onNext: () => void;
  onPrevious: () => void;
}

export default function AdditionalRequirements({ 
  data, 
  onUpdate, 
  onNext, 
  onPrevious 
}: AdditionalRequirementsProps) {
  const [isValid, setIsValid] = useState(false);

  // Fetch metadata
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

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Validation
  useEffect(() => {
    const requiredFields = [
      data.employmentType,
      data.workingCondition,
    ];
    const isValidFields = requiredFields.every(field => field && field.trim() !== "");
    const isValidQualifications = data.minQualifications && data.minQualifications.length > 0;
    setIsValid(isValidFields && isValidQualifications);
  }, [data]);

  const addSkill = () => {
    const newSkills = [...data.skills, {
      skillId: "",
      skillLevel: "",
      skillType: 'primary' as const,
    }];
    onUpdate({ skills: newSkills });
  };

  const removeSkill = (index: number) => {
    const newSkills = data.skills.filter((_, i) => i !== index);
    onUpdate({ skills: newSkills });
  };

  const updateSkill = (index: number, field: string, value: any) => {
    const newSkills = data.skills.map((skill, i) => 
      i === index ? { ...skill, [field]: value } : skill
    );
    onUpdate({ skills: newSkills });
  };

  const handleNext = () => {
    if (isValid) {
      onNext();
    }
  };

  return (
    <div className="space-y-6">
      {/* Skills */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Required Skills</CardTitle>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addSkill}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Skill
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.skills.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No skills added yet. Click &quot;Add Skill&quot; to get started.</p>
            </div>
          ) : (
            data.skills.map((skill, index) => (
              <Card key={index} className="border-dashed">
                <CardContent className="pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Skill</Label>
                      <Select 
                        value={skill.skillId} 
                        onValueChange={(value) => updateSkill(index, 'skillId', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select skill" />
                        </SelectTrigger>
                                                 <SelectContent>
                           {((skills as any)?.data?.items || (skills as any)?.data || skills || []).map((skillItem: any) => (
                             <SelectItem key={skillItem.id} value={skillItem.id}>
                               {skillItem.name}
                             </SelectItem>
                           ))}
                         </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Skill Level</Label>
                      <Select 
                        value={skill.skillLevel} 
                        onValueChange={(value) => updateSkill(index, 'skillLevel', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select level" />
                        </SelectTrigger>
                                                 <SelectContent>
                           {((skillLevels as any)?.data?.items || (skillLevels as any)?.data || skillLevels || []).map((level: any) => (
                             <SelectItem key={level.id} value={level.id}>
                               {level.name}
                             </SelectItem>
                           ))}
                         </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Type</Label>
                      <Select 
                        value={skill.skillType} 
                        onValueChange={(value) => updateSkill(index, 'skillType', value as 'primary' | 'secondary')}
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
                    
                    <div className="flex items-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSkill(index)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>

      {/* Employment Details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Employment Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="employmentType" className="text-sm font-medium">
                Employment Type <span className="text-red-500">*</span>
              </Label>
              <Select value={data.employmentType} onValueChange={(value) => onUpdate({ employmentType: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select employment type" />
                </SelectTrigger>
                                 <SelectContent>
                   {employmentTypes?.data?.items?.map((type: any) => (
                     <SelectItem key={type.id} value={type.id}>
                       {type.name}
                     </SelectItem>
                   ))}
                 </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="workingCondition" className="text-sm font-medium">
                Working Condition <span className="text-red-500">*</span>
              </Label>
              <Select value={data.workingCondition} onValueChange={(value) => onUpdate({ workingCondition: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select working condition" />
                </SelectTrigger>
                <SelectContent>
                  {((workingConditions as any)?.data?.items || (workingConditions as any)?.data || workingConditions || []).map((condition: any) => (
                    <SelectItem key={condition.id} value={condition.id}>
                      {condition.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="workingConditionNote" className="text-sm font-medium">
              Working Condition Notes
            </Label>
            <Textarea
              id="workingConditionNote"
              placeholder="Additional notes about working conditions..."
              value={data.workingConditionNote}
              onChange={(e) => onUpdate({ workingConditionNote: e.target.value })}
              rows={3}
            />
          </div>

          {/* Salary Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="minSalary" className="text-sm font-medium">
                Minimum Salary (Optional)
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                  {getCurrencySymbol(data.country)}
                </span>
                <Input
                  id="minSalary"
                  type="number"
                  placeholder="e.g., 50000"
                  value={data.minSalary || ''}
                  onChange={(e) => onUpdate({ minSalary: e.target.value ? Number(e.target.value) : undefined })}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxSalary" className="text-sm font-medium">
                Maximum Salary (Optional)
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                  {getCurrencySymbol(data.country)}
                </span>
                <Input
                  id="maxSalary"
                  type="number"
                  placeholder="e.g., 80000"
                  value={data.maxSalary || ''}
                  onChange={(e) => onUpdate({ maxSalary: e.target.value ? Number(e.target.value) : undefined })}
                  className="pl-8"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Qualifications */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Minimum Qualifications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="minQualifications" className="text-sm font-medium">
              Minimum Qualifications <span className="text-red-500">*</span>
            </Label>
            <Popover>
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
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput placeholder="Search qualifications..." />
                  <CommandList>
                    <CommandEmpty>No qualification found.</CommandEmpty>
                    <CommandGroup>
                      {((qualifications as any)?.data?.items || (qualifications as any)?.data || qualifications || []).map((qualification: any) => (
                        <CommandItem
                          key={qualification.id}
                          onSelect={() => {
                            const currentQualifications = data.minQualifications;
                            const qualificationId = qualification.id;
                            
                            if (currentQualifications.includes(qualificationId)) {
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
                        >
                          <Check
                            className={`mr-2 h-4 w-4 ${
                              data.minQualifications.includes(qualification.id)
                                ? "opacity-100"
                                : "opacity-0"
                            }`}
                          />
                          {qualification.name}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            
            {/* Selected Qualifications Display */}
            {data.minQualifications.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {data.minQualifications.map((qualificationId) => {
                  const qualification = ((qualifications as any)?.data?.items || (qualifications as any)?.data || qualifications || []).find(
                    (q: any) => q.id === qualificationId
                  );
                  return qualification ? (
                    <Badge
                      key={qualificationId}
                      variant="secondary"
                      className="flex items-center gap-1"
                    >
                      {qualification.name}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => {
                          onUpdate({
                            minQualifications: data.minQualifications.filter(id => id !== qualificationId)
                          });
                        }}
                      />
                    </Badge>
                  ) : null;
                })}
              </div>
            )}
            
            <p className="text-xs text-muted-foreground">
              Select the minimum qualifications required for this position.
            </p>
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

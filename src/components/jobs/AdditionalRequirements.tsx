"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, X, Trash2 } from "lucide-react";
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

  // Validation
  useEffect(() => {
    const requiredFields = [
      data.employmentType,
      data.workingCondition,
      data.minQualifications,
    ];
    setIsValid(requiredFields.every(field => field && field.trim() !== ""));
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
              <p>No skills added yet. Click "Add Skill" to get started.</p>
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
                           {((skills?.data as any)?.items || skills?.data || []).map((skillItem: any) => (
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
                           {((skillLevels?.data as any)?.items || skillLevels?.data || []).map((level: any) => (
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
                  {((workingConditions?.data as any)?.items || workingConditions?.data || []).map((condition: any) => (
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
            <Textarea
              id="minQualifications"
              placeholder="Enter minimum qualifications required for this position..."
              value={data.minQualifications}
              onChange={(e) => onUpdate({ minQualifications: e.target.value })}
              rows={4}
            />
            <p className="text-xs text-muted-foreground">
              Specify the minimum education, experience, and other qualifications required.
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

"use client";

import { useState, useEffect } from "react";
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
import { Switch } from "@/components/ui/switch";
import { Loader2, Save } from "lucide-react";

interface SkillsFormProps {
  isCreating: boolean;
  isEditing: boolean;
  selectedSkill: any;
  onSave: (data: any) => void;
  isLoading: boolean;
}

interface SkillFormData {
  name: string;
  type: string;
  description: string;
  isActive: boolean;
}

export default function SkillsForm({
  isCreating,
  isEditing,
  selectedSkill,
  onSave,
  isLoading
}: SkillsFormProps) {
  const [skillForm, setSkillForm] = useState<SkillFormData>({
    name: '',
    type: '',
    description: '',
    isActive: true
  });

  // Initialize form when editing or creating
  useEffect(() => {
    if (isEditing && selectedSkill) {
      // Initialize form for editing with existing skill data
      setSkillForm({
        name: selectedSkill.name || '',
        type: selectedSkill.type || '',
        description: selectedSkill.description || '',
        isActive: selectedSkill.isActive ?? true
      });
    } else if (isCreating) {
      // Initialize form for creating new skill
      setSkillForm({ 
        name: '', 
        type: '', 
        description: '',
        isActive: true 
      });
    } else {
      // Reset form when neither creating nor editing
      setSkillForm({ 
        name: '', 
        type: '', 
        description: '',
        isActive: true 
      });
    }
  }, [isCreating, isEditing, selectedSkill]);

  const handleSave = () => {
    onSave(skillForm);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="skill-name" className="text-sm font-medium text-gray-700">Skill Name *</Label>
        <Input
          id="skill-name"
          value={skillForm.name}
          onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
          placeholder="Enter skill name"
          className="h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] w-full"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="skill-type" className="text-sm font-medium text-gray-700">Skill Type *</Label>
        <Select
          value={skillForm.type}
          onValueChange={(value) => setSkillForm({ ...skillForm, type: value })}
        >
          <SelectTrigger className="h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] w-full">
            <SelectValue placeholder="Select skill type" />
          </SelectTrigger>
          <SelectContent className="max-h-[200px] z-[9999]" position="popper">
            <SelectItem value="technical">Technical</SelectItem>
            <SelectItem value="soft">Soft Skills</SelectItem>
            <SelectItem value="language">Language</SelectItem>
            <SelectItem value="certification">Certification</SelectItem>
            <SelectItem value="tool">Tool/Software</SelectItem>
            <SelectItem value="framework">Framework</SelectItem>
            <SelectItem value="database">Database</SelectItem>
            <SelectItem value="cloud">Cloud Platform</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="skill-description" className="text-sm font-medium text-gray-700">Description</Label>
        <Textarea
          id="skill-description"
          value={skillForm.description}
          onChange={(e) => setSkillForm({ ...skillForm, description: e.target.value })}
          placeholder="Enter skill description"
          className="min-h-[60px] resize-none px-3 py-2 text-sm w-full"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="skill-isActive" className="text-sm font-medium text-gray-700">Active Status</Label>
        <div className="flex items-center space-x-2">
          <Switch
            id="skill-isActive"
            checked={skillForm.isActive}
            onCheckedChange={(checked) => setSkillForm({ ...skillForm, isActive: checked })}
          />
          <Label htmlFor="skill-isActive" className="text-sm text-gray-600">
            {skillForm.isActive ? 'Active' : 'Inactive'}
          </Label>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-200">
        <Button
          className="bg-[#0d9488] hover:bg-[#0d9488]/90 h-10 px-6 text-sm font-medium"
          onClick={handleSave}
          disabled={isLoading || !skillForm.name || !skillForm.type}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          {isCreating ? 'Create Skill' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}

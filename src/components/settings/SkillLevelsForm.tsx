"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

interface SkillLevelsFormProps {
  isCreating: boolean;
  isEditing: boolean;
  selectedSkillLevel?: any;
  onSave: (data: any) => void;
  isLoading?: boolean;
}

export default function SkillLevelsForm({ 
  isCreating, 
  isEditing, 
  selectedSkillLevel, 
  onSave, 
  isLoading = false 
}: SkillLevelsFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    minExp: '',
    maxExp: '',
    isActive: true
  });

  // Initialize form data when editing
  useEffect(() => {
    if (isEditing && selectedSkillLevel) {
      setFormData({
        name: selectedSkillLevel.name || '',
        description: selectedSkillLevel.description || '',
        minExp: selectedSkillLevel.minExp?.toString() || '',
        maxExp: selectedSkillLevel.maxExp?.toString() || '',
        isActive: selectedSkillLevel.isActive ?? true
      });
    } else {
      // Reset form for creating
      setFormData({
        name: '',
        description: '',
        minExp: '',
        maxExp: '',
        isActive: true
      });
    }
  }, [isEditing, selectedSkillLevel]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Convert minExp and maxExp to numbers
    const dataToSave = {
      ...formData,
      minExp: formData.minExp ? parseInt(formData.minExp) : null,
      maxExp: formData.maxExp ? parseInt(formData.maxExp) : null
    };
    
    onSave(dataToSave);
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="skill-level-name" className="text-sm font-medium">
          Skill Level Name *
        </Label>
        <Input
          id="skill-level-name"
          type="text"
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          placeholder="Enter skill level name"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="skill-level-description" className="text-sm font-medium">
          Description
        </Label>
        <Textarea
          id="skill-level-description"
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          placeholder="Enter skill level description"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="skill-level-min-exp" className="text-sm font-medium">
            Minimum Experience (years)
          </Label>
          <Input
            id="skill-level-min-exp"
            type="number"
            min="0"
            value={formData.minExp}
            onChange={(e) => handleInputChange('minExp', e.target.value)}
            placeholder="0"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="skill-level-max-exp" className="text-sm font-medium">
            Maximum Experience (years)
          </Label>
          <Input
            id="skill-level-max-exp"
            type="number"
            min="0"
            value={formData.maxExp}
            onChange={(e) => handleInputChange('maxExp', e.target.value)}
            placeholder="Leave empty for open-ended"
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="skill-level-active"
          checked={formData.isActive}
          onCheckedChange={(checked) => handleInputChange('isActive', checked)}
        />
        <Label htmlFor="skill-level-active" className="text-sm font-medium">
          Active
        </Label>
      </div>

      <div className="flex justify-end pt-4">
        <Button 
          type="submit" 
          disabled={isLoading || !formData.name.trim()}
          className="bg-[#0d9488] hover:bg-[#0f766e] text-white"
        >
          {isLoading ? 'Saving...' : (isEditing ? 'Update Skill Level' : 'Create Skill Level')}
        </Button>
      </div>
    </form>
  );
}

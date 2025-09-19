"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

interface SeniorityLevelsFormProps {
  isCreating: boolean;
  isEditing: boolean;
  selectedSeniorityLevel?: any;
  onSave: (data: any) => void;
  isLoading?: boolean;
}

export default function SeniorityLevelsForm({ 
  isCreating, 
  isEditing, 
  selectedSeniorityLevel, 
  onSave, 
  isLoading = false 
}: SeniorityLevelsFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true
  });

  // Initialize form data when editing
  useEffect(() => {
    if (isEditing && selectedSeniorityLevel) {
      setFormData({
        name: selectedSeniorityLevel.name || '',
        description: selectedSeniorityLevel.description || '',
        isActive: selectedSeniorityLevel.isActive ?? true
      });
    } else {
      // Reset form for creating
      setFormData({
        name: '',
        description: '',
        isActive: true
      });
    }
  }, [isEditing, selectedSeniorityLevel]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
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
        <Label htmlFor="seniority-level-name" className="text-sm font-medium">
          Seniority Level Name *
        </Label>
        <Input
          id="seniority-level-name"
          type="text"
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          placeholder="Enter seniority level name"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="seniority-level-description" className="text-sm font-medium">
          Description
        </Label>
        <Textarea
          id="seniority-level-description"
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          placeholder="Enter seniority level description"
          rows={3}
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="seniority-level-active"
          checked={formData.isActive}
          onCheckedChange={(checked) => handleInputChange('isActive', checked)}
        />
        <Label htmlFor="seniority-level-active" className="text-sm font-medium">
          Active
        </Label>
      </div>

      <div className="flex justify-end pt-4">
        <Button 
          type="submit" 
          disabled={isLoading || !formData.name.trim()}
          className="bg-[#0d9488] hover:bg-[#0f766e] text-white"
        >
          {isLoading ? 'Saving...' : (isEditing ? 'Update Seniority Level' : 'Create Seniority Level')}
        </Button>
      </div>
    </form>
  );
}

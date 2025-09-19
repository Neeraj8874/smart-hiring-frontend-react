"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

interface JobTypesFormProps {
  isCreating: boolean;
  isEditing: boolean;
  selectedJobType?: any;
  onSave: (data: any) => void;
  isLoading?: boolean;
}

export default function JobTypesForm({ 
  isCreating, 
  isEditing, 
  selectedJobType, 
  onSave, 
  isLoading = false 
}: JobTypesFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true
  });

  // Initialize form data when editing
  useEffect(() => {
    if (isEditing && selectedJobType) {
      setFormData({
        name: selectedJobType.name || '',
        description: selectedJobType.description || '',
        isActive: selectedJobType.isActive ?? true
      });
    } else {
      // Reset form for creating
      setFormData({
        name: '',
        description: '',
        isActive: true
      });
    }
  }, [isEditing, selectedJobType]);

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
        <Label htmlFor="job-type-name" className="text-sm font-medium">
          Job Type Name *
        </Label>
        <Input
          id="job-type-name"
          type="text"
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          placeholder="Enter job type name"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="job-type-description" className="text-sm font-medium">
          Description
        </Label>
        <Textarea
          id="job-type-description"
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          placeholder="Enter job type description"
          rows={3}
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="job-type-active"
          checked={formData.isActive}
          onCheckedChange={(checked) => handleInputChange('isActive', checked)}
        />
        <Label htmlFor="job-type-active" className="text-sm font-medium">
          Active
        </Label>
      </div>

      <div className="flex justify-end pt-4">
        <Button 
          type="submit" 
          disabled={isLoading || !formData.name.trim()}
          className="bg-[#0d9488] hover:bg-[#0f766e] text-white"
        >
          {isLoading ? 'Saving...' : (isEditing ? 'Update Job Type' : 'Create Job Type')}
        </Button>
      </div>
    </form>
  );
}

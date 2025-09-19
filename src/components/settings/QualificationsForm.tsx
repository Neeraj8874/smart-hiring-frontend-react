"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

interface QualificationsFormProps {
  isCreating: boolean;
  isEditing: boolean;
  selectedQualification?: any;
  onSave: (data: any) => void;
  isLoading?: boolean;
}

export default function QualificationsForm({ 
  isCreating, 
  isEditing, 
  selectedQualification, 
  onSave, 
  isLoading = false 
}: QualificationsFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true
  });

  // Initialize form data when editing
  useEffect(() => {
    if (isEditing && selectedQualification) {
      setFormData({
        name: selectedQualification.name || '',
        description: selectedQualification.description || '',
        isActive: selectedQualification.isActive ?? true
      });
    } else {
      // Reset form for creating
      setFormData({
        name: '',
        description: '',
        isActive: true
      });
    }
  }, [isEditing, selectedQualification]);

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
        <Label htmlFor="qualification-name" className="text-sm font-medium">
          Qualification Name *
        </Label>
        <Input
          id="qualification-name"
          type="text"
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          placeholder="Enter qualification name"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="qualification-description" className="text-sm font-medium">
          Description
        </Label>
        <Textarea
          id="qualification-description"
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          placeholder="Enter qualification description"
          rows={3}
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="qualification-active"
          checked={formData.isActive}
          onCheckedChange={(checked) => handleInputChange('isActive', checked)}
        />
        <Label htmlFor="qualification-active" className="text-sm font-medium">
          Active
        </Label>
      </div>

      <div className="flex justify-end pt-4">
        <Button 
          type="submit" 
          disabled={isLoading || !formData.name.trim()}
          className="bg-[#0d9488] hover:bg-[#0f766e] text-white"
        >
          {isLoading ? 'Saving...' : (isEditing ? 'Update Qualification' : 'Create Qualification')}
        </Button>
      </div>
    </form>
  );
}

"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface EmploymentTypesFormProps {
  isCreating: boolean;
  isEditing: boolean;
  selectedEmploymentType?: any;
  onSave: (data: any) => void;
  isLoading?: boolean;
}

export default function EmploymentTypesForm({ 
  isCreating, 
  isEditing, 
  selectedEmploymentType, 
  onSave, 
  isLoading = false 
}: EmploymentTypesFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    isActive: true
  });

  // Initialize form data when editing
  useEffect(() => {
    if (isEditing && selectedEmploymentType) {
      setFormData({
        name: selectedEmploymentType.name || '',
        isActive: selectedEmploymentType.isActive ?? true
      });
    } else {
      // Reset form for creating
      setFormData({
        name: '',
        isActive: true
      });
    }
  }, [isEditing, selectedEmploymentType]);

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
        <Label htmlFor="employment-type-name" className="text-sm font-medium">
          Employment Type Name *
        </Label>
        <Input
          id="employment-type-name"
          type="text"
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          placeholder="Enter employment type name"
          required
        />
      </div>


      <div className="flex items-center space-x-2">
        <Switch
          id="employment-type-active"
          checked={formData.isActive}
          onCheckedChange={(checked) => handleInputChange('isActive', checked)}
        />
        <Label htmlFor="employment-type-active" className="text-sm font-medium">
          Active
        </Label>
      </div>

      <div className="flex justify-end pt-4">
        <Button 
          type="submit" 
          disabled={isLoading || !formData.name.trim()}
          className="bg-[#0d9488] hover:bg-[#0f766e] text-white"
        >
          {isLoading ? 'Saving...' : (isEditing ? 'Update Employment Type' : 'Create Employment Type')}
        </Button>
      </div>
    </form>
  );
}

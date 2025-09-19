"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

interface DepartmentsFormProps {
  isCreating: boolean;
  isEditing: boolean;
  selectedDepartment?: any;
  onSave: (data: any) => void;
  isLoading?: boolean;
}

export default function DepartmentsForm({ 
  isCreating, 
  isEditing, 
  selectedDepartment, 
  onSave, 
  isLoading = false 
}: DepartmentsFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true
  });

  // Initialize form data when editing
  useEffect(() => {
    if (isEditing && selectedDepartment) {
      setFormData({
        name: selectedDepartment.name || '',
        description: selectedDepartment.description || '',
        isActive: selectedDepartment.isActive ?? true
      });
    } else {
      // Reset form for creating
      setFormData({
        name: '',
        description: '',
        isActive: true
      });
    }
  }, [isEditing, selectedDepartment]);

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
        <Label htmlFor="department-name" className="text-sm font-medium">
          Department Name *
        </Label>
        <Input
          id="department-name"
          type="text"
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          placeholder="Enter department name"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="department-description" className="text-sm font-medium">
          Description
        </Label>
        <Textarea
          id="department-description"
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          placeholder="Enter department description"
          rows={3}
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="department-active"
          checked={formData.isActive}
          onCheckedChange={(checked) => handleInputChange('isActive', checked)}
        />
        <Label htmlFor="department-active" className="text-sm font-medium">
          Active
        </Label>
      </div>

      <div className="flex justify-end pt-4">
        <Button 
          type="submit" 
          disabled={isLoading || !formData.name.trim()}
          className="bg-[#0d9488] hover:bg-[#0f766e] text-white"
        >
          {isLoading ? 'Saving...' : (isEditing ? 'Update Department' : 'Create Department')}
        </Button>
      </div>
    </form>
  );
}

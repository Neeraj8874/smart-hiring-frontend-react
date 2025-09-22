"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { jobsMetaAPI } from "@/lib/api-services";

interface ProjectsFormProps {
  isCreating: boolean;
  isEditing: boolean;
  selectedProject?: any;
  onSave: (data: any) => void;
  isLoading?: boolean;
}

export default function ProjectsForm({ 
  isCreating, 
  isEditing, 
  selectedProject, 
  onSave, 
  isLoading = false 
}: ProjectsFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    customerId: '',
    isActive: true
  });

  // Fetch customers for the dropdown
  const { data: customersData } = useQuery({
    queryKey: ['customers'],
    queryFn: jobsMetaAPI.getCustomers,
  });

  // Get customers array with proper fallback (based on actual API response structure)
  const customers = Array.isArray(customersData)
    ? customersData
    : Array.isArray(customersData?.data?.items)
      ? customersData.data.items
      : Array.isArray(customersData?.data)
        ? customersData.data
        : [];

  // Initialize form data when editing
  useEffect(() => {
    if (isEditing && selectedProject) {
      setFormData({
        name: selectedProject.name || '',
        description: selectedProject.description || '',
        customerId: selectedProject.customerId || '',
        isActive: selectedProject.isActive ?? true
      });
    } else {
      // Reset form for creating
      setFormData({
        name: '',
        description: '',
        customerId: '',
        isActive: true
      });
    }
  }, [isEditing, selectedProject]);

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
        <Label htmlFor="project-name" className="text-sm font-medium">
          Project Name *
        </Label>
        <Input
          id="project-name"
          type="text"
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          placeholder="Enter project name"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="project-description" className="text-sm font-medium">
          Description
        </Label>
        <Input
          id="project-description"
          type="text"
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          placeholder="Enter project description"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="project-customer" className="text-sm font-medium">
          Customer *
        </Label>
        <Select
          value={formData.customerId}
          onValueChange={(value) => handleInputChange('customerId', value)}
        >
          <SelectTrigger className="h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] w-full">
            <SelectValue placeholder="Select a customer" />
          </SelectTrigger>
          <SelectContent className="max-h-[200px] z-[9999]" position="popper">
            {customers.map((customer: any) => (
              <SelectItem key={customer.id} value={customer.id}>
                {customer.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="project-active"
          checked={formData.isActive}
          onCheckedChange={(checked) => handleInputChange('isActive', checked)}
        />
        <Label htmlFor="project-active" className="text-sm font-medium">
          Active
        </Label>
      </div>

      <div className="flex justify-end pt-4">
        <Button 
          type="submit" 
          disabled={isLoading || !formData.name.trim() || !formData.customerId}
          className="bg-[#0d9488] hover:bg-[#0f766e] text-white"
        >
          {isLoading ? 'Saving...' : (isEditing ? 'Update Project' : 'Create Project')}
        </Button>
      </div>
    </form>
  );
}

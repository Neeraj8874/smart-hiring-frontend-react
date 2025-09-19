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
    customerId: '',
    isActive: true
  });

  // Fetch customers for the dropdown
  const { data: customersData } = useQuery({
    queryKey: ['customers'],
    queryFn: jobsMetaAPI.getCustomers,
  });

  // Extract customers from API response - handle different response structures
  const getCustomersFromResponse = (data: any) => {
    if (!data?.data) return [];
    
    // Handle different response structures
    if (data.data.items) return data.data.items;
    if (data.data.data) return data.data.data;
    if (Array.isArray(data.data)) return data.data;
    
    return [];
  };
  
  const customers = getCustomersFromResponse(customersData);
  
  // Debug: Log customer data structure
  console.log('ProjectsForm - customersData:', customersData);
  console.log('ProjectsForm - customers:', customers);

  // Initialize form data when editing
  useEffect(() => {
    if (isEditing && selectedProject) {
      setFormData({
        name: selectedProject.name || '',
        customerId: selectedProject.customerId || '',
        isActive: selectedProject.isActive ?? true
      });
    } else {
      // Reset form for creating
      setFormData({
        name: '',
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
        <Label htmlFor="project-customer" className="text-sm font-medium">
          Customer *
        </Label>
        <Select
          value={formData.customerId}
          onValueChange={(value) => handleInputChange('customerId', value)}
          required
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select a customer" />
          </SelectTrigger>
          <SelectContent>
            {customers && customers.length > 0 ? (
              customers.map((customer: any) => (
                <SelectItem key={customer.id} value={customer.id}>
                  {customer.name}
                </SelectItem>
              ))
            ) : (
              <SelectItem value="no-customers" disabled>
                No customers available
              </SelectItem>
            )}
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

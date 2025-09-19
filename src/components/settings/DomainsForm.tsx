"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

interface DomainsFormProps {
  isCreating: boolean;
  isEditing: boolean;
  selectedDomain?: any;
  onSave: (data: any) => void;
  isLoading?: boolean;
}

export default function DomainsForm({ 
  isCreating, 
  isEditing, 
  selectedDomain, 
  onSave, 
  isLoading = false 
}: DomainsFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true
  });

  // Initialize form data when editing
  useEffect(() => {
    if (isEditing && selectedDomain) {
      setFormData({
        name: selectedDomain.name || '',
        description: selectedDomain.description || '',
        isActive: selectedDomain.isActive ?? true
      });
    } else {
      // Reset form for creating
      setFormData({
        name: '',
        description: '',
        isActive: true
      });
    }
  }, [isEditing, selectedDomain]);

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
        <Label htmlFor="domain-name" className="text-sm font-medium">
          Domain Name *
        </Label>
        <Input
          id="domain-name"
          type="text"
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          placeholder="Enter domain name"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="domain-description" className="text-sm font-medium">
          Description
        </Label>
        <Textarea
          id="domain-description"
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          placeholder="Enter domain description"
          rows={3}
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="domain-active"
          checked={formData.isActive}
          onCheckedChange={(checked) => handleInputChange('isActive', checked)}
        />
        <Label htmlFor="domain-active" className="text-sm font-medium">
          Active
        </Label>
      </div>

      <div className="flex justify-end pt-4">
        <Button 
          type="submit" 
          disabled={isLoading || !formData.name.trim()}
          className="bg-[#0d9488] hover:bg-[#0f766e] text-white"
        >
          {isLoading ? 'Saving...' : (isEditing ? 'Update Domain' : 'Create Domain')}
        </Button>
      </div>
    </form>
  );
}

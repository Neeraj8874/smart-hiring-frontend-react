"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface CustomersFormProps {
  isCreating: boolean;
  isEditing: boolean;
  selectedCustomer?: any;
  onSave: (data: any) => void;
  isLoading?: boolean;
}

export default function CustomersForm({ 
  isCreating, 
  isEditing, 
  selectedCustomer, 
  onSave, 
  isLoading = false 
}: CustomersFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    isActive: true
  });

  // Initialize form data when editing
  useEffect(() => {
    if (isEditing && selectedCustomer) {
      setFormData({
        name: selectedCustomer.name || '',
        isActive: selectedCustomer.isActive ?? true
      });
    } else {
      // Reset form for creating
      setFormData({
        name: '',
        isActive: true
      });
    }
  }, [isEditing, selectedCustomer]);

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
        <Label htmlFor="customer-name" className="text-sm font-medium">
          Customer Name *
        </Label>
        <Input
          id="customer-name"
          type="text"
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          placeholder="Enter customer name"
          required
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="customer-active"
          checked={formData.isActive}
          onCheckedChange={(checked) => handleInputChange('isActive', checked)}
        />
        <Label htmlFor="customer-active" className="text-sm font-medium">
          Active
        </Label>
      </div>

      <div className="flex justify-end pt-4">
        <Button 
          type="submit" 
          disabled={isLoading || !formData.name.trim()}
          className="bg-[#0d9488] hover:bg-[#0f766e] text-white"
        >
          {isLoading ? 'Saving...' : (isEditing ? 'Update Customer' : 'Create Customer')}
        </Button>
      </div>
    </form>
  );
}

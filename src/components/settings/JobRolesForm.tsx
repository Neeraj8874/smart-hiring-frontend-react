"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Loader2, Save } from "lucide-react";

interface JobRolesFormProps {
  isCreating: boolean;
  isEditing: boolean;
  selectedJobRole: any;
  onSave: (data: any) => void;
  isLoading: boolean;
}

interface JobRoleFormData {
  name: string;
  description: string;
  isActive: boolean;
}

export default function JobRolesForm({
  isCreating,
  isEditing,
  selectedJobRole,
  onSave,
  isLoading
}: JobRolesFormProps) {
  const [jobRoleForm, setJobRoleForm] = useState<JobRoleFormData>({
    name: '',
    description: '',
    isActive: true
  });

  // Initialize form when editing or creating
  useEffect(() => {
    if (isEditing && selectedJobRole) {
      // Initialize form for editing with existing job role data
      setJobRoleForm({
        name: selectedJobRole.name || '',
        description: selectedJobRole.description || '',
        isActive: selectedJobRole.isActive ?? true
      });
    } else if (isCreating) {
      // Initialize form for creating new job role
      setJobRoleForm({ 
        name: '', 
        description: '',
        isActive: true 
      });
    } else {
      // Reset form when neither creating nor editing
      setJobRoleForm({ 
        name: '', 
        description: '',
        isActive: true 
      });
    }
  }, [isCreating, isEditing, selectedJobRole]);

  const handleSave = () => {
    onSave(jobRoleForm);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="jobrole-name" className="text-sm font-medium text-gray-700">Job Role Name *</Label>
        <Input
          id="jobrole-name"
          value={jobRoleForm.name}
          onChange={(e) => setJobRoleForm({ ...jobRoleForm, name: e.target.value })}
          placeholder="Enter job role name"
          className="h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] w-full"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="jobrole-description" className="text-sm font-medium text-gray-700">Description</Label>
        <Textarea
          id="jobrole-description"
          value={jobRoleForm.description}
          onChange={(e) => setJobRoleForm({ ...jobRoleForm, description: e.target.value })}
          placeholder="Enter job role description"
          className="min-h-[60px] resize-none px-3 py-2 text-sm w-full"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="jobrole-isActive" className="text-sm font-medium text-gray-700">Active Status</Label>
        <div className="flex items-center space-x-2">
          <Switch
            id="jobrole-isActive"
            checked={jobRoleForm.isActive}
            onCheckedChange={(checked) => setJobRoleForm({ ...jobRoleForm, isActive: checked })}
          />
          <Label htmlFor="jobrole-isActive" className="text-sm text-gray-600">
            {jobRoleForm.isActive ? 'Active' : 'Inactive'}
          </Label>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-200">
        <Button
          className="bg-[#0d9488] hover:bg-[#0d9488]/90 h-10 px-6 text-sm font-medium"
          onClick={handleSave}
          disabled={isLoading || !jobRoleForm.name}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          {isCreating ? 'Create Job Role' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}

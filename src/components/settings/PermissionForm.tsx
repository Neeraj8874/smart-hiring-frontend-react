"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Loader2, Save } from "lucide-react";
import { adminAPI } from "@/lib/api-services";

interface PermissionFormProps {
  isCreating: boolean;
  isEditing: boolean;
  selectedPermission: any;
  onSave: (data: any) => void;
  isLoading: boolean;
}

interface PermissionFormData {
  name: string;
  resourceId: string;
  description: string;
  isActive: boolean;
}

export default function PermissionForm({
  isCreating,
  isEditing,
  selectedPermission,
  onSave,
  isLoading
}: PermissionFormProps) {
  const [permissionForm, setPermissionForm] = useState<PermissionFormData>({
    name: '',
    resourceId: '',
    description: '',
    isActive: true
  });

  // Fetch resources data
  const { data: resourcesData, isLoading: resourcesLoading, error: resourcesError } = useQuery({
    queryKey: ['resources'],
    queryFn: adminAPI.getResources,
    enabled: isCreating || isEditing,
  });

  // Initialize form when editing or creating
  useEffect(() => {
    if (isEditing && selectedPermission) {
      // Initialize form for editing with existing permission data
      setPermissionForm({
        name: selectedPermission.name || '',
        resourceId: selectedPermission.resource?.id || selectedPermission.resourceId || '',
        description: selectedPermission.description || '',
        isActive: selectedPermission.isActive ?? true
      });
    } else if (isCreating) {
      // Initialize form for creating new permission
      setPermissionForm({ 
        name: '', 
        resourceId: '', 
        description: '',
        isActive: true
      });
    } else {
      // Reset form when neither creating nor editing
      setPermissionForm({ 
        name: '', 
        resourceId: '', 
        description: '',
        isActive: true
      });
    }
  }, [isCreating, isEditing, selectedPermission]);

  const handleSave = () => {
    onSave(permissionForm);
  };

  // Get resources array with proper fallback
  const resources = Array.isArray(resourcesData)
    ? resourcesData
    : Array.isArray(resourcesData?.data?.data)
      ? resourcesData.data.data
      : Array.isArray(resourcesData?.data)
        ? resourcesData.data
        : [];

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="permission-name" className="text-sm font-medium text-gray-700">Permission Name *</Label>
        <Input
          id="permission-name"
          value={permissionForm.name}
          onChange={(e) => setPermissionForm({ ...permissionForm, name: e.target.value })}
          placeholder="Enter permission name"
          className="h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] w-full"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="permission-resource" className="text-sm font-medium text-gray-700">Resource *</Label>
        <Select
          value={permissionForm.resourceId}
          onValueChange={(value) => setPermissionForm({ ...permissionForm, resourceId: value })}
        >
          <SelectTrigger className="h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] w-full">
            <SelectValue placeholder="Select a resource" />
          </SelectTrigger>
          <SelectContent className="max-h-[200px] z-[9999]" position="popper">
            {resources.map((resource: any) => (
              <SelectItem key={resource.id} value={resource.id}>
                {resource.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="permission-description" className="text-sm font-medium text-gray-700">Description</Label>
        <Textarea
          id="permission-description"
          value={permissionForm.description}
          onChange={(e) => setPermissionForm({ ...permissionForm, description: e.target.value })}
          placeholder="Enter permission description"
          className="min-h-[60px] resize-none px-3 py-2 text-sm w-full"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="permission-isActive" className="text-sm font-medium text-gray-700">Active Status</Label>
        <div className="flex items-center space-x-2">
          <Switch
            id="permission-isActive"
            checked={permissionForm.isActive}
            onCheckedChange={(checked) => setPermissionForm({ ...permissionForm, isActive: checked })}
          />
          <Label htmlFor="permission-isActive" className="text-sm text-gray-600">
            {permissionForm.isActive ? 'Active' : 'Inactive'}
          </Label>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-200">
        <Button
          className="bg-[#0d9488] hover:bg-[#0d9488]/90 h-10 px-6 text-sm font-medium"
          onClick={handleSave}
          disabled={isLoading || !permissionForm.name || !permissionForm.resourceId}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          {isCreating ? 'Create Permission' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}

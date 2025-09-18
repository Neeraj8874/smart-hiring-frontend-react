"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Loader2, Save } from "lucide-react";

interface ResourceFormProps {
  isCreating: boolean;
  isEditing: boolean;
  selectedResource: any;
  onSave: (data: any) => void;
  isLoading: boolean;
}

interface ResourceFormData {
  name: string;
  description: string;
  isActive: boolean;
}

export default function ResourceForm({
  isCreating,
  isEditing,
  selectedResource,
  onSave,
  isLoading
}: ResourceFormProps) {
  const [resourceForm, setResourceForm] = useState<ResourceFormData>({
    name: '',
    description: '',
    isActive: true
  });

  // Initialize form when editing
  useEffect(() => {
    if (isEditing && selectedResource) {
      console.log('Initializing resource form for editing:', selectedResource);
      setResourceForm({
        name: selectedResource.name || '',
        description: selectedResource.description || '',
        isActive: selectedResource.isActive ?? true
      });
    } else if (isCreating) {
      console.log('Initializing resource form for creating');
      setResourceForm({ name: '', description: '', isActive: true });
    }
  }, [isCreating, isEditing, selectedResource]);

  const handleSave = () => {
    onSave(resourceForm);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="resource-name" className="text-sm font-medium text-gray-700">Resource Name *</Label>
        <Input
          id="resource-name"
          value={resourceForm.name}
          onChange={(e) => setResourceForm({ ...resourceForm, name: e.target.value })}
          placeholder="Enter resource name"
          className="h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] w-full"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="resource-description" className="text-sm font-medium text-gray-700">Description</Label>
        <Textarea
          id="resource-description"
          value={resourceForm.description}
          onChange={(e) => setResourceForm({ ...resourceForm, description: e.target.value })}
          placeholder="Enter resource description"
          className="min-h-[60px] resize-none px-3 py-2 text-sm w-full"
        />
      </div>
      
      {/* Active Status - Show for both create and edit */}
      <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
        <Switch
          id="resource-isActive"
          checked={resourceForm.isActive}
          onCheckedChange={(checked) => setResourceForm({ ...resourceForm, isActive: checked })}
        />
        <Label htmlFor="resource-isActive" className="text-sm font-medium text-gray-700">Active</Label>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-200">
        <Button
          className="bg-[#0d9488] hover:bg-[#0d9488]/90 h-10 px-6 text-sm font-medium"
          onClick={handleSave}
          disabled={isLoading || !resourceForm.name}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          {isCreating ? 'Create Resource' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}

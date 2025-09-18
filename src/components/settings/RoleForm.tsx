"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Loader2, Save } from "lucide-react";

interface RoleFormProps {
  isCreating: boolean;
  isEditing: boolean;
  selectedRole: any;
  onSave: (data: any) => void;
  isLoading: boolean;
}

interface RoleFormData {
  name: string;
  isActive: boolean;
}

export default function RoleForm({
  isCreating,
  isEditing,
  selectedRole,
  onSave,
  isLoading
}: RoleFormProps) {
  const [roleForm, setRoleForm] = useState<RoleFormData>({
    name: '',
    isActive: true
  });

  // Initialize form when editing or creating
  useEffect(() => {
    if (isEditing && selectedRole) {
      // Initialize form for editing with existing role data
      setRoleForm({
        name: selectedRole.name || '',
        isActive: selectedRole.isActive ?? true
      });
    } else if (isCreating) {
      // Initialize form for creating new role
      setRoleForm({ 
        name: '', 
        isActive: true 
      });
    } else {
      // Reset form when neither creating nor editing
      setRoleForm({ 
        name: '', 
        isActive: true 
      });
    }
  }, [isCreating, isEditing, selectedRole]);

  const handleSave = () => {
    onSave(roleForm);
  };

  return (
    <div className="space-y-4">

      <div className="space-y-2">
        <Label htmlFor="role-name" className="text-sm font-medium text-gray-700">Role Name *</Label>
        <Input
          id="role-name"
          value={roleForm.name}
          onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
          placeholder="Enter role name"
          className="h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] w-full"
          required
        />
      </div>
      
      {/* Active Status - Show for both create and edit */}
      <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
        <Switch
          id="role-isActive"
          checked={roleForm.isActive}
          onCheckedChange={(checked) => setRoleForm({ ...roleForm, isActive: checked })}
        />
        <Label htmlFor="role-isActive" className="text-sm font-medium text-gray-700">Active</Label>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-200">
        <Button
          className="bg-[#0d9488] hover:bg-[#0d9488]/90 h-10 px-6 text-sm font-medium"
          onClick={handleSave}
          disabled={isLoading || !roleForm.name}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          {isCreating ? 'Create Role' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}

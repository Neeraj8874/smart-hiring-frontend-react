"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Save } from "lucide-react";
import { adminAPI } from "@/lib/api-services";

interface UserFormProps {
  isCreating: boolean;
  isEditing: boolean;
  selectedUser: any;
  onSave: (data: any) => void;
  isLoading: boolean;
}

interface UserFormData {
  name: string;
  email: string;
  password: string;
  roleIds: string[];
  isActive: boolean;
}

export default function UserForm({
  isCreating,
  isEditing,
  selectedUser,
  onSave,
  isLoading
}: UserFormProps) {
  const [userForm, setUserForm] = useState<UserFormData>({
    name: '',
    email: '',
    password: '',
    roleIds: [],
    isActive: true
  });


  // Fetch roles data
  const { data: rolesData, isLoading: rolesLoading, error: rolesError } = useQuery({
    queryKey: ['settings', 'roles'],
    queryFn: () => adminAPI.getRoles(),
    enabled: true, // Always fetch roles data
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Initialize form when editing or creating
  useEffect(() => {
    if (isEditing && selectedUser) {
      // Initialize form for editing with existing user data
      const roleIds = selectedUser.userRoles?.map((userRole: any) => userRole.role?.id).filter(Boolean) || [];
      setUserForm({
        name: selectedUser.name || '',
        email: selectedUser.email || '',
        password: '', // Always start with empty password for security
        roleIds: roleIds,
        isActive: selectedUser.isActive ?? true
      });
    } else if (isCreating) {
      // Initialize form for creating new user
      setUserForm({ 
        name: '', 
        email: '', 
        password: '', 
        roleIds: [], 
        isActive: true 
      });
    } else {
      // Reset form when neither creating nor editing
      setUserForm({ 
        name: '', 
        email: '', 
        password: '', 
        roleIds: [], 
        isActive: true 
      });
    }
  }, [isCreating, isEditing, selectedUser]);

  const handleSave = () => {
    const data = { ...userForm };
    // Remove empty password for updates
    if (isEditing && !data.password) {
      const { password, ...dataWithoutPassword } = data;
      onSave(dataWithoutPassword);
    } else {
      onSave(data);
    }
  };


  // Get roles array with proper fallback
  const roles = rolesData?.data?.roles || [];
  
  

  return (
    <div className="space-y-4">

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="user-name" className="text-sm font-medium text-gray-700">Name *</Label>
          <Input
            id="user-name"
            value={userForm.name}
            onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
            placeholder="Enter user name"
            className="h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] w-full"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="user-email" className="text-sm font-medium text-gray-700">Email *</Label>
          <Input
            id="user-email"
            type="email"
            value={userForm.email}
            onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
            placeholder="Enter email address"
            className="h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] w-full"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="user-password" className="text-sm font-medium text-gray-700">
          {isCreating ? 'Password *' : 'New Password (leave blank to keep current)'}
        </Label>
        <Input
          id="user-password"
          type="password"
          value={userForm.password}
          onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
          placeholder="Enter password"
          className="h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] w-full"
          required={isCreating}
        />
      </div>
      
      <div className="space-y-2">
        <Label className="text-sm font-medium text-gray-700">Roles</Label>
        <div className="flex gap-2">
          <Select
            value=""
            onValueChange={(value) => {
              if (value && !userForm.roleIds.includes(value)) {
                setUserForm(prev => ({
                  ...prev,
                  roleIds: [...prev.roleIds, value]
                }));
              }
            }}
          >
            <SelectTrigger className="flex-1 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
              <SelectValue placeholder="Select roles..." />
            </SelectTrigger>
            <SelectContent className="max-h-[200px] z-[9999]" position="popper">
              {roles.map((role: any) => (
                <SelectItem key={role.id} value={role.id}>
                  {role.name} ({role.key})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {userForm.roleIds.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {userForm.roleIds.map((roleId, index) => {
              const role = roles.find((r: any) => r.id === roleId);
              return (
                <Badge
                  key={index}
                  variant="secondary"
                  className="px-3 py-1"
                  style={{
                    backgroundColor: '#0d9488',
                    color: 'white',
                    borderColor: '#0d9488'
                  }}
                >
                  {role?.name || roleId}
                  <button
                    type="button"
                    onClick={() => {
                      const newRoleIds = userForm.roleIds.filter((_, i) => i !== index);
                      setUserForm(prev => ({
                        ...prev,
                        roleIds: newRoleIds
                      }));
                    }}
                    className="ml-2 text-white hover:text-red-200"
                  >
                    ×
                  </button>
                </Badge>
              );
            })}
          </div>
        )}
      </div>
      
      {/* Active Status - Show for both create and edit */}
      <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
        <Switch
          id="user-isActive"
          checked={userForm.isActive}
          onCheckedChange={(checked) => setUserForm({ ...userForm, isActive: checked })}
        />
        <Label htmlFor="user-isActive" className="text-sm font-medium text-gray-700">Active</Label>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-200">
        <Button
          className="bg-[#0d9488] hover:bg-[#0d9488]/90 h-10 px-6 text-sm font-medium"
          onClick={handleSave}
          disabled={isLoading || !userForm.name || !userForm.email || (isCreating && !userForm.password)}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          {isCreating ? 'Create User' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}

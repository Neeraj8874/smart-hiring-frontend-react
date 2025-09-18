"use client";
import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
// Additional Shadcn/ui imports for user form
import { Switch } from "@/components/ui/switch";
import {
  Users,
  UserCheck,
  Key,
  FileText,
  Briefcase,
  Building,
  Code,
  MapPin,
  GraduationCap,
  Globe,
  Star,
  Zap,
  Award,
  Heart,
  Edit,
  Trash2,
  Plus,
  X,
  Save,
  Loader2,
  Check,
  ChevronsUpDown
} from "lucide-react";
import { jobsMetaAPI, adminAPI } from "@/lib/api-services";
import { useNotify } from "../ui/NotificationProvider";
import ConfirmationMessageToast from "../ui/confirmationMessageToast";

// Icon mapping for different sections
const sectionIcons: Record<string, any> = {
  // User Management
  'users': Users,
  'roles': UserCheck,
  'permissions': Key,
  'resources': FileText,
  // Meta Data Management
  'job-roles': Briefcase,
  'customers': Building,
  'projects': Code,
  'countries': MapPin,
  'job-types': Briefcase,
  'employment-types': Users,
  'departments': Building,
  'domains': Globe,
  'skills': Star,
  'skill-levels': Zap,
  'benefits-perks': Heart,
  'qualifications': GraduationCap,
  'seniority-levels': Award,
};

// API mapping for different sections
const apiMapping: Record<string, () => Promise<any>> = {
  // User Management APIs
  'users': () => adminAPI.getAllUsers(),
  'roles': () => adminAPI.getRoles(),
  'permissions': () => adminAPI.getPermissions(),
  'resources': () => adminAPI.getResources(),
  // Meta Data APIs
  'job-roles': () => jobsMetaAPI.getJobRoles(),
  'customers': () => jobsMetaAPI.getCustomers(),
  'projects': () => jobsMetaAPI.getProjects(),
  'countries': () => jobsMetaAPI.getCountries(),
  'job-types': () => jobsMetaAPI.getJobTypes(),
  'employment-types': () => jobsMetaAPI.getEmploymentTypes(),
  'departments': () => jobsMetaAPI.getDepartments(),
  'domains': () => jobsMetaAPI.getDomains(),
  'skills': () => jobsMetaAPI.getSkills(),
  'skill-levels': () => jobsMetaAPI.getSkillLevels(),
  'benefits-perks': () => jobsMetaAPI.getBenefitsPerks(),
  'qualifications': () => jobsMetaAPI.getQualifications(),
  'seniority-levels': () => jobsMetaAPI.getSeniorityLevels(),
};

// CRUD API mapping for create, update, delete operations
export const crudApiMapping: Record<string, {
  create: (data: any) => Promise<any>;
  update: (id: string, data: any) => Promise<any>;
  delete: (id: string) => Promise<any>;
}> = {
  // User Management CRUD
  'users': {
    create: (data) => adminAPI.createUser(data),
    update: (id, data) => adminAPI.updateUser(id, data),
    delete: (id) => adminAPI.deleteUser(id),
  },
  'roles': {
    create: (data) => adminAPI.createRole(data),
    update: (id, data) => adminAPI.updateRole(id, data),
    delete: (id) => adminAPI.deleteRole(id),
  },
  'permissions': {
    create: (data) => adminAPI.createPermission(data),
    update: (id, data) => adminAPI.updatePermission(id, data),
    delete: (id) => adminAPI.deletePermission(id),
  },
  'resources': {
    create: (data) => adminAPI.createResource(data),
    update: (id, data) => adminAPI.updateResource(id, data),
    delete: (id) => adminAPI.deleteResource(id),
  },
  // Meta Data CRUD
  'job-roles': {
    create: (data) => jobsMetaAPI.createJobRole(data),
    update: (id, data) => jobsMetaAPI.updateJobRole(id, data),
    delete: (id) => jobsMetaAPI.deleteJobRole(id),
  },
  'customers': {
    create: (data) => jobsMetaAPI.createCustomer(data),
    update: (id, data) => jobsMetaAPI.updateCustomer(id, data),
    delete: (id) => jobsMetaAPI.deleteCustomer(id),
  },
  'projects': {
    create: (data) => jobsMetaAPI.createProject(data),
    update: (id, data) => jobsMetaAPI.updateProject(id, data),
    delete: (id) => jobsMetaAPI.deleteProject(id),
  },
  'countries': {
    create: (data) => jobsMetaAPI.createCountry(data),
    update: (id, data) => jobsMetaAPI.updateCountry(id, data),
    delete: (id) => jobsMetaAPI.deleteCountry(id),
  },
  'job-types': {
    create: (data) => jobsMetaAPI.createJobType(data),
    update: (id, data) => jobsMetaAPI.updateJobType(id, data),
    delete: (id) => jobsMetaAPI.deleteJobType(id),
  },
  'employment-types': {
    create: (data) => jobsMetaAPI.createEmploymentType(data),
    update: (id, data) => jobsMetaAPI.updateEmploymentType(id, data),
    delete: (id) => jobsMetaAPI.deleteEmploymentType(id),
  },
  // Note: departments and domains don't have CRUD operations in the API
  'skills': {
    create: (data) => jobsMetaAPI.createSkill(data),
    update: (id, data) => jobsMetaAPI.updateSkill(id, data),
    delete: (id) => jobsMetaAPI.deleteSkill(id),
  },
  'skill-levels': {
    create: (data) => jobsMetaAPI.createSkillLevel(data),
    update: (id, data) => jobsMetaAPI.updateSkillLevel(id, data),
    delete: (id) => jobsMetaAPI.deleteSkillLevel(id),
  },
  // Note: benefits-perks doesn't have CRUD operations in the API
  'qualifications': {
    create: (data) => jobsMetaAPI.createQualification(data),
    update: (id, data) => jobsMetaAPI.updateQualification(id, data),
    delete: (id) => jobsMetaAPI.deleteQualification(id),
  },
  // Note: seniority-levels doesn't have CRUD operations in the API
};

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  section: string;
  sectionTitle: string;
  sectionDescription: string;
  type: 'user' | 'metadata';
  isCreating?: boolean;
  isEditing?: boolean;
  selectedItem?: any;
}

export default function SettingsDrawer({
  isOpen,
  onClose,
  section,
  sectionTitle,
  sectionDescription,
  type,
  isCreating: propIsCreating = false,
  isEditing: propIsEditing = false,
  selectedItem: propSelectedItem = null
}: SettingsDrawerProps) {
  const [isEditing, setIsEditing] = useState(propIsEditing);
  const [isCreating, setIsCreating] = useState(propIsCreating);
  const [selectedItem, setSelectedItem] = useState<any>(propSelectedItem);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<any>(null);
  const queryClient = useQueryClient();
  const { notify } = useNotify();

  // User form state (similar to Admin screen)
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    password: '',
    roleIds: [] as string[],
    isActive: true
  });

  // Roles popover state
  const [rolesPopoverOpen, setRolesPopoverOpen] = useState(false);

 

  // Reset states when drawer closes or props change
  useEffect(() => {
    if (!isOpen) {
      setIsEditing(false);
      setIsCreating(false);
      setSelectedItem(null);
      setSelectedRoles([]);
      setShowConfirmation(false);
      setItemToDelete(null);
      setUserForm({ name: '', email: '', password: '', roleIds: [], isActive: true });
      setRolesPopoverOpen(false);
    } else {
      // Update states when props change
      setIsEditing(propIsEditing);
      setIsCreating(propIsCreating);
      setSelectedItem(propSelectedItem);
      
      // Initialize user form when editing
      if (propIsEditing && propSelectedItem && section === 'users') {
        const roleIds = propSelectedItem.userRoles?.map((userRole: any) => userRole.role?.id).filter(Boolean) || [];
        setUserForm({
          name: propSelectedItem.name || '',
          email: propSelectedItem.email || '',
          password: '',
          roleIds: roleIds,
          isActive: propSelectedItem.isActive ?? true
        });
      } else if (propIsCreating && section === 'users') {
        setUserForm({ name: '', email: '', password: '', roleIds: [], isActive: true });
      }
    }
  }, [isOpen, propIsEditing, propIsCreating, propSelectedItem, section]);

  // Fetch data based on section
  const { data, isLoading, error } = useQuery({
    queryKey: [section],
    queryFn: apiMapping[section] || (() => Promise.resolve({ data: { items: [] } })),
    enabled: isOpen && !!apiMapping[section],
  });

  // Fetch roles data for user management
  const { data: rolesData, isLoading: rolesLoading, error: rolesError } = useQuery({
    queryKey: ['roles'],
    queryFn: adminAPI.getRoles,
    enabled: isOpen && section === 'users',
  });

  // Debug logging for roles data
  console.log('Roles Debug:', {
    rolesData,
    rolesLoading,
    rolesError,
    section,
    isOpen,
    rolesArray: rolesData?.data?.roles
  });

  // Fetch resources data for permissions
  const { data: resourcesData, isLoading: resourcesLoading, error: resourcesError } = useQuery({
    queryKey: ['resources'],
    queryFn: adminAPI.getResources,
    enabled: isOpen && section === 'permissions',
  });

  // Debug roles data
  useEffect(() => {
    if (section === 'users' && rolesData) {
      console.log('Roles API Response:', rolesData);
      console.log('Available roles:', (rolesData as any)?.data?.roles);
      console.log('Current selected roleIds:', userForm.roleIds);
    }
  }, [rolesData, section, userForm.roleIds]);


  // Mutation hooks for CRUD operations
  const createMutation = useMutation({
    mutationFn: (data: any) => {
      const crudApi = crudApiMapping[section];
      if (!crudApi) throw new Error(`No CRUD API found for section: ${section}`);
      return crudApi.create(data);
    },
    onSuccess: () => {
      notify(data?.message, "success");
      queryClient.invalidateQueries({ queryKey: [section] });
      setIsCreating(false);
      setSelectedItem(null);
    },
    onError: (error: any) => {
      console.error('Create error:', error);
      notify(error.message || "Failed to create item", "error");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => {
      const crudApi = crudApiMapping[section];
      if (!crudApi) throw new Error(`No CRUD API found for section: ${section}`);
      return crudApi.update(id, data);
    },
    onSuccess: (data: any) => {
      notify(data?.message, "success");
      queryClient.invalidateQueries({ queryKey: [section] });
      setIsEditing(false);
      setSelectedItem(null);
    },
    onError: (error: any) => {
      console.error('Update error:', error);
      notify(error?.message || "Failed to update item", "error");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => {
      const crudApi = crudApiMapping[section];
      if (!crudApi) throw new Error(`No CRUD API found for section: ${section}`);
      return crudApi.delete(id);
    },
    onSuccess: (data: any) => {
      notify(data.message || "Item deleted successfully", "success");
      queryClient.invalidateQueries({ queryKey: [section] });
      setShowConfirmation(false);
      setItemToDelete(null);
    },
    onError: (error: any) => {
      notify(error.message || "Failed to delete item", "error");
      console.error('Delete error:', error);
      setShowConfirmation(false);
      setItemToDelete(null);
    },
  });

  // Extract items from API response - handle different response structures
  const getItemsFromResponse = (response: any) => {
    if (!response?.data) return [];
    // Handle different response structures
    if (response.data.users) return response.data.users; // Users API
    if (response.data.roles) return response.data.roles; // Roles API
    if (response.data.permissions) return response.data.permissions; // Permissions API
    if (response.data.data) return response.data.data; // Resources API
    if (response.data.items) return response.data.items; // Meta data APIs
    if (Array.isArray(response.data)) return response.data; // Direct array response
    return [];
  };

  const items = getItemsFromResponse(data);

  // Helper function to get role names (similar to Admin screen)
  const getRoleNames = (roleIds: string[] | undefined) => {
    if (!Array.isArray(roleIds)) {
      return [];
    }
    if (!Array.isArray(rolesData?.data?.roles)) {
      return roleIds.map(() => 'Unknown Role');
    }

    const roleNames = roleIds.map(id => {
      const role = rolesData.data.roles.find((role: any) => role.id === id);
      return role?.name || 'Unknown Role';
    });

    return roleNames;
  };

  const handleEditItem = (item: any) => {
    setSelectedItem(item);
    setIsEditing(true);
    setIsCreating(false);
    setItemToDelete(null);
    // Set selected roles for editing
    if (section === 'users' && item.userRoles) {
      setSelectedRoles(item.userRoles.map((role: any) => role.roleId || role.id));
    } else {
      setSelectedRoles([]);
    }
  };

  const handleCreateItem = () => {
    setSelectedItem(null);
    setIsEditing(false);
    setIsCreating(true);
    setSelectedRoles([]);
    setItemToDelete(null);
  };

  const handleDeleteClick = (item: any) => {
    setItemToDelete(item);
    setShowConfirmation(true);
  };

  const handleDeleteConfirm = () => {
    if (itemToDelete) {
      deleteMutation.mutate(itemToDelete.id);
    }
  };

  const handleSave = () => {
    if (section === 'users') {
      // Use userForm state for users (similar to Admin screen)
      const data: any = { ...userForm };
      // Remove empty password for updates
      if (isEditing && !data.password) {
        delete data.password;
      }
      if (isCreating) {
        createMutation.mutate(data);
      } else if (isEditing && selectedItem) {
        updateMutation.mutate({ id: selectedItem.id, data });
      }
    } else {
      // Collect form data for other sections
      const formData = new FormData(document.getElementById('settings-form') as HTMLFormElement);
      const data: any = {};
      // Get basic fields
      data.name = formData.get('name') as string;
      data.description = formData.get('description') as string;
      // Get section-specific fields
      if (section === 'permissions') {
        data.key = formData.get('email') as string; // Using email field for key
        data.resourceId = formData.get('resourceId') as string;
      } else if (section === 'countries') {
        data.code = formData.get('code') as string;
        data.currency = formData.get('currency') as string;
      } else if (section === 'skills') {
        data.type = formData.get('type') as string;
      }
      // Get status
      const status = formData.get('status') as string;
      if (status === 'inactive') {
        data.isActive = false;
      } else {
        data.isActive = true;
      }
      if (isCreating) {
        createMutation.mutate(data);
      } else if (isEditing && selectedItem) {
        updateMutation.mutate({ id: selectedItem.id, data });
      }
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setIsCreating(false);
    setSelectedItem(null);
    setSelectedRoles([]);
    setShowConfirmation(false);
    setItemToDelete(null);
  };

  // Handle confirmation dialog close
  const handleConfirmationClose = useCallback(() => {
    setShowConfirmation(false);
    setItemToDelete(null);
  }, []);

  const IconComponent = sectionIcons[section] || FileText;

  return (
    <Sheet open={isOpen} onOpenChange={onClose} >
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto z-100">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <IconComponent className="h-5 w-5" />
            {sectionTitle}
          </SheetTitle>
          <SheetDescription>
            {sectionDescription}
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6 space-y-6">

          {/* Create/Edit Form */}
          <>
            {/* Back to List Button */}

            <Card className="border border-gray-200 shadow-sm">
              <CardHeader className="pb-4 px-6 pt-6">
                <CardTitle className="text-lg font-semibold text-gray-900">
                  {isCreating ? 'Create New' : isEditing ? 'Edit' : 'Create New'} {sectionTitle}
                </CardTitle>
                <CardDescription className="text-gray-600 text-sm">
                  {isCreating ? 'Add a new item to the system' : isEditing ? 'Update the selected item' : 'Add a new item to the system'}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                {section === 'users' ? (
                  // User form using Shadcn/ui components with compact styling
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name" className="text-sm font-medium text-gray-700">Name *</Label>
                        <Input
                          id="name"
                          value={userForm.name}
                          onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                          placeholder="Enter user name"
                          className="h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] w-full"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-sm font-medium text-gray-700">Email *</Label>
                        <Input
                          id="email"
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
                      <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                        {isCreating ? 'Password *' : 'New Password (leave blank to keep current)'}
                      </Label>
                      <Input
                        id="password"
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
                      <Popover open={rolesPopoverOpen} onOpenChange={setRolesPopoverOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={rolesPopoverOpen}
                            className="w-full justify-between h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] hover:bg-gray-50"
                          >
                            {userForm.roleIds.length > 0 
                              ? `${userForm.roleIds.length} role${userForm.roleIds.length > 1 ? 's' : ''} selected`
                              : rolesLoading 
                                ? "Loading roles..."
                                : "Select roles..."
                            }
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0" align="start">
                          <Command>
                            <CommandInput placeholder="Search roles..." className="h-10" />
                            <CommandEmpty>No roles found.</CommandEmpty>
                            <CommandGroup className="max-h-60 overflow-auto">
                              {rolesLoading ? (
                                <CommandItem disabled className="py-3">
                                  <Loader2 className="mr-3 h-4 w-4 animate-spin" />
                                  Loading roles...
                                </CommandItem>
                              ) : rolesError ? (
                                <CommandItem disabled className="py-3">
                                  <span className="text-sm text-red-500">Error loading roles</span>
                                </CommandItem>
                              ) : (() => {
                                // Handle different possible data structures
                                const roles = Array.isArray(rolesData)
                                  ? rolesData
                                  : Array.isArray(rolesData?.data?.roles)
                                    ? rolesData.data.roles
                                    : Array.isArray(rolesData?.data)
                                      ? rolesData.data
                                      : [];
                                return roles.length > 0;
                              })() ? (() => {
                                // Get roles array with proper fallback
                                const roles = Array.isArray(rolesData)
                                  ? rolesData
                                  : Array.isArray(rolesData?.data?.roles)
                                    ? rolesData.data.roles
                                    : Array.isArray(rolesData?.data)
                                      ? rolesData.data
                                      : [];
                                return roles.map((role: any) => {
                                  const isSelected = userForm.roleIds.includes(role.id);
                                  return (
                                    <CommandItem
                                      key={role.id}
                                      value={role.name}
                                      onSelect={() => {
                                        if (isSelected) {
                                          setUserForm({
                                            ...userForm,
                                            roleIds: userForm.roleIds.filter(id => id !== role.id)
                                          });
                                        } else {
                                          setUserForm({
                                            ...userForm,
                                            roleIds: [...userForm.roleIds, role.id]
                                          });
                                        }
                                      }}
                                      className="py-3 cursor-pointer hover:bg-gray-50"
                                    >
                                      <Check
                                        className={`mr-3 h-4 w-4 ${
                                          isSelected ? "opacity-100 text-[#0d9488]" : "opacity-0"
                                        }`}
                                      />
                                      <span className="text-sm font-medium">{role.name}</span>
                                      <span className="text-xs text-gray-400 ml-2">({role.key})</span>
                                    </CommandItem>
                                  );
                                });
                              })() : (
                                <CommandItem disabled className="py-3">
                                  <span className="text-sm text-gray-500">No roles available</span>
                                </CommandItem>
                              )}
                            </CommandGroup>
                          </Command>
                        </PopoverContent>
                      </Popover>

                      {/* Selected Roles Display */}
                      {userForm.roleIds.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {userForm.roleIds.map((roleId) => {
                            // Get roles array with proper fallback
                            const roles = Array.isArray(rolesData)
                              ? rolesData
                              : Array.isArray(rolesData?.data?.roles)
                                ? rolesData.data.roles
                                : Array.isArray(rolesData?.data)
                                  ? rolesData.data
                                  : [];
                            const role = roles.find((r: any) => r.id === roleId);
                            return (
                              <Badge
                                key={roleId}
                                variant="secondary"
                                className="bg-[#0d9488] text-white text-sm px-3 py-1.5 rounded-full"
                              >
                                {role?.name || `Role ${roleId}`}
                                {role?.key && (
                                  <span className="ml-1 text-xs opacity-75">({role.key})</span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setUserForm({
                                    ...userForm,
                                    roleIds: userForm.roleIds.filter(id => id !== roleId)
                                  })}
                                  className="ml-2 hover:text-red-200 transition-colors"
                                >
                                  ×
                                </button>
                              </Badge>
                            );
                          })}
                        </div>
                      )}
                    </div>
                    
                    {isEditing && (
                      <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                        <Switch
                          id="isActive"
                          checked={userForm.isActive}
                          onCheckedChange={(checked) => setUserForm({ ...userForm, isActive: checked })}
                        />
                        <Label htmlFor="isActive" className="text-sm font-medium text-gray-700">Active</Label>
                      </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                      <Button 
                        variant="outline" 
                        onClick={handleCancel} 
                        className="h-10 px-6 text-sm border-gray-200 hover:bg-gray-50" 
                        type="button"
                      >
                        Cancel
                      </Button>
                      <Button
                        className="bg-[#0d9488] hover:bg-[#0d9488]/90 h-10 px-6 text-sm font-medium"
                        onClick={handleSave}
                        disabled={createMutation.isPending || updateMutation.isPending || !userForm.name || !userForm.email || (isCreating && !userForm.password)}
                      >
                        {createMutation.isPending || updateMutation.isPending ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4 mr-2" />
                        )}
                        {isCreating ? 'Create' : 'Save Changes'}
                      </Button>
                    </div>
                  </div>
                ) : (
                  // Other sections form (compact implementation)
                  <form id="settings-form" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                    {section === 'permissions' ? (
                      // Special layout for permissions
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="name" className="text-sm font-medium">
                            Permission Name *
                          </Label>
                          <Input
                            id="name"
                            name="name"
                            placeholder="Enter permission name"
                            defaultValue={selectedItem?.name || selectedItem?.title || ''}
                            className="h-10 px-3 text-sm w-full"
                            required
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="resource" className="text-sm font-medium">
                            Resource *
                          </Label>
                          <Select
                            name="resource"
                            defaultValue={selectedItem?.resource?.id || ''}
                          >
                            <SelectTrigger className="h-10 px-3 text-sm w-full">
                              <SelectValue placeholder="Select a resource" />
                            </SelectTrigger>
                            <SelectContent>
                              {resourcesLoading ? (
                                <SelectItem value="" disabled>Loading resources...</SelectItem>
                              ) : resourcesError ? (
                                <SelectItem value="" disabled>Error loading resources</SelectItem>
                              ) : (resourcesData as any)?.data?.data && (resourcesData as any).data.data.length > 0 ? (
                                (resourcesData as any).data.data.map((resource: any) => (
                                  <SelectItem key={resource.id} value={resource.id}>
                                    {resource.name}
                                  </SelectItem>
                                ))
                              ) : (
                                <SelectItem value="" disabled>No resources available</SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="description" className="text-sm font-medium">
                            Description
                          </Label>
                          <Textarea
                            id="description"
                            name="description"
                            placeholder="Enter permission description"
                            defaultValue={selectedItem?.description || ''}
                            className="min-h-[60px] resize-none px-3 py-2 text-sm w-full"
                          />
                        </div>
                      </div>
                    ) : (
                      // Default layout for other sections
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name" className="text-sm font-medium">
                            Name *
                          </Label>
                          <Input
                            id="name"
                            name="name"
                            placeholder="Enter name"
                            defaultValue={selectedItem?.name || selectedItem?.title || ''}
                            className="h-10 px-3 text-sm w-full"
                            required
                          />
                        </div>
                        {/* Show description field for non-role sections or when editing roles, but not for resources (already shown above) */}
                        {(section !== 'roles' || isEditing) && section !== 'resources' ? (
                          <div className="space-y-2">
                            <Label htmlFor="email" className="text-sm font-medium">
                              Description
                            </Label>
                            <Input
                              id="email"
                              name="email"
                              placeholder="Enter description"
                              defaultValue={selectedItem?.description || ''}
                              className="h-10 px-3 text-sm w-full"
                            />
                          </div>
                        ) : null}
                      </div>
                    )}

                    {/* Show status field only when editing */}
                    {isEditing && (
                      <div className="space-y-2">
                        <Label htmlFor="status" className="text-sm font-medium">Status</Label>
                        <Select
                          name="status"
                          defaultValue={
                            selectedItem?.isActive === false ? 'inactive' :
                              selectedItem?.status === 'inactive' ? 'inactive' :
                                'active'
                          }
                        >
                          <SelectTrigger className="h-10 px-3 text-sm w-full">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    {/* Only show description field for sections that don't already have it in the grid above */}
                    {section === 'roles' && isEditing && (
                      <div className="space-y-2">
                        <Label htmlFor="description" className="text-sm font-medium">Description</Label>
                        <Textarea
                          id="description"
                          name="description"
                          placeholder="Enter detailed description (optional)"
                          defaultValue={selectedItem?.description || ''}
                          className="min-h-[60px] resize-none px-3 py-2 text-sm w-full"
                        />
                      </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4 border-t">
                      <Button variant="outline" onClick={handleCancel} className="h-10 px-6 text-sm" type="button">
                        Cancel
                      </Button>
                      <Button
                        className="bg-[#0d9488] hover:bg-[#0d9488]/90 h-10 px-6 text-sm font-medium"
                        type="submit"
                        disabled={createMutation.isPending || updateMutation.isPending}
                      >
                        {createMutation.isPending || updateMutation.isPending ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4 mr-2" />
                        )}
                        {isCreating ? 'Create' : 'Save Changes'}
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
            </>
        </div>

        {/* Confirmation Dialog */}
        <ConfirmationMessageToast
          open={showConfirmation}
          onClose={handleConfirmationClose}
          onSubmit={() => {
            if (itemToDelete) {
              handleDeleteConfirm();
            }
          }}
          cancelButtonLabel="Cancel"
          submitButtonLabel="Delete"
          confirmationMessage="Are you sure you want to delete this item?"
          heading="Delete Item"
        />
      </SheetContent>
    </Sheet>
  );
}
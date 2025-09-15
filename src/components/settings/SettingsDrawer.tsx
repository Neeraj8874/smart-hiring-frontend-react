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
    console.log("Clicked on cancel button")
    setShowConfirmation(false);
    setItemToDelete(null);
  }, []);

  const IconComponent = sectionIcons[section] || FileText;

  return (
    <Sheet open={isOpen} onOpenChange={onClose} >
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto z-100">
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
          {/* Show data list only when not creating or editing */}
          {!isCreating && !isEditing && (
            <>
              {/* Action Buttons */}
              <div className="flex justify-start items-center">
                <Button onClick={handleCreateItem} className="bg-[#2b6cb0] hover:bg-[#2b6cb0]/90">
                  <Plus className="h-4 w-4 mr-2" />
                  Add New
                </Button>
              </div>

              {/* Loading State */}
              {isLoading && (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin mr-2" />
                  <span>Loading {sectionTitle}...</span>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="text-center py-8 text-red-500">
                  Error loading {sectionTitle}. Please try again.
                </div>
              )}

              {/* Data List */}
              {!isLoading && !error && (
                <div className="space-y-3">
                  {items.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                          <IconComponent className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <div className="text-lg font-medium">No {sectionTitle.toLowerCase()} found</div>
                        <div className="text-sm">Click "Add New" to create your first item</div>
                      </div>
                    </div>
                  ) : (
                    items.map((item: any, index: number) => (
                      <Card
                        key={item.id || index}
                        className="group hover:bg-accent/50 transition-colors duration-200 border border-border rounded-lg !py-0"
                      >
                        <CardContent className="p-3 sm:p-4">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            {/* Left side - Name, Details */}
                            <div className="flex items-start flex-1">
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-col gap-2">
                                  <div className="min-w-0">
                                    <div className="font-semibold text-base sm:text-lg truncate">
                                      {item.name || item.title || 'Unnamed'}
                                    </div>
                                    <div className="text-sm text-muted-foreground truncate">
                                      {item.email || item.key || item.description || 'No description'}
                                    </div>
                                  </div>
                                  {/* Additional Info Row */}
                                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                    <span>Created: {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'N/A'}</span>
                                    <Badge
                                      variant="default"
                                      className={`text-xs ${item.isActive === false ? 'bg-red-500' :
                                        item.status === 'inactive' ? 'bg-red-500' :
                                          'bg-green-500'
                                        }`}
                                    >
                                      {item.isActive === false ? 'Inactive' :
                                        item.status === 'inactive' ? 'Inactive' :
                                          'Active'}
                                    </Badge>
                                  </div>
                                  {/* Section-specific badges */}
                                  {section === 'users' && item.userRoles && item.userRoles.length > 0 && (
                                    <div className="flex flex-wrap gap-1">
                                      {item.userRoles.slice(0, 3).map((role: any, roleIndex: number) => (
                                        <Badge key={roleIndex} variant="secondary" className="bg-[#0d9488] text-white text-xs">
                                          {role.role?.name || role.name || 'Unknown Role'}
                                        </Badge>
                                      ))}
                                      {item.userRoles.length > 3 && (
                                        <Badge variant="outline" className="text-xs">
                                          +{item.userRoles.length - 3} more
                                        </Badge>
                                      )}
                                    </div>
                                  )}
                                  {section === 'permissions' && item.resource && (
                                    <div className="flex flex-wrap gap-1">
                                      <Badge variant="outline" className="text-xs">
                                        Resource: {item.resource.name}
                                      </Badge>
                                    </div>
                                  )}
                                  {section === 'roles' && item.rolePerms && (
                                    <div className="flex flex-wrap gap-1">
                                      <Badge variant="outline" className="text-xs">
                                        {item.rolePerms.length} permission{item.rolePerms.length !== 1 ? 's' : ''}
                                      </Badge>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                            {/* Right side - Action Buttons */}
                            <div className="flex items-center justify-center sm:justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 px-3 text-xs flex-1 sm:flex-none justify-center"
                                onClick={() => handleEditItem(item)}
                              >
                                <Edit className="h-3 w-3 mr-1" />
                                <span className="hidden sm:inline">Edit</span>
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 px-3 text-xs flex-1 sm:flex-none justify-center text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => handleDeleteClick(item)}
                              >
                                <Trash2 className="h-3 w-3 mr-1" />
                                <span className="hidden sm:inline">Delete</span>
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              )}
            </>
          )}

          {/* Create/Edit Form */}
          {(isCreating || isEditing) && (
            <>
              {/* Back to List Button */}
              <div className="flex justify-start items-center">
                <Button 
                  variant="outline" 
                  onClick={handleCancel}
                  className="flex items-center gap-2"
                >
                  <X className="h-4 w-4" />
                  Back to List
                </Button>
              </div>

            <Card className="border border-gray-200 shadow-sm">
              <CardHeader className="pb-6 px-8 pt-8">
                <CardTitle className="text-xl font-semibold text-gray-900">
                  {isCreating ? 'Create New' : 'Edit'} {sectionTitle}
                </CardTitle>
                <CardDescription className="text-gray-600 mt-1">
                  {isCreating ? 'Add a new item to the system' : 'Update the selected item'}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                {section === 'users' ? (
                  // User form using Shadcn/ui components with elegant styling
                  <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <Label htmlFor="name" className="text-sm font-semibold text-gray-700">Name *</Label>
                        <Input
                          id="name"
                          value={userForm.name}
                          onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                          placeholder="Enter user name"
                          className="h-12 px-4 text-base border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488]"
                          required
                        />
                      </div>
                      
                      <div className="space-y-3">
                        <Label htmlFor="email" className="text-sm font-semibold text-gray-700">Email *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={userForm.email}
                          onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                          placeholder="Enter email address"
                          className="h-12 px-4 text-base border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488]"
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <Label htmlFor="password" className="text-sm font-semibold text-gray-700">
                        {isCreating ? 'Password *' : 'New Password (leave blank to keep current)'}
                      </Label>
                      <Input
                        id="password"
                        type="password"
                        value={userForm.password}
                        onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                        placeholder="Enter password"
                        className="h-12 px-4 text-base border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488]"
                        required={isCreating}
                      />
                    </div>
                    
                    <div className="space-y-3">
                      <Label className="text-sm font-semibold text-gray-700">Roles</Label>
                      <Popover open={rolesPopoverOpen} onOpenChange={setRolesPopoverOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={rolesPopoverOpen}
                            className="w-full justify-between h-12 px-4 text-base border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] hover:bg-gray-50"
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
                              ) : ((rolesData as any)?.data?.roles && (rolesData as any).data.roles.length > 0) ? (
                                (rolesData as any).data.roles.map((role: any) => {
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
                                })
                              ) : (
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
                            const role = (rolesData as any)?.data?.roles?.find((r: any) => r.id === roleId);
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
                      <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                        <Switch
                          id="isActive"
                          checked={userForm.isActive}
                          onCheckedChange={(checked) => setUserForm({ ...userForm, isActive: checked })}
                        />
                        <Label htmlFor="isActive" className="text-sm font-semibold text-gray-700">Active</Label>
                      </div>
                    )}

                    <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
                      <Button 
                        variant="outline" 
                        onClick={handleCancel} 
                        className="h-12 px-8 text-base border-gray-200 hover:bg-gray-50" 
                        type="button"
                      >
                        Cancel
                      </Button>
                      <Button
                        className="bg-[#0d9488] hover:bg-[#0d9488]/90 h-12 px-8 text-base font-semibold"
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
                  // Other sections form (existing implementation)
                  <form id="settings-form" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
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
                          className="h-10"
                          required
                        />
                      </div>
                      {/* Only show description/key field for non-role sections or when editing roles */}
                      {section !== 'roles' || isEditing ? (
                        <div className="space-y-2">
                          <Label htmlFor="email" className="text-sm font-medium">
                            {section === 'permissions' ? 'Key' : 'Description'}
                          </Label>
                          <Input
                            id="email"
                            name="email"
                            placeholder={
                              section === 'permissions' ? 'Enter permission key' : 'Enter description'
                            }
                            defaultValue={selectedItem?.key || selectedItem?.description || ''}
                            className="h-10"
                            required={section === 'permissions'}
                          />
                        </div>
                      ) : null}
                    </div>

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
                          <SelectTrigger className="h-10">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    {/* Only show description field for non-role sections or when editing roles */}
                    {(section !== 'roles' || isEditing) && (
                      <div className="space-y-2">
                        <Label htmlFor="description" className="text-sm font-medium">Description</Label>
                        <Textarea
                          id="description"
                          name="description"
                          placeholder="Enter detailed description (optional)"
                          defaultValue={selectedItem?.description || ''}
                          className="min-h-[80px] resize-none"
                        />
                      </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4 border-t">
                      <Button variant="outline" onClick={handleCancel} className="h-10 px-6" type="button">
                        Cancel
                      </Button>
                      <Button
                        className="bg-[#0d9488] hover:bg-[#0d9488]/90 h-10 px-6"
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
          )}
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
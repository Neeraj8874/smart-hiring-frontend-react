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
import UserForm from "./UserForm";
import RoleForm from "./RoleForm";
import PermissionForm from "./PermissionForm";
import ResourceForm from "./ResourceForm";
import CountriesForm from "./CountriesForm";
import SkillsForm from "./SkillsForm";
import JobRolesForm from "./JobRolesForm";
import BenefitsPerksForm from "./BenefitsPerksForm";
import JobTypesForm from "./JobTypesForm";
import EmploymentTypesForm from "./EmploymentTypesForm";
import DepartmentsForm from "./DepartmentsForm";
import DomainsForm from "./DomainsForm";
import SkillLevelsForm from "./SkillLevelsForm";
import QualificationsForm from "./QualificationsForm";
import SeniorityLevelsForm from "./SeniorityLevelsForm";
import CustomersForm from "./CustomersForm";
import ProjectsForm from "./ProjectsForm";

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
  'benefits-perks': {
    create: (data) => jobsMetaAPI.createBenefitPerk(data),
    update: (id, data) => jobsMetaAPI.updateBenefitPerk(id, data),
    delete: (id) => jobsMetaAPI.deleteBenefitPerk(id),
  },
  'qualifications': {
    create: (data) => jobsMetaAPI.createQualification(data),
    update: (id, data) => jobsMetaAPI.updateQualification(id, data),
    delete: (id) => jobsMetaAPI.deleteQualification(id),
  },
  'departments': {
    create: (data) => jobsMetaAPI.createDepartment(data),
    update: (id, data) => jobsMetaAPI.updateDepartment(id, data),
    delete: (id) => jobsMetaAPI.deleteDepartment(id),
  },
  'domains': {
    create: (data) => jobsMetaAPI.createDomain(data),
    update: (id, data) => jobsMetaAPI.updateDomain(id, data),
    delete: (id) => jobsMetaAPI.deleteDomain(id),
  },
  'seniority-levels': {
    create: (data) => jobsMetaAPI.createSeniorityLevel(data),
    update: (id, data) => jobsMetaAPI.updateSeniorityLevel(id, data),
    delete: (id) => jobsMetaAPI.deleteSeniorityLevel(id),
  },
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



  // Reset states when drawer closes or props change
  useEffect(() => {
    if (!isOpen) {
      setIsEditing(false);
      setIsCreating(false);
      setSelectedItem(null);
      setSelectedRoles([]);
      setShowConfirmation(false);
      setItemToDelete(null);
    } else {
      // Update states when props change
      setIsEditing(propIsEditing);
      setIsCreating(propIsCreating);
      setSelectedItem(propSelectedItem);

    }
  }, [isOpen, propIsEditing, propIsCreating, propSelectedItem, section]);

  // Fetch data based on section
  const { data, isLoading, error } = useQuery({
    queryKey: [section],
    queryFn: apiMapping[section] || (() => Promise.resolve({ data: { items: [] } })),
    enabled: isOpen && !!apiMapping[section],
  });

  // Fetch resources data for permissions
  const { data: resourcesData, isLoading: resourcesLoading, error: resourcesError } = useQuery({
    queryKey: ['resources'],
    queryFn: adminAPI.getResources,
    enabled: isOpen && section === 'permissions',
  });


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
      onClose(); // Close the drawer after successful creation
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
      onClose(); // Close the drawer after successful update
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

  const handleSave = (data: any) => {
    if (isCreating) {
      createMutation.mutate(data);
    } else if (isEditing && selectedItem) {
      updateMutation.mutate({ id: selectedItem.id, data });
    }
  };


  // Handle confirmation dialog close
  const handleConfirmationClose = useCallback(() => {
    setShowConfirmation(false);
    setItemToDelete(null);
  }, []);

  const IconComponent = sectionIcons[section] || FileText;

  return (
    <Sheet open={isOpen} onOpenChange={onClose} >
      <SheetContent className="w-full sm:max-w-md overflow-y-auto z-100">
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
                  <UserForm
                    isCreating={isCreating}
                    isEditing={isEditing}
                    selectedUser={selectedItem}
                    onSave={handleSave}
                    isLoading={createMutation.isPending || updateMutation.isPending}
                  />
                ) : section === 'roles' ? (
                  <RoleForm
                    isCreating={isCreating}
                    isEditing={isEditing}
                    selectedRole={selectedItem}
                    onSave={handleSave}
                    isLoading={createMutation.isPending || updateMutation.isPending}
                  />
                ) : section === 'permissions' ? (
                  <PermissionForm
                    isCreating={isCreating}
                    isEditing={isEditing}
                    selectedPermission={selectedItem}
                    onSave={handleSave}
                    isLoading={createMutation.isPending || updateMutation.isPending}
                  />
          ) : section === 'resources' ? (
            <ResourceForm
              isCreating={isCreating}
              isEditing={isEditing}
              selectedResource={selectedItem}
              onSave={handleSave}
              isLoading={createMutation.isPending || updateMutation.isPending}
            />
          ) : section === 'countries' ? (
            <CountriesForm
              isCreating={isCreating}
              isEditing={isEditing}
              selectedCountry={selectedItem}
              onSave={handleSave}
              isLoading={createMutation.isPending || updateMutation.isPending}
            />
          ) : section === 'customers' ? (
            <CustomersForm
              isCreating={isCreating}
              isEditing={isEditing}
              selectedCustomer={selectedItem}
              onSave={handleSave}
              isLoading={createMutation.isPending || updateMutation.isPending}
            />
          ) : section === 'projects' ? (
            <ProjectsForm
              isCreating={isCreating}
              isEditing={isEditing}
              selectedProject={selectedItem}
              onSave={handleSave}
              isLoading={createMutation.isPending || updateMutation.isPending}
            />
          ) : section === 'skills' ? (
            <SkillsForm
              isCreating={isCreating}
              isEditing={isEditing}
              selectedSkill={selectedItem}
              onSave={handleSave}
              isLoading={createMutation.isPending || updateMutation.isPending}
            />
          ) : section === 'job-roles' ? (
            <JobRolesForm
              isCreating={isCreating}
              isEditing={isEditing}
              selectedJobRole={selectedItem}
              onSave={handleSave}
              isLoading={createMutation.isPending || updateMutation.isPending}
            />
          ) : section === 'benefits-perks' ? (
            <BenefitsPerksForm
              isCreating={isCreating}
              isEditing={isEditing}
              selectedBenefitPerk={selectedItem}
              onSave={handleSave}
              isLoading={createMutation.isPending || updateMutation.isPending}
            />
          ) : section === 'job-types' ? (
            <JobTypesForm
              isCreating={isCreating}
              isEditing={isEditing}
              selectedJobType={selectedItem}
              onSave={handleSave}
              isLoading={createMutation.isPending || updateMutation.isPending}
            />
          ) : section === 'employment-types' ? (
            <EmploymentTypesForm
              isCreating={isCreating}
              isEditing={isEditing}
              selectedEmploymentType={selectedItem}
              onSave={handleSave}
              isLoading={createMutation.isPending || updateMutation.isPending}
            />
          ) : section === 'departments' ? (
            <DepartmentsForm
              isCreating={isCreating}
              isEditing={isEditing}
              selectedDepartment={selectedItem}
              onSave={handleSave}
              isLoading={createMutation.isPending || updateMutation.isPending}
            />
          ) : section === 'domains' ? (
            <DomainsForm
              isCreating={isCreating}
              isEditing={isEditing}
              selectedDomain={selectedItem}
              onSave={handleSave}
              isLoading={createMutation.isPending || updateMutation.isPending}
            />
          ) : section === 'skill-levels' ? (
            <SkillLevelsForm
              isCreating={isCreating}
              isEditing={isEditing}
              selectedSkillLevel={selectedItem}
              onSave={handleSave}
              isLoading={createMutation.isPending || updateMutation.isPending}
            />
          ) : section === 'qualifications' ? (
            <QualificationsForm
              isCreating={isCreating}
              isEditing={isEditing}
              selectedQualification={selectedItem}
              onSave={handleSave}
              isLoading={createMutation.isPending || updateMutation.isPending}
            />
          ) : section === 'seniority-levels' ? (
            <SeniorityLevelsForm
              isCreating={isCreating}
              isEditing={isEditing}
              selectedSeniorityLevel={selectedItem}
              onSave={handleSave}
              isLoading={createMutation.isPending || updateMutation.isPending}
            />
                ) : (
                  // Other sections form (compact implementation)
                  <form id="settings-form" onSubmit={(e) => {
                    e.preventDefault();
                    // Collect form data for other sections
                    const formData = new FormData(e.currentTarget);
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
                    handleSave(data);
                  }}>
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
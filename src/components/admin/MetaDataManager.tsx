"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  Search,
  Filter,
  MoreHorizontal,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { jobsMetaAPI } from "@/lib/api-services";

interface MetaItem {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  [key: string]: any; // For additional fields
}

interface MetaDataManagerProps {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  apiEndpoint: string;
  queryKey: string;
  fields: Array<{
    key: string;
    label: string;
    type: 'text' | 'textarea' | 'switch' | 'select';
    required?: boolean;
    options?: Array<{ value: string; label: string }>;
    placeholder?: string;
    showInCreate?: boolean;
    showInEdit?: boolean;
  }>;
  additionalFields?: Array<{
    key: string;
    label: string;
    type: 'text' | 'number' | 'select';
    required?: boolean;
    options?: Array<{ value: string; label: string }>;
    showInCreate?: boolean;
    showInEdit?: boolean;
  }>;
  createFields?: Array<{
    key: string;
    label: string;
    type: 'text' | 'textarea' | 'switch' | 'select';
    required?: boolean;
    options?: Array<{ value: string; label: string }>;
    placeholder?: string;
  }>;
  editFields?: Array<{
    key: string;
    label: string;
    type: 'text' | 'textarea' | 'switch' | 'select';
    required?: boolean;
    options?: Array<{ value: string; label: string }>;
    placeholder?: string;
  }>;
}

export default function MetaDataManager({
  title,
  description,
  icon: Icon,
  apiEndpoint,
  queryKey,
  fields,
  additionalFields = [],
  createFields,
  editFields
}: MetaDataManagerProps) {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MetaItem | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(false);

  // Get the category from the endpoint
  const getCategoryFromEndpoint = (endpoint: string) => {
    const parts = endpoint.split('/');
    return parts[parts.length - 1];
  };

  const category = getCategoryFromEndpoint(apiEndpoint);

  // Helper function to get fields for create operation
  const getCreateFields = () => {
    if (createFields) return createFields;
    return fields.filter(field => field.showInCreate !== false);
  };

  // Helper function to get fields for edit operation
  const getEditFields = () => {
    if (editFields) return editFields;
    return fields.filter(field => field.showInEdit !== false);
  };

  // Helper function to get additional fields for create operation
  const getCreateAdditionalFields = () => {
    return additionalFields.filter(field => field.showInCreate !== false);
  };

  // Helper function to get additional fields for edit operation
  const getEditAdditionalFields = () => {
    return additionalFields.filter(field => field.showInEdit !== false);
  };

  // Get the appropriate API function based on category
  const getApiFunction = (category: string) => {
    const apiMap: Record<string, any> = {
      'job-roles': jobsMetaAPI.getJobRoles,
      'job-types': jobsMetaAPI.getJobTypes,
      'countries': jobsMetaAPI.getCountries,
      'customers': jobsMetaAPI.getCustomers,
      'skills': jobsMetaAPI.getSkills,
      'skill-levels': jobsMetaAPI.getSkillLevels,
      'employment-types': jobsMetaAPI.getEmploymentTypes,
      'working-conditions': jobsMetaAPI.getWorkingConditions,
      'qualifications': jobsMetaAPI.getQualifications,
      'projects': jobsMetaAPI.getProjects
    };
    return apiMap[category];
  };

  const getCreateFunction = (category: string) => {
    const createMap: Record<string, any> = {
      'job-roles': jobsMetaAPI.createJobRole,
      'job-types': jobsMetaAPI.createJobType,
      'countries': jobsMetaAPI.createCountry,
      'customers': jobsMetaAPI.createCustomer,
      'skills': jobsMetaAPI.createSkill,
      'skill-levels': jobsMetaAPI.createSkillLevel,
      'employment-types': jobsMetaAPI.createEmploymentType,
      'working-conditions': jobsMetaAPI.createWorkingCondition,
      'qualifications': jobsMetaAPI.createQualification,
      'projects': jobsMetaAPI.createProject
    };
    return createMap[category];
  };

  const getUpdateFunction = (category: string) => {
    const updateMap: Record<string, any> = {
      'job-roles': jobsMetaAPI.updateJobRole,
      'job-types': jobsMetaAPI.updateJobType,
      'countries': jobsMetaAPI.updateCountry,
      'customers': jobsMetaAPI.updateCustomer,
      'skills': jobsMetaAPI.updateSkill,
      'skill-levels': jobsMetaAPI.updateSkillLevel,
      'employment-types': jobsMetaAPI.updateEmploymentType,
      'working-conditions': jobsMetaAPI.updateWorkingCondition,
      'qualifications': jobsMetaAPI.updateQualification,
      'projects': jobsMetaAPI.updateProject
    };
    return updateMap[category];
  };

  const getDeleteFunction = (category: string) => {
    const deleteMap: Record<string, any> = {
      'job-roles': jobsMetaAPI.deleteJobRole,
      'job-types': jobsMetaAPI.deleteJobType,
      'countries': jobsMetaAPI.deleteCountry,
      'customers': jobsMetaAPI.deleteCustomer,
      'skills': jobsMetaAPI.deleteSkill,
      'skill-levels': jobsMetaAPI.deleteSkillLevel,
      'employment-types': jobsMetaAPI.deleteEmploymentType,
      'working-conditions': jobsMetaAPI.deleteWorkingCondition,
      'qualifications': jobsMetaAPI.deleteQualification,
      'projects': jobsMetaAPI.deleteProject
    };
    return deleteMap[category];
  };

  // Fetch data
  const { data: items, isLoading: isLoadingData, error } = useQuery({
    queryKey: [queryKey],
    queryFn: async () => {
      const apiFunction = getApiFunction(category);
      if (!apiFunction) {
        throw new Error(`No API function found for category: ${category}`);
      }
      const response = await apiFunction();
      // Handle different response structures
      if (response.data?.items) {
        return response.data.items;
      } else if (Array.isArray(response.data)) {
        return response.data;
      } else if (Array.isArray(response)) {
        return response;
      }
      return [];
    },
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const createFunction = getCreateFunction(category);
      if (!createFunction) {
        throw new Error(`No create function found for category: ${category}`);
      }
      return createFunction(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      setIsCreateDialogOpen(false);
      setFormData({});
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const updateFunction = getUpdateFunction(category);
      if (!updateFunction) {
        throw new Error(`No update function found for category: ${category}`);
      }
      return updateFunction(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      setIsEditDialogOpen(false);
      setSelectedItem(null);
      setFormData({});
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const deleteFunction = getDeleteFunction(category);
      if (!deleteFunction) {
        throw new Error(`No delete function found for category: ${category}`);
      }
      return deleteFunction(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      setIsDeleteDialogOpen(false);
      setSelectedItem(null);
    },
  });

  // Filter items based on search term
  const filteredItems = items?.filter((item: MetaItem) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()))
  ) || [];

  const handleCreate = () => {
    setFormData({});
    setIsCreateDialogOpen(true);
  };

  const handleEdit = (item: MetaItem) => {
    setSelectedItem(item);
    setFormData({
      name: item.name,
      description: item.description || '',
      isActive: item.isActive,
      ...Object.fromEntries(
        additionalFields.map(field => [field.key, item[field.key] || ''])
      )
    });
    setIsEditDialogOpen(true);
  };

  const handleDelete = (item: MetaItem) => {
    setSelectedItem(item);
    setIsDeleteDialogOpen(true);
  };

  const handleSubmit = (isEdit: boolean = false) => {
    if (isEdit && selectedItem) {
      updateMutation.mutate({ id: selectedItem.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const renderField = (field: any) => {
    switch (field.type) {
      case 'textarea':
        return (
          <Textarea
            id={field.key}
            placeholder={field.placeholder}
            value={formData[field.key] || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, [field.key]: e.target.value }))}
            required={field.required}
          />
        );
      case 'switch':
        return (
          <div className="flex items-center space-x-2">
            <Switch
              id={field.key}
              checked={formData[field.key] || false}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, [field.key]: checked }))}
            />
            <Label htmlFor={field.key}>{field.label}</Label>
          </div>
        );
      case 'select':
        return (
          <select
            id={field.key}
            value={formData[field.key] || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, [field.key]: e.target.value }))}
            required={field.required}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="">Select {field.label}</option>
            {field.options?.map((option: any) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );
      default:
        return (
          <Input
            id={field.key}
            type={field.type === 'number' ? 'number' : 'text'}
            placeholder={field.placeholder}
            value={formData[field.key] || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, [field.key]: e.target.value }))}
            required={field.required}
          />
        );
    }
  };

  if (isLoadingData) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span className="ml-2">Loading {title}...</span>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8 text-destructive">
          <AlertCircle className="h-6 w-6 mr-2" />
          <span>Error loading {title}. Please try again.</span>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Icon className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{title}</h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        <Button onClick={handleCreate} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add {title.slice(0, -1)}
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={`Search ${title.toLowerCase()}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Badge variant="outline">
              {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>All {title}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                {fields.find(f => f.key === 'description') && <TableHead>Description</TableHead>}
                {additionalFields.map(field => (
                  <TableHead key={field.key}>{field.label}</TableHead>
                ))}
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item: MetaItem) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  {fields.find(f => f.key === 'description') && (
                    <TableCell className="max-w-xs truncate">
                      {item.description || '-'}
                    </TableCell>
                  )}
                  {additionalFields.map(field => (
                    <TableCell key={field.key}>
                      {item[field.key] || '-'}
                    </TableCell>
                  ))}
                  <TableCell>
                    <Badge variant={item.isActive ? "default" : "secondary"}>
                      {item.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(item)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(item)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New {title.slice(0, -1)}</DialogTitle>
            <DialogDescription>
              Create a new {title.slice(0, -1).toLowerCase()} entry.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {getCreateFields().map((field) => (
              <div key={field.key} className="space-y-2">
                <Label htmlFor={field.key}>{field.label}</Label>
                {renderField(field)}
              </div>
            ))}
            {getCreateAdditionalFields().map((field) => (
              <div key={field.key} className="space-y-2">
                <Label htmlFor={field.key}>{field.label}</Label>
                {renderField(field)}
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => handleSubmit(false)}
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit {title.slice(0, -1)}</DialogTitle>
            <DialogDescription>
              Update the {title.slice(0, -1).toLowerCase()} information.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {getEditFields().map((field) => (
              <div key={field.key} className="space-y-2">
                <Label htmlFor={field.key}>{field.label}</Label>
                {renderField(field)}
              </div>
            ))}
            {getEditAdditionalFields().map((field) => (
              <div key={field.key} className="space-y-2">
                <Label htmlFor={field.key}>{field.label}</Label>
                {renderField(field)}
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => handleSubmit(true)}
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                'Update'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete &quot;{selectedItem?.name}&quot;. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedItem && deleteMutation.mutate(selectedItem.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

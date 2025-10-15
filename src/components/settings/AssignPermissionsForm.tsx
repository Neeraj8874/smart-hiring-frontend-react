"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Loader2, Save, Search, CheckCircle, X } from "lucide-react";
import { adminAPI } from "@/lib/api-services";
import { useNotify } from "@/components/ui/NotificationProvider";

interface AssignPermissionsFormProps {
  isOpen: boolean;
  onClose: () => void;
  role: {
    id: string;
    name: string;
    rolePerms?: Array<{ permissionId: string; permission: { id: string; name: string } }>;
  } | null;
}

export default function AssignPermissionsForm({
  isOpen,
  onClose,
  role,
}: AssignPermissionsFormProps) {
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { notify } = useNotify();
  const queryClient = useQueryClient();

  // Fetch all available permissions
  const { data: permissionsResponse, isLoading: permissionsLoading } = useQuery({
    queryKey: ["permissions"],
    queryFn: () => adminAPI.getPermissions(),
    enabled: isOpen,
  });

  const permissions = permissionsResponse?.data?.permissions || [];

  // Initialize selected permissions when role changes
  useEffect(() => {
    if (role && role.rolePerms) {
      const currentPermissionIds = role.rolePerms.map(
        (rp) => rp.permissionId || rp.permission?.id
      );
      setSelectedPermissions(currentPermissionIds);
    } else {
      setSelectedPermissions([]);
    }
  }, [role]);

  // Mutation for assigning permissions
  const assignMutation = useMutation({
    mutationFn: (data: { roleId: string; permissionIds: string[] }) =>
      adminAPI.assignPermissionsToRole(data),
    onSuccess: (response: any) => {
      notify(response.message || "Permissions assigned successfully!", "success");
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      onClose();
    },
    onError: (error: any) => {
      notify(error?.message || "Failed to assign permissions", "error");
    },
  });

  const handleTogglePermission = (permissionId: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permissionId)
        ? prev.filter((id) => id !== permissionId)
        : [...prev, permissionId]
    );
  };

  const handleSelectAll = () => {
    if (selectedPermissions.length === filteredPermissions.length) {
      setSelectedPermissions([]);
    } else {
      setSelectedPermissions(filteredPermissions.map((p) => p.id));
    }
  };

  const handleSave = () => {
    if (!role) return;
    assignMutation.mutate({
      roleId: role.id,
      permissionIds: selectedPermissions,
    });
  };

  // Filter permissions by search term
  const filteredPermissions = permissions.filter(
    (permission: any) =>
      permission.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      permission.key?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      permission.resource?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Group permissions by resource
  const groupedPermissions = filteredPermissions.reduce((acc: Record<string, any[]>, permission: any) => {
    const resourceName = permission.resource?.name || "Other";
    if (!acc[resourceName]) {
      acc[resourceName] = [];
    }
    acc[resourceName].push(permission);
    return acc;
  }, {});

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-2xl overflow-hidden flex flex-col p-0">
        <SheetHeader className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <SheetTitle className="text-xl font-semibold">
                Assign Permissions to Role
              </SheetTitle>
              <SheetDescription className="mt-1">
                Select permissions for <span className="font-semibold text-foreground">{role?.name}</span>
              </SheetDescription>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto space-y-4 px-6 py-4">
          {/* Search and Select All */}
          <div className="space-y-3 sticky top-0 bg-background pb-3 border-b z-10">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search permissions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSelectAll}
                disabled={permissionsLoading || filteredPermissions.length === 0}
              >
                {selectedPermissions.length === filteredPermissions.length
                  ? "Deselect All"
                  : "Select All"}
              </Button>
              <Badge variant="secondary">
                {selectedPermissions.length} of {permissions.length} selected
              </Badge>
            </div>
          </div>

          {/* Permissions List */}
          {permissionsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredPermissions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm ? "No permissions found matching your search" : "No permissions available"}
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(groupedPermissions).map(([resourceName, perms]: [string, any]) => (
                <div key={resourceName} className="space-y-3">
                  <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                    {resourceName}
                  </h3>
                  <div className="space-y-2 pl-2">
                    {perms.map((permission: any) => (
                      <div
                        key={permission.id}
                        className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-accent/50 transition-colors"
                      >
                        <Checkbox
                          id={permission.id}
                          checked={selectedPermissions.includes(permission.id)}
                          onCheckedChange={() => handleTogglePermission(permission.id)}
                        />
                        <Label
                          htmlFor={permission.id}
                          className="flex-1 cursor-pointer space-y-1"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{permission.name}</span>
                            {selectedPermissions.includes(permission.id) && (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Key: <code className="bg-muted px-1 py-0.5 rounded">{permission.key}</code>
                          </div>
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t bg-background">
          <Button variant="outline" onClick={onClose} disabled={assignMutation.isPending}>
            Cancel
          </Button>
          <Button
            className="bg-[#0d9488] hover:bg-[#0d9488]/90"
            onClick={handleSave}
            disabled={assignMutation.isPending || selectedPermissions.length === 0}
          >
            {assignMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Assigning...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Assign Permissions
              </>
            )}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}


"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Button,
  Chip,
  Avatar,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput,
  Checkbox,
  ListItemText,
  Switch,
  FormControlLabel,
  Tabs,
  Tab,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  People as PeopleIcon,
  Security as SecurityIcon,
  Shield as ShieldIcon,
  Build as BuildIcon,
  Refresh as RefreshIcon,
  Close as X
} from "@mui/icons-material";
import { adminAPI, type User, type Role, type Resource, type Permission } from "@/lib/api-services";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { useNotify } from "@/components/ui/NotificationProvider";
import ConfirmationModal from "@/components/ui/confirmationMessageToast";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`admin-tabpanel-${index}`}
      aria-labelledby={`admin-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export default function AdminPage() {
  const queryClient = useQueryClient();
  const [tabValue, setTabValue] = useState(0);
  const [openUserDialog, setOpenUserDialog] = useState(false);
  const [openRoleDialog, setOpenRoleDialog] = useState(false);
  const [openResourceDialog, setOpenResourceDialog] = useState(false);
  const [openPermissionDialog, setOpenPermissionDialog] = useState(false);
  const [openRoleDetailsDialog, setOpenRoleDetailsDialog] = useState(false);
  const [openAssignPermissionsDialog, setOpenAssignPermissionsDialog] = useState(false);
  const [openUserDetailsDialog, setOpenUserDetailsDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [selectedPermission, setSelectedPermission] = useState<Permission | null>(null);
  const [userRoles, setUserRoles] = useState<Record<string, string[]>>({});
  
  // Delete confirmation dialog states
  const [showDeleteUserDialog, setShowDeleteUserDialog] = useState(false);
  const [showDeleteRoleDialog, setShowDeleteRoleDialog] = useState(false);
  const [showDeleteResourceDialog, setShowDeleteResourceDialog] = useState(false);
  const [showDeletePermissionDialog, setShowDeletePermissionDialog] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{id: string, name: string, type: string} | null>(null);
  // Form states
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', roleIds: [] as string[], isActive: true });
  const [roleForm, setRoleForm] = useState({ name: '', isActive: true });
  const [resourceForm, setResourceForm] = useState({ name: '', description: '', isActive: true });
  const [permissionForm, setPermissionForm] = useState({ name: '', resourceId: '', description: '', isActive: true });

  const { notify } = useNotify();

  // Fetch admin data
  const { data: usersResponse, isLoading: usersLoading, refetch: refetchUsers } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => adminAPI.getAllUsers(),
  });

  const { data: rolesResponse, isLoading: rolesLoading, refetch: refetchRoles } = useQuery({
    queryKey: ["admin", "roles"],
    queryFn: () => adminAPI.getRoles(),
  });



  const { data: resourcesResponse, isLoading: resourcesLoading, refetch: refetchResources } = useQuery({
    queryKey: ["admin", "resources"],
    queryFn: () => adminAPI.getResources(),
  });

  const { data: permissionsResponse, isLoading: permissionsLoading } = useQuery({
    queryKey: ["admin", "permissions"],
    queryFn: () => adminAPI.getPermissions(),
  });

  // Extract data from nested responses
  const users = Array.isArray(usersResponse)
    ? usersResponse
    : Array.isArray(usersResponse?.data?.users)
      ? usersResponse.data.users
      : Array.isArray(usersResponse?.data)
        ? usersResponse.data
        : [];
  const roles = Array.isArray(rolesResponse)
    ? rolesResponse
    : Array.isArray(rolesResponse?.data?.roles)
      ? rolesResponse.data.roles
      : Array.isArray(rolesResponse?.data)
        ? rolesResponse.data
        : [];


  const resources = Array.isArray(resourcesResponse)
    ? resourcesResponse
    : Array.isArray(resourcesResponse?.data?.data)
      ? resourcesResponse.data.data
      : Array.isArray(resourcesResponse?.data)
        ? resourcesResponse.data
        : [];
  const permissions = Array.isArray(permissionsResponse)
    ? permissionsResponse
    : Array.isArray(permissionsResponse?.data?.permissions)
      ? permissionsResponse.data.permissions
      : Array.isArray(permissionsResponse?.data)
        ? permissionsResponse.data
        : [];

  // Fetch user roles when users data is available
  useEffect(() => {
    const fetchUserRoles = async () => {
      if (users && users.length > 0) {
        const rolesMap: Record<string, string[]> = {};
        for (const user of users) {
          try {
            const response = await adminAPI.getUserRoles(user.id);

            // Extract role IDs from the response - handle different response formats
            let roleIds: string[] = [];
            if (Array.isArray(response)) {
              // If response is an array, check if it contains objects or strings
              if (response.length > 0 && typeof response[0] === 'object') {
                // Extract IDs from role objects
                roleIds = response.map((role: Record<string, unknown>) => (role.id as string) || (role.roleId as string));
              } else {
                roleIds = response;
              }
            } else if (response && typeof response === 'object') {
              const data = (response as { data: unknown }).data;
              if (Array.isArray(data)) {
                if (data.length > 0 && typeof data[0] === 'object') {
                  // Extract IDs from role objects
                  roleIds = data.map((role: Record<string, unknown>) => (role.id as string) || (role.roleId as string));
                } else {
                  roleIds = data;
                }
              } else if (data && typeof data === 'object' && 'roles' in data && Array.isArray((data as { roles: unknown }).roles)) {
                const rolesData = (data as { roles: unknown[] }).roles;
                if (rolesData.length > 0 && typeof rolesData[0] === 'object') {
                  // Extract IDs from role objects
                  roleIds = rolesData.map((role: unknown) => {
                    const roleObj = role as Record<string, unknown>;
                    return (roleObj.id as string) || (roleObj.roleId as string);
                  });
                } else {
                  roleIds = rolesData as string[];
                }
              }
            }
            rolesMap[user.id] = roleIds;
          } catch (error) {
            // Handle error silently or show user-friendly message
          }
        }
        setUserRoles(rolesMap);
      }
    };

    fetchUserRoles();
  }, [users]);

  // User mutations
  const createUserMutation = useMutation({
    mutationFn: adminAPI.createUser,
    onSuccess: (data: any) => {
      if (data?.success) {
        notify(data.message, "success");
        queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
        setOpenUserDialog(false);
        setUserForm({ name: '', email: '', password: '', roleIds: [], isActive: true });
      } else {
        notify(data?.message || "Failed to create user", "error");
      }
    },
    onError: (error: any) => {

      const message =
        error instanceof Error ? error.message : "Something went wrong";
      notify(error.message, "error");
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, unknown> }) => adminAPI.updateUser(id, data),
    onSuccess: (data: any) => {
      if (data?.success) {
        queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
        notify(data.message, "success")
        setOpenUserDialog(false);
        setUserForm({ name: '', email: '', password: '', roleIds: [], isActive: true });
      }
      else {
        notify(data?.message || "Failed to update user", "error");
      }
    }
  });

  const deleteUserMutation = useMutation({
    mutationFn: adminAPI.deleteUser,
    onSuccess: (data: any) => {
      if (data?.success) {
        notify(data.message, "success")
        queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      }
      else {
        notify(data?.message || "Failed to delete user", "error");
      }
    },
  });

  // Role mutations
  const createRoleMutation = useMutation({
    mutationFn: adminAPI.createRole,
    onSuccess: (data: any) => {
      if (data?.success) {
        notify(data.success, "success")
        queryClient.invalidateQueries({ queryKey: ["admin", "roles"] });
        setOpenRoleDialog(false);
        setRoleForm({ name: '', isActive: true });
      } else {
        notify(data?.message || "Failed to create role", "error");
      }
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, unknown> }) => adminAPI.updateRole(id, data),
    onSuccess: (data: any) => {
      if (data?.success) {
        queryClient.invalidateQueries({ queryKey: ["admin", "roles"] });
        notify(data.message, "success")
        setOpenRoleDialog(false);
        setRoleForm({ name: '', isActive: true });
      } else {
        notify(data?.message || "Failed to update role", "error");
      }
    },
  });

  const deleteRoleMutation = useMutation({
    mutationFn: adminAPI.deleteRole,
    onSuccess: (data: any) => {
      if (data?.success) {
        notify(data.message, "success")
        queryClient.invalidateQueries({ queryKey: ["admin", "roles"] });
      } else {
        notify(data?.message || "Failed to delete role", "error");
      }
    },
  });

  // Resource mutations
  const createResourceMutation = useMutation({
    mutationFn: adminAPI.createResource,
    onSuccess: (data: any) => {
      if (data?.success) {
        queryClient.invalidateQueries({ queryKey: ["admin", "resources"] });
        notify(data.message, "success")
        setOpenResourceDialog(false);
        setResourceForm({ name: '', description: '', isActive: true });
      }
      else {
        notify(data?.message || "Failed to create resource", "error");
      }
    },
  });

  const updateResourceMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { name: string; description?: string; isActive?: boolean } }) => adminAPI.updateResource(id, data),
    onSuccess: (data: any) => {
      if (data?.success) {
        queryClient.invalidateQueries({ queryKey: ["admin", "resources"] });
        notify(data.message, "success")
        setOpenResourceDialog(false);
        setResourceForm({ name: '', description: '', isActive: true });
      } else {
        notify(data?.message || "Failed to update resource", "error");
      }
    },
  });

  const deleteResourceMutation = useMutation({
    mutationFn: adminAPI.deleteResource,
    onSuccess: (data: any) => {
      if (data?.success) {
        notify(data.message, "success")
        queryClient.invalidateQueries({ queryKey: ["admin", "resources"] });
      } else {
        notify(data?.message || "Failed to delete resource", "error");
      }
    }
  });

  // Permission mutations
  const createPermissionMutation = useMutation({
    mutationFn: adminAPI.createPermission,
    onSuccess: (data: any) => {
      if (data?.success) {
        queryClient.invalidateQueries({ queryKey: ["admin", "permissions"] });
        notify(data.message, "success")
        setOpenPermissionDialog(false);
        setPermissionForm({ name: '', resourceId: '', description: '', isActive: true });
      } else {
        notify(data?.message || "Failed to delete permission", "error");
      }
    },
  });

  const updatePermissionMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => adminAPI.updatePermission(id, data),
    onSuccess: (data: any) => {
      if (data?.success) {
        queryClient.invalidateQueries({ queryKey: ["admin", "permissions"] });
        notify(data.message, "success")
        setOpenPermissionDialog(false);
        setPermissionForm({ name: '', resourceId: '', description: '', isActive: true });
      } else {
        notify(data?.message || "Failed to update permission", "error");
      }
    }
  });

  const deletePermissionMutation = useMutation({
    mutationFn: adminAPI.deletePermission,
    onSuccess: (data: any) => {
      if (data?.success) {
        notify(data.message, "success")
        queryClient.invalidateQueries({ queryKey: ["admin", "permissions"] });
      } else {
        notify(data?.message || "Failed to delete permission", "error");
      }
    },
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleCreateUser = () => {
    setSelectedUser(null);
    setUserForm({ name: '', email: '', password: '', roleIds: [], isActive: true });
    setOpenUserDialog(true);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    // Extract role IDs from userRoles array
    const roleIds = user.userRoles?.map(userRole => userRole.role?.id).filter(Boolean) || [];
    setUserForm({
      name: user.name || '',
      email: user.email || '',
      password: '',
      roleIds: roleIds,
      isActive: user.isActive ?? true
    });
    setOpenUserDialog(true);
  };

  const handleDeleteUser = (userId: string, userName: string) => {
    setItemToDelete({ id: userId, name: userName, type: 'user' });
    setShowDeleteUserDialog(true);
  };

  const confirmDeleteUser = () => {
    if (itemToDelete) {
      deleteUserMutation.mutate(itemToDelete.id);
      setShowDeleteUserDialog(false);
      setItemToDelete(null);
    }
  };

  const handleCreateRole = () => {
    setSelectedRole(null);
    setRoleForm({ name: '', isActive: true });
    setOpenRoleDialog(true);
  };

  const handleEditRole = (role: Role) => {
    setSelectedRole(role);
    setRoleForm({ name: role.name || '', isActive: role.isActive ?? true });
    setOpenRoleDialog(true);
  };

  const handleDeleteRole = (roleId: string, roleName: string) => {
    setItemToDelete({ id: roleId, name: roleName, type: 'role' });
    setShowDeleteRoleDialog(true);
  };

  const confirmDeleteRole = () => {
    if (itemToDelete) {
      deleteRoleMutation.mutate(itemToDelete.id);
      setShowDeleteRoleDialog(false);
      setItemToDelete(null);
    }
  };

  const handleCreateResource = () => {
    setSelectedResource(null);
    setResourceForm({ name: '', description: '', isActive: true });
    setOpenResourceDialog(true);
  };

  const handleEditResource = (resource: Resource) => {
    setSelectedResource(resource);
    setResourceForm({
      name: resource.name || '',
      description: resource.description || '',
      isActive: resource.isActive ?? true
    });
    setOpenResourceDialog(true);
  };

  const handleDeleteResource = (resourceId: string, resourceName: string) => {
    setItemToDelete({ id: resourceId, name: resourceName, type: 'resource' });
    setShowDeleteResourceDialog(true);
  };

  const confirmDeleteResource = () => {
    if (itemToDelete) {
      deleteResourceMutation.mutate(itemToDelete.id);
      setShowDeleteResourceDialog(false);
      setItemToDelete(null);
    }
  };

  const handleCreatePermission = () => {
    setSelectedPermission(null);
    setPermissionForm({ name: '', resourceId: '', description: '', isActive: true });
    setOpenPermissionDialog(true);
  };

  const handleEditPermission = (permission: Permission) => {
    setSelectedPermission(permission);
    setPermissionForm({
      name: permission.name || '',
      resourceId: permission.resourceId || '',
      description: permission.description || '',
      isActive: permission.isActive ?? true
    });
    setOpenPermissionDialog(true);
  };

  const handleDeletePermission = (permissionId: string, permissionName: string) => {
    setItemToDelete({ id: permissionId, name: permissionName, type: 'permission' });
    setShowDeletePermissionDialog(true);
  };

  const confirmDeletePermission = () => {
    if (itemToDelete) {
      deletePermissionMutation.mutate(itemToDelete.id);
      setShowDeletePermissionDialog(false);
      setItemToDelete(null);
    }
  };

  const handleViewRole = (role: any) => {
    setSelectedRole(role);
    setOpenRoleDetailsDialog(true);
  };

  const handleAssignPermissions = (role: any) => {
    setSelectedRole(role);
    setOpenAssignPermissionsDialog(true);
  };

  const handleViewUser = (user: any) => {
    setSelectedUser(user);
    setOpenUserDetailsDialog(true);
  };

  const getRoleNames = (roleIds: string[] | undefined) => {

    if (!Array.isArray(roleIds)) {
      return [];
    }
    if (!Array.isArray(roles)) {
      return roleIds.map(() => 'Unknown Role');
    }

    const roleNames = roleIds.map(id => {
      const role = roles.find((role: any) => role.id === id);
      return role?.name || 'Unknown Role';
    });

    return roleNames;
  };

  const handleSubmitUser = () => {
    if (selectedUser) {
      updateUserMutation.mutate({
        id: selectedUser.id,
        data: {
          name: userForm.name,
          email: userForm.email,
          roleIds: userForm.roleIds,
          isActive: userForm.isActive
        }
      });
    } else {
      createUserMutation.mutate(userForm);
    }
  };

  const handleSubmitRole = () => {
    if (selectedRole) {
      updateRoleMutation.mutate({
        id: selectedRole.id,
        data: {
          name: roleForm.name,
          isActive: roleForm.isActive
        }
      });
    } else {
      createRoleMutation.mutate({ name: roleForm.name });
    }
  };

  const handleSubmitResource = () => {
    if (selectedResource) {
      updateResourceMutation.mutate({
        id: selectedResource.id,
        data: {
          name: resourceForm.name,
          description: resourceForm.description,
          isActive: resourceForm.isActive
        }
      });
    } else {
      createResourceMutation.mutate(resourceForm);
    }
  };

  const handleSubmitPermission = () => {
    if (selectedPermission) {
      updatePermissionMutation.mutate({
        id: selectedPermission.id,
        data: {
          name: permissionForm.name,
          resourceId: permissionForm.resourceId,
          description: permissionForm.description,
          isActive: permissionForm.isActive
        }
      });
    } else {
      createPermissionMutation.mutate({
        name: permissionForm.name,
        resourceId: permissionForm.resourceId,
        description: permissionForm.description,
        isActive: permissionForm.isActive
      });
    }
  };



  return (
    <Box p={2} sx={{ '@media (min-width: 768px)': { p: 3 } }}>
      {/* Header */}
      <Stack direction="column" sx={{ '@media (min-width: 768px)': { direction: 'row', alignItems: 'center' } }} justifyContent="space-between" alignItems="flex-start" mb={3}>
        <Box>
          <Typography variant="h5" sx={{ '@media (min-width: 768px)': { variant: 'h4' } }} fontWeight="bold" gutterBottom>
            User Role Management
          </Typography>
          <Typography variant="body2" sx={{ '@media (min-width: 768px)': { variant: 'body1' } }} color="text.secondary">
            Manage users, roles, permissions, and resources
          </Typography>
        </Box>
        <Tooltip title="Refresh data">
          <IconButton onClick={() => { refetchUsers(); refetchRoles(); refetchResources(); }}>
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Stack>



      {/* Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="admin tabs">
            <Tab
              icon={<PeopleIcon />}
              label={`Users (${users?.length || 0})`}
              iconPosition="start"
            />
            <Tab
              icon={<SecurityIcon />}
              label={`Roles (${roles?.length || 0})`}
              iconPosition="start"
            />
            <Tab
              icon={<ShieldIcon />}
              label={`Permissions (${permissions?.length || 0})`}
              iconPosition="start"
            />
            <Tab
              icon={<BuildIcon />}
              label={`Resources (${resources?.length || 0})`}
              iconPosition="start"
            />
          </Tabs>
        </Box>

        {/* Users Tab */}
        <TabPanel value={tabValue} index={0}>
          <Box sx={{ px: 3 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
              <Typography variant="h6" fontWeight="bold">
                User Management
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleCreateUser}
                sx={{
                  backgroundColor: 'var(--primary)',
                  '&:hover': { backgroundColor: 'var(--secondary)' }
                }}
              >
                Add User
              </Button>
            </Stack>

            {usersLoading ? (
              <Typography>Loading users...</Typography>
            ) : users && users.length > 0 ? (
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>User</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Roles</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Created</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <Stack direction="row" spacing={2} alignItems="center">
                            <Avatar sx={{ bgcolor: 'primary.main' }}>
                              {user.name.charAt(0)}
                            </Avatar>
                            <Typography variant="body2" fontWeight="medium">
                              {user.name}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1} flexWrap="wrap">
                            {user.userRoles?.map((userRole: any, index: number) => (
                              <Chip
                                key={index}
                                label={userRole.role?.name || 'Unknown Role'}
                                size="small"
                                variant="outlined"
                              />
                            )) || []}
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={user.isActive ? 'Active' : 'Inactive'}
                            color={user.isActive ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1}>
                            <Tooltip title="View Details">
                              <IconButton size="small" onClick={() => handleViewUser(user)}>
                                <ViewIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Edit">
                              <IconButton size="small" onClick={() => handleEditUser(user)}>
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDeleteUser(user.id, user.name)}
                                disabled={deleteUserMutation.isPending}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box textAlign="center" py={4}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No users found
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={3}>
                  Get started by adding your first user.
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleCreateUser}
                  sx={{
                    backgroundColor: 'var(--primary)',
                    '&:hover': { backgroundColor: 'var(--secondary)' }
                  }}
                >
                  Add First User
                </Button>
              </Box>
            )}
          </Box>
        </TabPanel>

        {/* Roles Tab */}
        <TabPanel value={tabValue} index={1}>
          <Box sx={{ px: 3 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
              <Typography variant="h6" fontWeight="bold">
                Role Management
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleCreateRole}
                sx={{
                  backgroundColor: 'var(--primary)',
                  '&:hover': { backgroundColor: 'var(--secondary)' }
                }}
              >
                Add Role
              </Button>
            </Stack>

            {rolesLoading ? (
              <Typography>Loading roles...</Typography>
            ) : roles && roles.length > 0 ? (
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Role Name</TableCell>
                      <TableCell>Key</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Users</TableCell>
                      <TableCell>Permissions</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {roles.map((role: any) => (
                      <TableRow key={role.id}>
                        <TableCell>
                          <Typography variant="body2" fontWeight="medium">
                            {role.name}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip label={role.key} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={role.isActive ? 'Active' : 'Inactive'}
                            color={role.isActive ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {role.userRoles?.length || 0} users
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {role.rolePerms?.length || 0} permissions
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1}>
                            <Tooltip title="View Details">
                              <IconButton size="small" onClick={() => handleViewRole(role)}>
                                <ViewIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Assign/Modify Permissions">
                              <IconButton size="small" color="primary" onClick={() => handleAssignPermissions(role)}>
                                <SecurityIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Edit">
                              <IconButton size="small" onClick={() => handleEditRole(role)}>
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDeleteRole(role.id, role.name)}
                                disabled={deleteRoleMutation.isPending}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box textAlign="center" py={4}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No roles found
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={3}>
                  Get started by creating your first role.
                </Typography>
                <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreateRole}>
                  Add First Role
                </Button>
              </Box>
            )}
          </Box>
        </TabPanel>

        {/* Permissions Tab */}
        <TabPanel value={tabValue} index={2}>
          <Box sx={{ px: 3 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
              <Typography variant="h6" fontWeight="bold">
                Permission Management
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleCreatePermission}
                sx={{
                  backgroundColor: 'var(--primary)',
                  '&:hover': { backgroundColor: 'var(--secondary)' }
                }}
              >
                Add Permission
              </Button>
            </Stack>

            {permissionsLoading ? (
              <Typography>Loading permissions...</Typography>
            ) : permissions && permissions.length > 0 ? (
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Permission Name</TableCell>
                      <TableCell>Resource</TableCell>
                      <TableCell>Description</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {permissions.map((permission) => (
                      <TableRow key={permission.id}>
                        <TableCell>
                          <Typography variant="body2" fontWeight="medium">
                            {permission.name}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {permission.resource?.name || `Resource ${permission.resourceId}`}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {permission.description || 'No description'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={permission.isActive ? 'Active' : 'Inactive'}
                            color={permission.isActive ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1}>
                            <Tooltip title="Edit">
                              <IconButton size="small" onClick={() => handleEditPermission(permission)}>
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDeletePermission(permission.id, permission.name)}
                                disabled={deletePermissionMutation.isPending}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box textAlign="center" py={4}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No permissions found
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={3}>
                  Get started by creating your first permission.
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleCreatePermission}
                  sx={{
                    backgroundColor: 'var(--primary)',
                    '&:hover': { backgroundColor: 'var(--secondary)' }
                  }}
                >
                  Add First Permission
                </Button>
              </Box>
            )}
          </Box>
        </TabPanel>

        {/* Resources Tab */}
        <TabPanel value={tabValue} index={3}>
          <Box sx={{ px: 3 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
              <Typography variant="h6" fontWeight="bold">
                Resource Management
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleCreateResource}
                sx={{
                  backgroundColor: 'var(--primary)',
                  '&:hover': { backgroundColor: 'var(--secondary)' }
                }}
              >
                Add Resource
              </Button>
            </Stack>

            {resourcesLoading ? (
              <Typography>Loading resources...</Typography>
            ) : resources && resources.length > 0 ? (
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Resource Name</TableCell>
                      <TableCell>Description</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {resources.map((resource) => (
                      <TableRow key={resource.id}>
                        <TableCell>
                          <Typography variant="body2" fontWeight="medium">
                            {resource.name}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {resource.description || 'No description'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1}>
                            <Tooltip title="Edit">
                              <IconButton size="small" onClick={() => handleEditResource(resource)}>
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDeleteResource(resource.id, resource.name)}
                                disabled={deleteResourceMutation.isPending}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box textAlign="center" py={4}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No resources found
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={3}>
                  Get started by creating your first resource.
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleCreateResource}
                  sx={{
                    backgroundColor: 'var(--primary)',
                    '&:hover': { backgroundColor: 'var(--secondary)' }
                  }}
                >
                  Add First Resource
                </Button>
              </Box>
            )}
          </Box>
        </TabPanel>
      </Card>

      {/* User Drawer */}
      <Sheet open={openUserDialog} onOpenChange={setOpenUserDialog}>
        <SheetContent className="w-[400px] sm:w-[540px]">
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-4 border-b">
              <SheetTitle className="text-lg font-semibold">
                {selectedUser ? 'Edit User' : 'Add New User'}
              </SheetTitle>
              <Button
                variant="text"
                size="small"
                onClick={() => setOpenUserDialog(false)}
                sx={{ minWidth: 'auto', p: 1 }}
              >
                <X />
              </Button>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto">
              <Stack spacing={3}>
                <TextField
                  label="Name"
                  fullWidth
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  placeholder="Enter user name"
                />
                
                <TextField
                  label="Email"
                  type="email"
                  fullWidth
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  placeholder="Enter email address"
                />
                
                {!selectedUser && (
                  <TextField
                    label="Password"
                    type="password"
                    fullWidth
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                    placeholder="Enter password"
                  />
                )}
                
                <FormControl fullWidth>
                  <InputLabel>Roles</InputLabel>
                  <Select
                    multiple
                    value={userForm.roleIds}
                    onChange={(e) => setUserForm({ ...userForm, roleIds: e.target.value as string[] })}
                    input={<OutlinedInput label="Roles" />}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => (
                          <Chip key={value} label={getRoleNames([value])[0]} size="small" />
                        ))}
                      </Box>
                    )}
                  >
                    {Array.isArray(roles) && roles.map((role: any) => (
                      <MenuItem key={role.id} value={role.id}>
                        <Checkbox checked={userForm.roleIds.includes(role.id)} />
                        <ListItemText primary={role.name} />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                
                {selectedUser && (
                  <FormControlLabel
                    control={
                      <Switch
                        checked={userForm.isActive}
                        onChange={(e) => setUserForm({ ...userForm, isActive: e.target.checked })}
                      />
                    }
                    label="Active"
                  />
                )}
              </Stack>
            </div>
            
            <div className="p-4 border-t bg-gray-50">
              <div className="flex justify-end space-x-2">
                <Button 
                  variant="outlined" 
                  onClick={() => setOpenUserDialog(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  onClick={handleSubmitUser}
                  disabled={createUserMutation.isPending || updateUserMutation.isPending}
                >
                  {selectedUser ? 'Update' : 'Create'}
                </Button>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Role Dialog */}
      <Dialog open={openRoleDialog} onClose={() => setOpenRoleDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedRole ? 'Edit Role' : 'Add New Role'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <TextField
              label="Role Name"
              fullWidth
              value={roleForm.name}
              onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
            />
            {selectedRole && (
              <FormControlLabel
                control={
                  <Switch
                    checked={roleForm.isActive}
                    onChange={(e) => setRoleForm({ ...roleForm, isActive: e.target.checked })}
                  />
                }
                label="Active"
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenRoleDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSubmitRole}
            disabled={createRoleMutation.isPending || updateRoleMutation.isPending}
          >
            {selectedRole ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Resource Dialog */}
      <Dialog open={openResourceDialog} onClose={() => setOpenResourceDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedResource ? 'Edit Resource' : 'Add New Resource'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <TextField
              label="Resource Name"
              fullWidth
              value={resourceForm.name}
              onChange={(e) => setResourceForm({ ...resourceForm, name: e.target.value })}
            />
            <TextField
              label="Description"
              fullWidth
              multiline
              rows={3}
              value={resourceForm.description}
              onChange={(e) => setResourceForm({ ...resourceForm, description: e.target.value })}
            />
            {selectedResource && (
              <FormControlLabel
                control={
                  <Switch
                    checked={resourceForm.isActive}
                    onChange={(e) => setResourceForm({ ...resourceForm, isActive: e.target.checked })}
                  />
                }
                label="Active"
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenResourceDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSubmitResource}
            disabled={createResourceMutation.isPending || updateResourceMutation.isPending}
          >
            {selectedResource ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Permission Dialog */}
      <Dialog open={openPermissionDialog} onClose={() => setOpenPermissionDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedPermission ? 'Edit Permission' : 'Add New Permission'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <TextField
              label="Permission Name"
              fullWidth
              value={permissionForm.name}
              onChange={(e) => setPermissionForm({ ...permissionForm, name: e.target.value })}
            />
            <FormControl fullWidth>
              <InputLabel>Resource</InputLabel>
              <Select
                value={permissionForm.resourceId}
                onChange={(e) => setPermissionForm({ ...permissionForm, resourceId: e.target.value })}
                input={<OutlinedInput label="Resource" />}
              >
                {resources.map((resource) => (
                  <MenuItem key={resource.id} value={resource.id}>
                    {resource.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Description"
              fullWidth
              multiline
              rows={3}
              value={permissionForm.description}
              onChange={(e) => setPermissionForm({ ...permissionForm, description: e.target.value })}
            />
            {selectedPermission && (
              <FormControlLabel
                control={
                  <Switch
                    checked={permissionForm.isActive}
                    onChange={(e) => setPermissionForm({ ...permissionForm, isActive: e.target.checked })}
                  />
                }
                label="Active"
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenPermissionDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSubmitPermission}
            disabled={createPermissionMutation.isPending || updatePermissionMutation.isPending}
          >
            {selectedPermission ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Role Details Drawer */}
      <Sheet open={openRoleDetailsDialog} onOpenChange={setOpenRoleDetailsDialog}>
        <SheetContent side="right" className="!w-[500px] sm:!w-[60vw] !max-w-none p-0 overflow-hidden transition-all duration-300 ease-in-out">
          {selectedRole && (
            <div className="flex flex-col h-full">
              <SheetTitle className="sr-only">
                Role Details - {selectedRole.name}
              </SheetTitle>

              {/* Header */}
              <div className="bg-gradient-to-r from-card to-card/80 text-card-foreground p-6 flex-shrink-0">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-bold mb-2">{selectedRole.name}</h2>
                    <p className="text-muted-foreground text-lg">{selectedRole.key}</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xl">
                    {selectedRole.name?.charAt(0)?.toUpperCase() || 'R'}
                  </div>
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto">
                <div className="p-6">
                  <div className="space-y-4">
                    {/* Stats Overview */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="bg-card border border-border text-card-foreground rounded-lg p-3">
                        <div className="text-2xl font-bold">{selectedRole.userRoles?.length || 0}</div>
                        <div className="text-xs text-muted-foreground">Users</div>
                      </div>
                      <div className="bg-card border border-border text-card-foreground rounded-lg p-3">
                        <div className="text-2xl font-bold">{selectedRole.rolePerms?.length || 0}</div>
                        <div className="text-xs text-muted-foreground">Permissions</div>
                      </div>
                      <div className="bg-card border border-border text-card-foreground rounded-lg p-3">
                        <div className="text-2xl font-bold">{selectedRole.isActive ? 'Active' : 'Inactive'}</div>
                        <div className="text-xs text-muted-foreground">Status</div>
                      </div>
                      <div className="bg-card border border-border text-card-foreground rounded-lg p-3">
                        <div className="text-2xl font-bold">
                          {new Date(selectedRole.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </div>
                        <div className="text-xs text-muted-foreground">Created</div>
                      </div>
                    </div>

                    {/* Basic Info */}
                    <div className="bg-card rounded-lg border border-border p-4">
                      <h3 className="font-semibold text-card-foreground mb-3">Basic Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-muted-foreground uppercase tracking-wide">Name</label>
                          <p className="font-medium text-foreground">{selectedRole.name}</p>
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground uppercase tracking-wide">Key</label>
                          <p className="font-medium text-foreground">{selectedRole.key}</p>
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground uppercase tracking-wide">Status</label>
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${selectedRole.isActive
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                            }`}>
                            {selectedRole.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground uppercase tracking-wide">Created</label>
                          <p className="font-medium text-foreground">
                            {new Date(selectedRole.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Assigned Users */}
                    <div className="bg-card rounded-lg border border-border p-4">
                      <h3 className="font-semibold text-card-foreground mb-3">
                        Assigned Users ({selectedRole.userRoles?.length || 0})
                      </h3>
                      {selectedRole.userRoles && selectedRole.userRoles.length > 0 ? (
                        <div className="space-y-2">
                          {selectedRole.userRoles.map((userRole: any) => (
                            <div key={userRole.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div>
                                <p className="font-medium">User #{userRole.userId?.slice(0, 8) || 'Unknown'}</p>
                                <p className="text-sm text-gray-500">
                                  {new Date(userRole.assignedAt).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric'
                                  })}
                                </p>
                              </div>
                              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${userRole.isActive
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                                }`}>
                                {userRole.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-center py-4">No users assigned to this role</p>
                      )}
                    </div>

                    {/* Assigned Permissions */}
                    <div className="bg-card rounded-lg border border-border p-4">
                      <h3 className="font-semibold text-card-foreground mb-3">
                        Assigned Permissions ({selectedRole.rolePerms?.length || 0})
                      </h3>
                      {selectedRole.rolePerms && selectedRole.rolePerms.length > 0 ? (
                        <div className="space-y-2">
                          {selectedRole.rolePerms.map((rolePerm: any) => (
                            <div key={rolePerm.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div>
                                <p className="font-medium">Permission #{rolePerm.permissionId?.slice(0, 8) || 'Unknown'}</p>
                                <p className="text-sm text-gray-500">
                                  {new Date(rolePerm.assignedAt).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric'
                                  })}
                                </p>
                              </div>
                              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${rolePerm.isActive
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                                }`}>
                                {rolePerm.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-center py-4">No permissions assigned to this role</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t bg-gray-50 flex-shrink-0">
                <div className="flex items-center justify-between">
                  <button
                    className="px-4 py-2 text-sm font-medium text-muted-foreground bg-card border border-border rounded-md hover:bg-accent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring"
                    onClick={() => setOpenRoleDetailsDialog(false)}
                  >
                    Close
                  </button>
                  <button
                    className="px-4 py-2 text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring"
                    onClick={() => {
                      setOpenRoleDetailsDialog(false);
                      handleAssignPermissions(selectedRole);
                    }}
                  >
                    Assign/Modify Permissions
                  </button>
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Assign Permissions Dialog */}
      <Dialog open={openAssignPermissionsDialog} onClose={() => setOpenAssignPermissionsDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Assign Permissions: {selectedRole?.name}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Select permissions to assign to this role. This feature will be implemented in the next iteration.
          </Typography>
          <Typography variant="body1">
            Available permissions: {permissions?.length || 0}
          </Typography>
          <Typography variant="body1">
            Currently assigned: {selectedRole?.rolePerms?.length || 0}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAssignPermissionsDialog(false)}>Cancel</Button>
          <Button variant="contained" disabled>
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* User Details Drawer */}
      <Sheet open={openUserDetailsDialog} onOpenChange={setOpenUserDetailsDialog}>
        <SheetContent side="right" className="!w-[500px] sm:!w-[60vw] !max-w-none p-0 overflow-hidden transition-all duration-300 ease-in-out">
          {selectedUser && (
            <div className="flex flex-col h-full">
              <SheetTitle className="sr-only">
                User Details - {selectedUser.name}
              </SheetTitle>

              {/* Header */}
              <div className="bg-gradient-to-r from-card to-card/80 text-card-foreground p-6 flex-shrink-0">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-bold mb-2">{selectedUser.name}</h2>
                    <p className="text-muted-foreground text-lg">{selectedUser.email}</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xl">
                    {selectedUser.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto">
                <div className="p-6">
                  <div className="space-y-4">
                    {/* Stats Overview */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="bg-card border border-border text-card-foreground rounded-lg p-3">
                        <div className="text-2xl font-bold">{selectedUser.userRoles?.length || 0}</div>
                        <div className="text-xs text-muted-foreground">Roles</div>
                      </div>
                      <div className="bg-card border border-border text-card-foreground rounded-lg p-3">
                        <div className="text-2xl font-bold">{selectedUser.histories?.length || 0}</div>
                        <div className="text-xs text-muted-foreground">Changes</div>
                      </div>
                      <div className="bg-card border border-border text-card-foreground rounded-lg p-3">
                        <div className="text-2xl font-bold">{selectedUser.changedHistories?.length || 0}</div>
                        <div className="text-xs text-muted-foreground">Actions</div>
                      </div>
                      <div className="bg-card border border-border text-card-foreground rounded-lg p-3">
                        <div className="text-2xl font-bold">{selectedUser.auditLogs?.length || 0}</div>
                        <div className="text-xs text-muted-foreground">Logs</div>
                      </div>
                    </div>

                    {/* Basic Info */}
                    <div className="bg-card rounded-lg border border-border p-4">
                      <h3 className="font-semibold text-card-foreground mb-3">Basic Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-gray-500 uppercase tracking-wide">Name</label>
                          <p className="font-medium">{selectedUser.name}</p>
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 uppercase tracking-wide">Email</label>
                          <p className="font-medium">{selectedUser.email}</p>
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 uppercase tracking-wide">Status</label>
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${selectedUser.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                            }`}>
                            {selectedUser.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 uppercase tracking-wide">Created</label>
                          <p className="font-medium">
                            {new Date(selectedUser.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Current Roles */}
                    <div className="bg-card rounded-lg border border-border p-4">
                      <h3 className="font-semibold text-card-foreground mb-3">
                        Current Roles ({selectedUser.userRoles?.length || 0})
                      </h3>
                      {selectedUser.userRoles && selectedUser.userRoles.length > 0 ? (
                        <div className="space-y-2">
                          {selectedUser.userRoles.map((userRole: any) => (
                            <div key={userRole.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div>
                                <p className="font-medium">{userRole.role?.name || 'Unknown Role'}</p>
                                <p className="text-sm text-gray-500">{userRole.role?.key || 'Unknown'}</p>
                              </div>
                              <span className="text-xs text-gray-400">#{userRole.role?.id?.slice(0, 8) || 'Unknown'}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-center py-4">No roles assigned</p>
                      )}
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-card rounded-lg border border-border p-4">
                      <h3 className="font-semibold text-card-foreground mb-3">
                        Recent Activity ({Math.min(selectedUser.histories?.length || 0, 5)} of {selectedUser.histories?.length || 0})
                      </h3>
                      {selectedUser.histories && selectedUser.histories.length > 0 ? (
                        <div className="space-y-3">
                          {selectedUser.histories.slice(0, 5).map((history: any) => (
                            <div key={history.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                              <div className={`w-2 h-2 rounded-full mt-2 ${history.changeType === 'assigned' ? 'bg-green-500' : 'bg-red-500'
                                }`} />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${history.changeType === 'assigned'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                    }`}>
                                    {history.changeType}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    {new Date(history.createdAt).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </span>
                                </div>
                                <p className="text-sm">
                                  <span className="font-medium">
                                    {(() => {
                                      const role = roles.find((r: any) => r.id === history.newRoleId);
                                      return role ? role.name : (history.newRoleId || 'None');
                                    })()}
                                  </span>
                                  {' by '}
                                  <span className="font-medium">
                                    {(() => {
                                      const user = users.find((u: any) => u.id === history.changedById);
                                      return user ? user.name : history.changedById;
                                    })()}
                                  </span>
                                </p>
                              </div>
                            </div>
                          ))}
                          {selectedUser.histories.length > 5 && (
                            <p className="text-xs text-gray-500 text-center">
                              +{selectedUser.histories.length - 5} more changes
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-center py-4">No recent activity</p>
                      )}
                    </div>

                    {/* Recent Actions */}
                    <div className="bg-card rounded-lg border border-border p-4">
                      <h3 className="font-semibold text-card-foreground mb-3">
                        Recent Actions ({Math.min(selectedUser.changedHistories?.length || 0, 3)} of {selectedUser.changedHistories?.length || 0})
                      </h3>
                      {selectedUser.changedHistories && selectedUser.changedHistories.length > 0 ? (
                        <div className="space-y-3">
                          {selectedUser.changedHistories.slice(0, 3).map((history: any) => (
                            <div key={history.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                              <div className={`w-2 h-2 rounded-full mt-2 ${history.changeType === 'assigned' ? 'bg-green-500' : 'bg-red-500'
                                }`} />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${history.changeType === 'assigned'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                    }`}>
                                    {history.changeType}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    {new Date(history.createdAt).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric'
                                    })}
                                  </span>
                                </div>
                                <p className="text-sm">
                                  <span className="font-medium">
                                    {(() => {
                                      const user = users.find((u: any) => u.id === history.userId);
                                      return user ? user.name : history.userId;
                                    })()}
                                  </span>
                                  {' → '}
                                  <span className="font-medium">
                                    {(() => {
                                      const role = roles.find((r: any) => r.id === history.newRoleId);
                                      return role ? role.name : (history.newRoleId || 'None');
                                    })()}
                                  </span>
                                </p>
                              </div>
                            </div>
                          ))}
                          {selectedUser.changedHistories.length > 3 && (
                            <p className="text-xs text-gray-500 text-center">
                              +{selectedUser.changedHistories.length - 3} more actions
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-center py-4">No actions performed</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t bg-gray-50 flex-shrink-0">
                <div className="flex items-center justify-between">
                  <button
                    className="px-4 py-2 text-sm font-medium text-muted-foreground bg-card border border-border rounded-md hover:bg-accent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring"
                    onClick={() => setOpenUserDetailsDialog(false)}
                  >
                    Close
                  </button>
                  <button
                    className="px-4 py-2 text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring"
                    onClick={() => {
                      setOpenUserDetailsDialog(false);
                      if (selectedUser) {
                        handleEditUser(selectedUser);
                      }
                    }}
                  >
                    Edit User
                  </button>
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation Dialogs */}
      {/* Delete User Confirmation */}
      <Dialog open={showDeleteUserDialog} onClose={() => setShowDeleteUserDialog(false)}>
        <DialogTitle>Confirm Delete User</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the user "{itemToDelete?.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteUserDialog(false)}>Cancel</Button>
          <Button onClick={confirmDeleteUser} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Role Confirmation */}
      <Dialog open={showDeleteRoleDialog} onClose={() => setShowDeleteRoleDialog(false)}>
        <DialogTitle>Confirm Delete Role</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the role "{itemToDelete?.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteRoleDialog(false)}>Cancel</Button>
          <Button onClick={confirmDeleteRole} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Resource Confirmation */}
      <Dialog open={showDeleteResourceDialog} onClose={() => setShowDeleteResourceDialog(false)}>
        <DialogTitle>Confirm Delete Resource</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the resource "{itemToDelete?.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteResourceDialog(false)}>Cancel</Button>
          <Button onClick={confirmDeleteResource} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Permission Confirmation */}
      <Dialog open={showDeletePermissionDialog} onClose={() => setShowDeletePermissionDialog(false)}>
        <DialogTitle>Confirm Delete Permission</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the permission "{itemToDelete?.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeletePermissionDialog(false)}>Cancel</Button>
          <Button onClick={confirmDeletePermission} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}



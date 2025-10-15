"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import UserManagement from "@/components/settings/UserManagement";
import MetaDataManagement from "@/components/settings/MetaDataManagement";
import SettingsDrawer, { crudApiMapping } from "@/components/settings/SettingsDrawer";
import AssignPermissionsForm from "@/components/settings/AssignPermissionsForm";
import {
  ArrowLeft,
  Settings as SettingsIcon,
  Bell,
  Shield,
  Database,
  Mail,
  MessageSquare,
  Calendar,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
  Server,
  Lock,
  Section
} from "lucide-react";
import { usePageTitle } from "@/hooks/usePageTitle";
import ConfirmationMessageToast from "@/components/ui/confirmationMessageToast";
import { useNotify } from "@/components/ui/NotificationProvider";
import { useMutation, useQueryClient } from "@tanstack/react-query";


// Tab configuration
const settingsTabs = [
  {
    id: 'user-management',
    label: 'User Management',
    icon: SettingsIcon,
    description: 'Manage users, roles, and permissions',
    disabled: false
  },
  {
    id: 'meta-data',
    label: 'Meta Data Management',
    icon: Database,
    description: 'Configure system metadata and references',
    disabled: false
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: Bell,
    description: 'Configure notification preferences',
    disabled: true
  },
  {
    id: 'system',
    label: 'System',
    icon: SettingsIcon,
    description: 'System settings and preferences',
    disabled: true
  }
];

// Section titles and descriptions for drawer
const sectionInfo: Record<string, { title: string; description: string }> = {
  // User Management
  'users': { title: 'Users', description: 'Manage user accounts and access' },
  'roles': { title: 'Roles', description: 'Define user roles and responsibilities' },
  'permissions': { title: 'Permissions', description: 'Control access to features and data' },
  'resources': { title: 'Resources', description: 'Manage system resources and modules' },
  // Meta Data Management
  'job-roles': { title: 'Job Roles', description: 'Define job positions and titles' },
  'customers': { title: 'Customers', description: 'Manage customer organizations' },
  'projects': { title: 'Projects', description: 'Configure project categories' },
  'countries': { title: 'Countries', description: 'Manage country and location data' },
  'job-types': { title: 'Job Types', description: 'Define different types of employment' },
  'employment-types': { title: 'Employment Types', description: 'Full-time, part-time, contract, etc.' },
  'departments': { title: 'Departments', description: 'Organizational departments and teams' },
  'domains': { title: 'Domains', description: 'Industry domains and sectors' },
  'skills': { title: 'Skills', description: 'Technical and soft skills catalog' },
  'skill-levels': { title: 'Skill Levels', description: 'Beginner, intermediate, expert levels' },
  'benefits-perks': { title: 'Benefits & Perks', description: 'Employee benefits and perks' },
  'qualifications': { title: 'Qualifications', description: 'Educational qualifications and certifications' },
  'seniority-levels': { title: 'Seniority Levels', description: 'Junior, mid-level, senior, lead positions' },
};

// Notification sections
const notificationSections = [
  {
    id: 'channels',
    title: 'Notification Channels',
    description: 'Choose how you want to receive notifications',
    icon: Mail,
    settings: [
      { name: 'Email Notifications', enabled: true, description: 'Receive notifications via email' },
      { name: 'Push Notifications', enabled: true, description: 'Browser push notifications' },
      { name: 'SMS Notifications', enabled: false, description: 'Text message notifications' }
    ]
  },
  {
    id: 'types',
    title: 'Notification Types',
    description: 'Select which events trigger notifications',
    icon: Bell,
    settings: [
      { name: 'New Applications', enabled: true, description: 'When candidates apply to jobs' },
      { name: 'Interview Reminders', enabled: true, description: 'Upcoming interview notifications' },
      { name: 'System Updates', enabled: false, description: 'Platform updates and maintenance' },
      { name: 'Weekly Reports', enabled: true, description: 'Weekly hiring summary reports' }
    ]
  },
  {
    id: 'schedule',
    title: 'Notification Schedule',
    description: 'Configure when to receive notifications',
    icon: Clock,
    settings: [
      { name: 'Business Hours Only', enabled: true, description: 'Only during 9 AM - 6 PM' },
      { name: 'Weekend Notifications', enabled: false, description: 'Include weekends' },
      { name: 'Urgent Alerts', enabled: true, description: 'Immediate critical notifications' }
    ]
  },
  {
    id: 'preferences',
    title: 'Notification Preferences',
    description: 'Customize notification behavior',
    icon: SettingsIcon,
    settings: [
      { name: 'Quiet Hours', enabled: true, description: 'No notifications 10 PM - 7 AM' },
      { name: 'Digest Mode', enabled: false, description: 'Group notifications into summaries' },
      { name: 'Priority Filtering', enabled: true, description: 'Show only high-priority notifications' }
    ]
  }
];

// System sections
const systemSections = [
  {
    id: 'general',
    title: 'General Settings',
    description: 'Basic system configuration',
    icon: SettingsIcon,
    settings: [
      { name: 'System Name', value: 'Vrize Smart Hiring', type: 'text', description: 'Name of the system' },
      { name: 'Default Language', value: 'English', type: 'select', description: 'Default system language' },
      { name: 'Timezone', value: 'UTC', type: 'select', description: 'System timezone' },
      { name: 'Date Format', value: 'MM/DD/YYYY', type: 'select', description: 'Date display format' }
    ]
  },
  {
    id: 'security',
    title: 'Security Settings',
    description: 'Configure security and access controls',
    icon: Shield,
    settings: [
      { name: 'Two-Factor Authentication', enabled: true, description: 'Require 2FA for all users' },
      { name: 'Password Policy', enabled: true, description: 'Enforce strong passwords' },
      { name: 'Session Timeout', enabled: true, description: 'Auto-logout after 30 minutes' },
      { name: 'IP Restrictions', enabled: false, description: 'Limit access by IP address' }
    ]
  },
  {
    id: 'performance',
    title: 'Performance',
    description: 'System performance and optimization',
    icon: Activity,
    settings: [
      { name: 'Cache Duration', value: '1 hour', type: 'select', description: 'How long to cache data' },
      { name: 'Auto Backup', enabled: true, description: 'Daily automated backups' },
      { name: 'Log Retention', value: '90 days', type: 'select', description: 'How long to keep logs' },
      { name: 'Performance Monitoring', enabled: true, description: 'Real-time system monitoring' }
    ]
  },
  {
    id: 'maintenance',
    title: 'Maintenance',
    description: 'System maintenance and updates',
    icon: Server,
    settings: [
      { name: 'Auto Updates', enabled: true, description: 'Automatically install updates' },
      { name: 'Maintenance Mode', enabled: false, description: 'Enable maintenance mode' },
      { name: 'System Health Check', value: 'Every 5 minutes', type: 'select', description: 'Health check frequency' },
      { name: 'Error Reporting', enabled: true, description: 'Send error reports to support' }
    ]
  }
];

export default function SettingsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('user-management');

  // Drawer states
  const [openDrawer, setOpenDrawer] = useState(false);
  const [selectedSection, setSelectedSection] = useState<string>('');
  const [drawerType, setDrawerType] = useState<'user' | 'metadata'>('user');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Set page title
  usePageTitle("Settings - Vrize Smart Hiring");

  const [showConfirmation, setShowConfirmation] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<any>(null);
  
  // Assign Permissions Dialog state
  const [showAssignPermissionsDialog, setShowAssignPermissionsDialog] = useState(false);
  const [selectedRole, setSelectedRole] = useState<any>(null);

  const { notify } = useNotify();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id: string) => {
      const crudApi = crudApiMapping[selectedSection];
      if (!crudApi) throw new Error(`No CRUD API found for section: ${selectedSection}`);
      return crudApi.delete(id);
    },
    onSuccess: (data: any) => {
      notify(data.message || "Item deleted successfully", "success");
      queryClient.invalidateQueries({ queryKey: [selectedSection] });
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

  // Handler functions
  const handleOpenDrawer = (section: string, type: 'user' | 'metadata') => {
    setSelectedSection(section);
    setDrawerType(type);
    setOpenDrawer(true);
  };

  const handleCloseDrawer = () => {
    setOpenDrawer(false);
    setSelectedSection('');
  };

  const handleAssignPermissions = (role: any) => {
    setSelectedRole(role);
    setShowAssignPermissionsDialog(true);
  };

  const handleCloseAssignPermissions = () => {
    setShowAssignPermissionsDialog(false);
    setSelectedRole(null);
  };

  const handleConfirmationClose = useCallback(() => {
    setShowConfirmation(false);
    setItemToDelete(null);
  }, []);

  const handleDeleteClick = (item: any, section: string) => {
    setSelectedSection(section);
    setItemToDelete(item);
    setShowConfirmation(true);
  };

  const handleDeleteConfirm = () => {
    if (itemToDelete) {
      deleteMutation.mutate(itemToDelete.id);
    }
  };

  const renderUserManagement = () => (
    <UserManagement
      onOpenDrawer={(section) => handleOpenDrawer(section, 'user')}
      onEditItem={(item, section) => {
        setSelectedItem(item);
        setSelectedSection(section);
        setDrawerType('user');
        setIsEditing(true);
        setIsCreating(false);
        setOpenDrawer(true);
      }}
      onDeleteItem={(item, section) => {
        handleDeleteClick(item, section)
      }}
      onCreateItem={(section) => {
        setSelectedItem(null);
        setIsEditing(false);
        setIsCreating(true);
        setSelectedSection(section);
        setDrawerType('user');
        setOpenDrawer(true);
      }}
      onAssignPermissions={handleAssignPermissions}
    />
  );

  const renderMetaDataManagement = () => (
    <MetaDataManagement
      onOpenDrawer={(section) => handleOpenDrawer(section, 'metadata')}
      onEditItem={(item, section) => {
        setSelectedItem(item);
        setSelectedSection(section);
        setDrawerType('metadata');
        setIsEditing(true);
        setIsCreating(false);
        setOpenDrawer(true);
      }}
      onDeleteItem={(item, section) => {
        handleDeleteClick(item, section)
      }}
      onCreateItem={(section) => {
        setSelectedItem(null);
        setIsEditing(false);
        setIsCreating(true);
        setSelectedSection(section);
        setDrawerType('metadata');
        setOpenDrawer(true);
      }}
    />
  );

  const renderNotifications = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Notification Settings</h2>
        <p className="text-muted-foreground">Configure how you receive notifications</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {notificationSections.map((section) => (
          <Card key={section.id}>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-blue-500">
                  <section.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg">{section.title}</CardTitle>
                  <CardDescription>{section.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {section.settings.map((setting, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="space-y-1">
                    <div className="font-medium text-sm">{setting.name}</div>
                    <div className="text-xs text-muted-foreground">{setting.description}</div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {setting.enabled !== undefined ? (
                      <Badge variant={setting.enabled ? "default" : "secondary"} className="bg-[#0d9488] text-white">
                        {setting.enabled ? "On" : "Off"}
                      </Badge>
                    ) : (
                      <Badge variant="outline">{(setting as any).value}</Badge>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderSystem = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">System Settings</h2>
        <p className="text-muted-foreground">Configure system preferences and maintenance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {systemSections.map((section) => (
          <Card key={section.id}>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-gray-500">
                  <section.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg">{section.title}</CardTitle>
                  <CardDescription>{section.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {section.settings.map((setting, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="space-y-1">
                    <div className="font-medium text-sm">{setting.name}</div>
                    {setting.description && (
                      <div className="text-xs text-muted-foreground">{setting.description}</div>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    {setting.enabled !== undefined ? (
                      <Badge variant={setting.enabled ? "default" : "secondary"} className="bg-[#0d9488] text-white">
                        {setting.enabled ? "Enabled" : "Disabled"}
                      </Badge>
                    ) : (
                      <Badge variant="outline">{(setting as any).value}</Badge>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderTabContent = () => {
    // Check if the current tab is disabled
    const currentTab = settingsTabs.find(tab => tab.id === activeTab);
    if (currentTab?.disabled) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="p-4 rounded-full bg-muted mb-4">
            <SettingsIcon className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">
            {currentTab.label} Coming Soon
          </h3>
          <p className="text-muted-foreground max-w-md">
            This feature is currently under development and will be available in a future update.
          </p>
        </div>
      );
    }

    switch (activeTab) {
      case 'user-management':
        return renderUserManagement();
      case 'meta-data':
        return renderMetaDataManagement();
      case 'notifications':
        return renderNotifications();
      case 'system':
        return renderSystem();
      default:
        return renderUserManagement();
    }
  };

  return (
    <div className="min-h-screen bg-background fixed inset-0 overflow-hidden">
      {/* Full Screen Header */}
      <div className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push('/dashboard')}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back to Dashboard</span>
                <span className="sm:hidden">Back</span>
              </Button>
              <div className="min-w-0 flex-1">
                <h1 className="text-lg sm:text-2xl font-bold text-foreground flex items-center gap-2">
                  <SettingsIcon className="h-4 w-4 sm:h-5 sm:w-5 text-[#0d9488]" />
                  <span className="hidden sm:inline">Settings</span>
                  <span className="sm:hidden">Settings</span>
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">
                  Manage users, roles, and system preferences
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <nav className="flex space-x-2 sm:space-x-4 md:space-x-8 overflow-x-auto">
            {settingsTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => !tab.disabled && setActiveTab(tab.id)}
                disabled={tab.disabled}
                className={`flex items-center space-x-2 py-2 px-3 sm:px-4 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${tab.disabled
                    ? 'border-transparent text-muted-foreground/50 cursor-not-allowed opacity-50'
                    : activeTab === tab.id
                      ? 'border-[#0d9488] text-[#0d9488]'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:border-gray-300'
                  }`}
              >
                <tab.icon className="h-4 w-4" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="container mx-auto px-4 sm:px-6 py-4 h-[calc(100vh-140px)] overflow-y-auto">
        <div className="space-y-6">
          {renderTabContent()}
        </div>
      </div>

      {/* Settings Drawer */}

      <SettingsDrawer
        isOpen={openDrawer}
        onClose={handleCloseDrawer}
        section={selectedSection}
        sectionTitle={sectionInfo[selectedSection]?.title || 'Settings'}
        sectionDescription={sectionInfo[selectedSection]?.description || 'Manage settings'}
        type={drawerType}
        isCreating={isCreating}
        isEditing={isEditing}
        selectedItem={selectedItem}
      />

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
        confirmationMessage={`Are you sure you want to delete this ${sectionInfo[selectedSection]?.title?.replace(/s$/, "") || 'Settings'} item?`}
        heading="Delete Item"
      />

      {/* Assign Permissions Drawer */}
      <AssignPermissionsForm
        isOpen={showAssignPermissionsDialog}
        onClose={handleCloseAssignPermissions}
        role={selectedRole}
      />
    </div>
  );
}
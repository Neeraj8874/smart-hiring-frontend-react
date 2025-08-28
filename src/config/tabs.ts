import { 
  Activity, 
  Users, 
  Settings, 
  Shield, 
  UserCheck, 
  Calendar, 
  Award,
  User,
  Shield as ShieldIcon,
  Wrench
} from "lucide-react";

export interface TabConfig {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  description?: string;
  disabled?: boolean;
}

export interface TabSection {
  id: string;
  title: string;
  tabs: TabConfig[];
}

// Profile Page Tabs
export const profileTabs: TabConfig[] = [
  {
    id: "overview",
    label: "Overview",
    icon: Activity,
    description: "View your profile overview and statistics"
  },
  {
    id: "activity",
    label: "Activity",
    icon: Calendar,
    description: "Track your recent activities and actions"
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    description: "Manage your account settings and preferences"
  },
  {
    id: "security",
    label: "Security",
    icon: Shield,
    description: "Security settings and authentication"
  }
];

// Admin Page Tabs
export const adminTabs: TabConfig[] = [
  {
    id: "users",
    label: "Users",
    icon: User,
    description: "Manage user accounts and permissions"
  },
  {
    id: "roles",
    label: "Roles",
    icon: Shield,
    description: "Define and manage user roles"
  },
  {
    id: "permissions",
    label: "Permissions",
    icon: ShieldIcon,
    description: "Configure system permissions"
  },
  {
    id: "resources",
    label: "Resources",
    icon: Wrench,
    description: "Manage system resources"
  }
];

// Job Creation Steps (if you want to make them dynamic too)
export const jobCreationSteps: TabConfig[] = [
  {
    id: "basic",
    label: "Basic Information",
    icon: UserCheck,
    description: "Job details and requirements"
  },
  {
    id: "requirements",
    label: "Additional Requirements",
    icon: Settings,
    description: "Skills, employment type, and conditions"
  },
  {
    id: "summary",
    label: "Job Summary",
    icon: Activity,
    description: "Review and confirm details"
  },
  {
    id: "preview",
    label: "Preview & Submit",
    icon: Award,
    description: "Final review and submission"
  }
];

// Helper function to get tab by ID
export const getTabById = (tabs: TabConfig[], id: string): TabConfig | undefined => {
  return tabs.find(tab => tab.id === id);
};

// Helper function to get tab index
export const getTabIndex = (tabs: TabConfig[], id: string): number => {
  return tabs.findIndex(tab => tab.id === id);
};

// Helper function to check if tab is valid
export const isValidTab = (tabs: TabConfig[], id: string): boolean => {
  return tabs.some(tab => tab.id === id);
};

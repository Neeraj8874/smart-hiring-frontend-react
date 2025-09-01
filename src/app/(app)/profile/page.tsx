"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DynamicTabs, DynamicTabsContent, TabContent } from "@/components/ui/dynamic-tabs";
import { profileTabs } from "@/config/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Shield,
  Settings,
  Bell,
  Camera,
  Edit3,
  Save,
  Calendar,
  Globe,
  Activity,
  Award,
  Clock,
  Eye,
  EyeOff,
  CheckCircle,
  Users,
  BarChart3
} from "lucide-react";
import { useUser } from "@/lib/user-context";
import { cn } from "@/lib/utils";

// Utility function to get user initials
const getUserInitials = (name: string): string => {
  if (!name) return "U";
  const nameParts = name.trim().split(' ');
  if (nameParts.length >= 2) {
    return (nameParts[0].charAt(0) + nameParts[nameParts.length - 1].charAt(0)).toUpperCase();
  }
  return name.charAt(0).toUpperCase();
};

export default function ProfilePage() {
  const { user, isLoading: userLoading } = useUser();
  const [activeTab, setActiveTab] = useState("overview");
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isAvatarDialogOpen, setIsAvatarDialogOpen] = useState(false);

  // Mock data for demonstration
  const profileStats = {
    totalJobs: 24,
    activeJobs: 8,
    completedJobs: 16,
    successRate: 94.2,
    avgResponseTime: "2.3h",
    totalCandidates: 156,
    interviewsConducted: 89,
    offersExtended: 23
  };

  const recentActivity = [
    {
      id: 1,
      type: "job_created",
      title: "Senior Frontend Developer",
      description: "Created new job posting",
      timestamp: "2 hours ago",
      status: "active"
    },
    {
      id: 2,
      type: "interview_scheduled",
      title: "Interview with Sarah Johnson",
      description: "Scheduled technical interview",
      timestamp: "1 day ago",
      status: "scheduled"
    },
    {
      id: 3,
      type: "candidate_hired",
      title: "Mike Chen - Backend Developer",
      description: "Successfully hired candidate",
      timestamp: "3 days ago",
      status: "completed"
    }
  ];

  const notifications = {
    email: true,
    push: true,
    sms: false,
    weeklyDigest: true,
    jobAlerts: true,
    candidateUpdates: true,
    systemUpdates: false
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "job_created":
        return <Activity className="h-4 w-4 text-blue-500" />;
      case "interview_scheduled":
        return <Calendar className="h-4 w-4 text-green-500" />;
      case "candidate_hired":
        return <Award className="h-4 w-4 text-purple-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "scheduled":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (userLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="h-48 bg-gray-200 rounded"></div>
            <div className="h-48 bg-gray-200 rounded"></div>
            <div className="h-48 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Profile</h1>
          <p className="text-muted-foreground">Manage your account and preferences</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
            <Edit3 className="h-4 w-4 mr-2" />
            {isEditing ? "Cancel" : "Edit Profile"}
          </Button>
          {isEditing && (
            <Button>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardContent className="p-6">
              <div className="text-center space-y-4">
                {/* Avatar Section */}
                <div className="relative inline-block">
                  <Avatar className="h-24 w-24 mx-auto">
                    <AvatarImage src="/api/avatar" alt="Profile" />
                    <AvatarFallback className="text-2xl bg-gradient-to-br from-primary to-primary/60 text-primary-foreground">
                      {getUserInitials(user?.name || "")}
                    </AvatarFallback>
                  </Avatar>
                  <Dialog open={isAvatarDialogOpen} onOpenChange={setIsAvatarDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0"
                      >
                        <Camera className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Update Profile Picture</DialogTitle>
                        <DialogDescription>
                          Upload a new profile picture to personalize your account.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                          <Camera className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                          <p className="text-sm text-gray-600">
                            Drag and drop an image here, or click to select
                          </p>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAvatarDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button>Upload</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>

                {/* User Info */}
                <div>
                  <h2 className="text-xl font-semibold text-foreground">
                    {user?.name || "Unknown User"}
                  </h2>
                  <p className="text-muted-foreground">{user?.email || "No email"}</p>
                </div>

                {/* Roles */}
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Roles</p>
                  <div className="flex flex-wrap gap-1 justify-center">
                    {user?.userRoles && user.userRoles.length > 0 ? (
                      user.userRoles.map((userRole, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {userRole.role?.name || userRole.role?.key || "Unknown Role"}
                        </Badge>
                      ))
                    ) : (
                      <Badge variant="secondary" className="text-xs">No roles assigned</Badge>
                    )}
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Success Rate</span>
                    <span className="text-sm font-semibold text-green-600">
                      {profileStats.successRate}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Active Jobs</span>
                    <span className="text-sm font-semibold">{profileStats.activeJobs}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Avg Response</span>
                    <span className="text-sm font-semibold">{profileStats.avgResponseTime}</span>
                  </div>
                </div>

                <Separator />

                {/* Account Status */}
                <div className="flex items-center justify-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm text-green-600 font-medium">Account Active</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-4 md:space-y-6">
          {/* Tabs */}
          <Card>
            <CardContent className="p-0">
              <DynamicTabs
                tabs={[
                  { id: "overview", label: "Overview", icon: Activity },
                  { id: "personal", label: "Personal Info", icon: Users },
                  { id: "security", label: "Security", icon: Shield },
                  { id: "notifications", label: "Notifications", icon: Bell }
                ]}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                className="w-full"
              >
                <DynamicTabsContent
                  tabs={[
                    { id: "overview", label: "Overview", icon: Activity },
                    { id: "personal", label: "Personal Info", icon: Users },
                    { id: "security", label: "Security", icon: Shield },
                    { id: "notifications", label: "Notifications", icon: Bell }
                  ]}
                >
                  <TabContent tabId="overview">
                    <div className="space-y-6">
                      {/* Stats Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="p-4 border rounded-lg">
                          <div className="flex items-center space-x-2 mb-2">
                            <BarChart3 className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium">Active Jobs</span>
                          </div>
                          <p className="text-2xl font-bold text-foreground">{profileStats.activeJobs}</p>
                          <p className="text-xs text-muted-foreground">Currently open</p>
                        </div>
                        
                        <div className="p-4 border rounded-lg">
                          <div className="flex items-center space-x-2 mb-2">
                            <Clock className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium">Avg Response</span>
                          </div>
                          <p className="text-2xl font-bold text-foreground">{profileStats.avgResponseTime}</p>
                          <p className="text-xs text-muted-foreground">Response time</p>
                        </div>
                        
                        <div className="p-4 border rounded-lg">
                          <div className="flex items-center space-x-2 mb-2">
                            <Users className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium">Candidates</span>
                          </div>
                          <p className="text-2xl font-bold text-foreground">{profileStats.totalCandidates}</p>
                          <p className="text-xs text-muted-foreground">Total processed</p>
                        </div>
                        
                        <div className="p-4 border rounded-lg">
                          <div className="flex items-center space-x-2 mb-2">
                            <Award className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium">Interviews</span>
                          </div>
                          <p className="text-2xl font-bold text-foreground">{profileStats.interviewsConducted}</p>
                          <p className="text-xs text-muted-foreground">Conducted</p>
                        </div>
                      </div>

                      {/* Recent Activity */}
                      <div>
                        <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
                        <div className="space-y-3">
                          {recentActivity.map((activity) => (
                            <div key={activity.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                              <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                                <Activity className="h-4 w-4 text-primary" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-foreground truncate">{activity.title}</p>
                                <p className="text-xs text-muted-foreground">{activity.description}</p>
                                <p className="text-xs text-muted-foreground mt-1">{activity.timestamp}</p>
                              </div>
                              <Badge variant="outline" className="text-xs flex-shrink-0">
                                {activity.status}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </TabContent>

                  <TabContent tabId="personal">
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="fullName">Full Name</Label>
                          <Input
                            id="fullName"
                            defaultValue={user?.name || ""}
                            disabled={!isEditing}
                            className="w-full"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            type="email"
                            defaultValue={user?.email || ""}
                            disabled={!isEditing}
                            className="w-full"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone</Label>
                          <Input
                            id="phone"
                            type="tel"
                            defaultValue="+1 (555) 123-4567"
                            disabled={!isEditing}
                            className="w-full"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="location">Location</Label>
                          <Input
                            id="location"
                            defaultValue="San Francisco, CA"
                            disabled={!isEditing}
                            className="w-full"
                          />
                        </div>
                        
                        <div className="space-y-2 sm:col-span-2">
                          <Label htmlFor="bio">Bio</Label>
                          <textarea
                            id="bio"
                            rows={3}
                            defaultValue="Experienced hiring manager with expertise in technical recruitment and team building."
                            disabled={!isEditing}
                            className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  </TabContent>

                  <TabContent tabId="security">
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="currentPassword">Current Password</Label>
                          <div className="relative">
                            <Input
                              id="currentPassword"
                              type={showPassword ? "text" : "password"}
                              className="w-full pr-10"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="absolute right-0 top-0 h-full px-3"
                              onClick={() => setShowPassword(!showPassword)}
                            >
                              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="newPassword">New Password</Label>
                          <Input
                            id="newPassword"
                            type="password"
                            className="w-full"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="confirmPassword">Confirm New Password</Label>
                          <Input
                            id="confirmPassword"
                            type="password"
                            className="w-full"
                          />
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Switch id="twoFactor" />
                          <Label htmlFor="twoFactor">Enable Two-Factor Authentication</Label>
                        </div>
                      </div>
                    </div>
                  </TabContent>

                  <TabContent tabId="notifications">
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="space-y-1">
                            <Label htmlFor="emailNotifications" className="text-sm font-medium">
                              Email Notifications
                            </Label>
                            <p className="text-xs text-muted-foreground">Receive updates via email</p>
                          </div>
                          <Switch id="emailNotifications" defaultChecked />
                        </div>
                        
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="space-y-1">
                            <Label htmlFor="pushNotifications" className="text-sm font-medium">
                              Push Notifications
                            </Label>
                            <p className="text-xs text-muted-foreground">Browser push notifications</p>
                          </div>
                          <Switch id="pushNotifications" />
                        </div>
                        
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="space-y-1">
                            <Label htmlFor="smsNotifications" className="text-sm font-medium">
                              SMS Notifications
                            </Label>
                            <p className="text-xs text-muted-foreground">Text message alerts</p>
                          </div>
                          <Switch id="smsNotifications" />
                        </div>
                      </div>
                    </div>
                  </TabContent>
                </DynamicTabsContent>
              </DynamicTabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

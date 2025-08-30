"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  Palette, 
  Moon, 
  Sun, 
  Monitor, 
  Settings as SettingsIcon,
  User,
  Bell,
  Shield,
  Database,
  Globe,
  Save,
  RotateCcw
} from "lucide-react";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

const themeOptions = [
  {
    id: 'default',
    name: 'Default Theme',
    description: 'Our signature red and gray theme',
    icon: Palette,
    colors: ['#dc2626', '#2b6cb0', '#f3f4f6', '#111827'],
    isCurrent: true,
  },
  {
    id: 'light',
    name: 'Light Theme',
    description: 'Clean and minimal light interface',
    icon: Sun,
    colors: ['#0f172a', '#2b6cb0', '#f8fafc', '#ffffff'],
    isCurrent: false,
  },
  {
    id: 'dark',
    name: 'Dark Theme',
    description: 'Easy on the eyes dark mode',
    icon: Moon,
    colors: ['#f8fafc', '#3b82f6', '#1e293b', '#0f172a'],
    isCurrent: false,
  },
];

export default function SettingsPage() {
  const { theme, setTheme, isDark, colors } = useTheme();
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: false,
  });
  const [privacy, setPrivacy] = useState({
    analytics: true,
    marketing: false,
    dataSharing: false,
  });

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme as any);
  };

  const handleResetSettings = () => {
    setNotifications({
      email: true,
      push: false,
      sms: false,
    });
    setPrivacy({
      analytics: true,
      marketing: false,
      dataSharing: false,
    });
    setTheme('default');
  };

  return (
    <div className="container mx-auto p-3 sm:p-4 md:p-6 space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-sm md:text-base text-muted-foreground">Manage your account preferences and system settings</p>
        </div>
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <Button variant="outline" onClick={handleResetSettings} className="flex-1 sm:flex-none">
            <RotateCcw className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Reset</span>
          </Button>
          <Button className="flex-1 sm:flex-none">
            <Save className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Save Changes</span>
          </Button>
        </div>
      </div>

      {/* Theme Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Palette className="h-5 w-5 text-primary" />
            <div>
              <CardTitle className="text-lg sm:text-xl">Theme & Appearance</CardTitle>
              <CardDescription>Customize the look and feel of your application</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {themeOptions.map((option) => (
              <div
                key={option.id}
                className={cn(
                  "relative p-4 border rounded-lg cursor-pointer transition-all",
                  theme === option.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                )}
                onClick={() => handleThemeChange(option.id)}
              >
                <div className="flex items-center space-x-3 mb-3">
                  <option.icon className="h-5 w-5 text-primary" />
                  <div>
                    <h3 className="font-medium text-foreground">{option.name}</h3>
                    <p className="text-xs text-muted-foreground">{option.description}</p>
                  </div>
                </div>
                
                {/* Color Preview */}
                <div className="flex space-x-1">
                  {option.colors.map((color, index) => (
                    <div
                      key={index}
                      className="w-6 h-6 rounded border border-border"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                
                {theme === option.id && (
                  <div className="absolute top-2 right-2">
                    <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Bell className="h-5 w-5 text-primary" />
            <div>
              <CardTitle className="text-lg sm:text-xl">Notifications</CardTitle>
              <CardDescription>Manage how you receive notifications</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="space-y-1">
                <Label htmlFor="email-notifications" className="text-sm font-medium">
                  Email Notifications
                </Label>
                <p className="text-xs text-muted-foreground">Receive updates via email</p>
              </div>
              <Switch
                id="email-notifications"
                checked={notifications.email}
                onCheckedChange={(checked) =>
                  setNotifications({ ...notifications, email: checked })
                }
              />
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="space-y-1">
                <Label htmlFor="push-notifications" className="text-sm font-medium">
                  Push Notifications
                </Label>
                <p className="text-xs text-muted-foreground">Browser push notifications</p>
              </div>
              <Switch
                id="push-notifications"
                checked={notifications.push}
                onCheckedChange={(checked) =>
                  setNotifications({ ...notifications, push: checked })
                }
              />
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="space-y-1">
                <Label htmlFor="sms-notifications" className="text-sm font-medium">
                  SMS Notifications
                </Label>
                <p className="text-xs text-muted-foreground">Text message alerts</p>
              </div>
              <Switch
                id="sms-notifications"
                checked={notifications.sms}
                onCheckedChange={(checked) =>
                  setNotifications({ ...notifications, sms: checked })
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Privacy Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Shield className="h-5 w-5 text-primary" />
            <div>
              <CardTitle className="text-lg sm:text-xl">Privacy & Data</CardTitle>
              <CardDescription>Control your data and privacy preferences</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="space-y-1">
                <Label htmlFor="analytics" className="text-sm font-medium">
                  Analytics
                </Label>
                <p className="text-xs text-muted-foreground">Help improve the app</p>
              </div>
              <Switch
                id="analytics"
                checked={privacy.analytics}
                onCheckedChange={(checked) =>
                  setPrivacy({ ...privacy, analytics: checked })
                }
              />
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="space-y-1">
                <Label htmlFor="marketing" className="text-sm font-medium">
                  Marketing
                </Label>
                <p className="text-xs text-muted-foreground">Receive promotional content</p>
              </div>
              <Switch
                id="marketing"
                checked={privacy.marketing}
                onCheckedChange={(checked) =>
                  setPrivacy({ ...privacy, marketing: checked })
                }
              />
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="space-y-1">
                <Label htmlFor="data-sharing" className="text-sm font-medium">
                  Data Sharing
                </Label>
                <p className="text-xs text-muted-foreground">Share data with partners</p>
              </div>
              <Switch
                id="data-sharing"
                checked={privacy.dataSharing}
                onCheckedChange={(checked) =>
                  setPrivacy({ ...privacy, dataSharing: checked })
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Account Information */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <User className="h-5 w-5 text-primary" />
            <div>
              <CardTitle className="text-lg sm:text-xl">Account Information</CardTitle>
              <CardDescription>Your account details and preferences</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
              <input
                id="name"
                type="text"
                defaultValue="John Doe"
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
              <input
                id="email"
                type="email"
                defaultValue="john.doe@example.com"
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="timezone" className="text-sm font-medium">Timezone</Label>
              <select
                id="timezone"
                defaultValue="UTC"
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
              >
                <option value="UTC">UTC</option>
                <option value="EST">Eastern Time</option>
                <option value="PST">Pacific Time</option>
                <option value="GMT">GMT</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="language" className="text-sm font-medium">Language</Label>
              <select
                id="language"
                defaultValue="en"
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Information */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Database className="h-5 w-5 text-primary" />
            <div>
              <CardTitle className="text-lg sm:text-xl">System Information</CardTitle>
              <CardDescription>Technical details about your setup</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 border rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Version</span>
              </div>
              <p className="text-2xl font-bold text-foreground">1.0.0</p>
              <p className="text-xs text-muted-foreground">Current version</p>
            </div>
            
            <div className="p-4 border rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Security</span>
              </div>
              <p className="text-2xl font-bold text-green-600">Active</p>
              <p className="text-xs text-muted-foreground">All systems secure</p>
            </div>
            
            <div className="p-4 border rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Database className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Storage</span>
              </div>
              <p className="text-2xl font-bold text-foreground">2.4 GB</p>
              <p className="text-xs text-muted-foreground">Used of 10 GB</p>
            </div>
            
            <div className="p-4 border rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <SettingsIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Last Sync</span>
              </div>
              <p className="text-2xl font-bold text-foreground">2m ago</p>
              <p className="text-xs text-muted-foreground">Auto-sync enabled</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

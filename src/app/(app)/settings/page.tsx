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
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-3xl font-bold text-foreground">Settings</h1>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Theme Settings */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Appearance
              </CardTitle>
              <CardDescription>
                Customize the look and feel of your application
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {themeOptions.map((option) => {
                  const Icon = option.icon;
                  const isSelected = theme === option.id;
                  
                  return (
                    <div
                      key={option.id}
                      className={cn(
                        "relative p-4 border-2 rounded-lg cursor-pointer transition-all duration-200",
                        isSelected 
                          ? "border-primary bg-primary/5" 
                          : "border-border hover:border-primary/50 hover:bg-accent/50"
                      )}
                      onClick={() => handleThemeChange(option.id)}
                    >
                      {isSelected && (
                        <Badge className="absolute -top-2 -right-2" variant="secondary">
                          Active
                        </Badge>
                      )}
                      
                      <div className="flex items-center gap-3 mb-3">
                        <div className={cn(
                          "p-2 rounded-lg",
                          isSelected ? "bg-primary text-primary-foreground" : "bg-muted"
                        )}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="font-medium text-foreground">{option.name}</h3>
                          <p className="text-sm text-muted-foreground">{option.description}</p>
                        </div>
                      </div>
                      
                      <div className="flex gap-1">
                        {option.colors.map((color, index) => (
                          <div
                            key={index}
                            className="w-6 h-6 rounded border border-border"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Theme Preview</h3>
                <div className={cn(
                  "p-4 rounded-lg border",
                  isDark ? "bg-card text-card-foreground" : "bg-background text-foreground"
                )}>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-medium">Sample Card</h4>
                      <p className="text-sm text-muted-foreground">
                        This is how your content will look with the selected theme
                      </p>
                    </div>
                    <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                      Sample Button
                    </Button>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-3 bg-muted rounded">
                      <div className="text-sm font-medium">Primary</div>
                      <div className="text-xs text-muted-foreground" style={{ color: colors.primary }}>
                        {colors.primary}
                      </div>
                    </div>
                    <div className="p-3 bg-muted rounded">
                      <div className="text-sm font-medium">Secondary</div>
                      <div className="text-xs text-muted-foreground" style={{ color: colors.secondary }}>
                        {colors.secondary}
                      </div>
                    </div>
                    <div className="p-3 bg-muted rounded">
                      <div className="text-sm font-medium">Accent</div>
                      <div className="text-xs text-muted-foreground" style={{ color: colors.accent }}>
                        {colors.accent}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Other Settings */}
        <div className="space-y-6">
          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notifications
              </CardTitle>
              <CardDescription>
                Manage your notification preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="email-notifications">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive updates via email</p>
                </div>
                <Switch
                  id="email-notifications"
                  checked={notifications.email}
                  onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, email: checked }))}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="push-notifications">Push Notifications</Label>
                  <p className="text-sm text-muted-foreground">Browser push notifications</p>
                </div>
                <Switch
                  id="push-notifications"
                  checked={notifications.push}
                  onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, push: checked }))}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="sms-notifications">SMS Notifications</Label>
                  <p className="text-sm text-muted-foreground">Text message alerts</p>
                </div>
                <Switch
                  id="sms-notifications"
                  checked={notifications.sms}
                  onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, sms: checked }))}
                />
              </div>
            </CardContent>
          </Card>

          {/* Privacy */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Privacy
              </CardTitle>
              <CardDescription>
                Control your data and privacy settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="analytics">Analytics</Label>
                  <p className="text-sm text-muted-foreground">Help improve the platform</p>
                </div>
                <Switch
                  id="analytics"
                  checked={privacy.analytics}
                  onCheckedChange={(checked) => setPrivacy(prev => ({ ...prev, analytics: checked }))}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="marketing">Marketing</Label>
                  <p className="text-sm text-muted-foreground">Receive promotional content</p>
                </div>
                <Switch
                  id="marketing"
                  checked={privacy.marketing}
                  onCheckedChange={(checked) => setPrivacy(prev => ({ ...prev, marketing: checked }))}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="data-sharing">Data Sharing</Label>
                  <p className="text-sm text-muted-foreground">Share data with partners</p>
                </div>
                <Switch
                  id="data-sharing"
                  checked={privacy.dataSharing}
                  onCheckedChange={(checked) => setPrivacy(prev => ({ ...prev, dataSharing: checked }))}
                />
              </div>
            </CardContent>
          </Card>

          {/* System Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                System Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Current Theme:</span>
                <span className="font-medium capitalize">{theme}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Dark Mode:</span>
                <span className="font-medium">{isDark ? 'Enabled' : 'Disabled'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Version:</span>
                <span className="font-medium">1.0.0</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

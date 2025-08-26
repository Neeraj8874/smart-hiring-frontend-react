"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  Settings, 
  Menu, 
  LogOut,
  Brain,
  Target,
  FileText,
  RefreshCw,
  BarChart3,
  UserCheck,
  FileSearch,
  Plus,
  Upload,
  ChevronUp,
  ChevronDown
} from "lucide-react";
import { clearAccessToken } from "@/lib/api";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { 
    label: "Overview", 
    href: "/dashboard", 
    icon: LayoutDashboard,
    description: "Dashboard & metrics"
  },
  { 
    label: "Jobs", 
    href: "/jobs", 
    icon: Briefcase,
    description: "Manage postings"
  },
  { 
    label: "Candidates", 
    href: "/candidates", 
    icon: Users,
    description: "Review applications"
  },
  { 
    label: "Analytics", 
    href: "/analytics", 
    icon: Target,
    description: "Insights & reports"
  },
  { 
    label: "Admin", 
    href: "/admin", 
    icon: Settings,
    description: "User & system management"
  },
];

const AI_TOOLS = [
  {
    label: "Smart Match",
    href: "/smart-match",
    icon: Brain,
    description: "AI candidate matching"
  },
  {
    label: "JD Generator",
    href: "/jd-generator",
    icon: FileText,
    description: "AI job descriptions"
  },
  {
    label: "Resume Generator",
    href: "/resume-generator",
    icon: FileSearch,
    description: "AI resume generation"
  },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isPerformanceExpanded, setIsPerformanceExpanded] = useState(true);
  const [loginTime, setLoginTime] = useState<string>("");
  const [isClient, setIsClient] = useState(false);

  const onLogout = () => {
    try {
      clearAccessToken();
      // Expire cookie for middleware guard
      document.cookie = "vrize_token=; path=/; max-age=0";
    } finally {
      router.replace("/login");
    }
  };

  // Set client flag and login time when component mounts
  useEffect(() => {
    setIsClient(true);
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { 
      hour12: true, 
      hour: 'numeric', 
      minute: '2-digit', 
      second: '2-digit' 
    });
    setLoginTime(timeString);
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="hidden md:flex md:w-80 md:flex-col">
        <div className="flex flex-col flex-grow pt-6 bg-white overflow-y-auto border-r border-gray-200">
          {/* Logo and Branding */}
          <div className="flex items-center px-6 mb-8">
            <div className="relative">
              <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
            <div className="ml-3">
              <h1 className="text-xl font-bold text-gray-900">Vrize</h1>
              <p className="text-sm text-gray-500">Smart Hiring Platform</p>
            </div>
          </div>

          {/* Connection Status Card */}
          <div className="px-6 mb-3">
            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium text-green-700">Connected</span>
                  </div>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                </div>
                <p className="text-xs text-green-600 mt-1">
                  Last updated: {isClient ? loginTime : "Loading..."}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Performance Overview Card */}
          <div className="px-6 mb-4">
            <Card className="bg-gray-50 border-gray-200">
              <CardContent className="p-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <BarChart3 className="h-4 w-4 text-red-600" />
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900">This Week Performance</h3>
                      <p className="text-xs text-gray-500">Performance</p>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-6 w-6 p-0"
                    onClick={() => setIsPerformanceExpanded(!isPerformanceExpanded)}
                  >
                    {isPerformanceExpanded ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )}
                  </Button>
                </div>
                {isPerformanceExpanded && (
                  <div className="grid grid-cols-2 gap-4 mt-1">
                    <div>
                      <p className="text-2xl font-bold text-gray-900">0</p>
                      <p className="text-xs text-gray-500">New Apps</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-green-600">0</p>
                      <p className="text-xs text-gray-500">Interviews</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Main Navigation */}
          <div className="px-6 mb-6">
            <h2 className="text-xs font-semibold text-gray-900 uppercase tracking-wider mb-3">
              Main Navigation
            </h2>
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const isActive = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors",
                      isActive
                        ? "bg-red-600 text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "mr-3 flex-shrink-0 h-5 w-5",
                        isActive ? "text-white" : "text-green-600 group-hover:text-green-700"
                      )}
                    />
                    <div className="flex flex-col">
                      <span className="font-medium">{item.label}</span>
                      <span className={cn(
                        "text-xs",
                        isActive ? "text-red-100" : "text-gray-500"
                      )}>
                        {item.description}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* AI Tools */}
          <div className="px-6 mb-6">
            <h2 className="text-xs font-semibold text-gray-900 uppercase tracking-wider mb-3">
              AI Tools
            </h2>
            <nav className="space-y-1">
              {AI_TOOLS.map((item) => {
                const isActive = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors",
                      isActive
                        ? "bg-red-600 text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "mr-3 flex-shrink-0 h-5 w-5",
                        isActive ? "text-white" : "text-green-600 group-hover:text-green-700"
                      )}
                    />
                    <div className="flex flex-col">
                      <span className="font-medium">{item.label}</span>
                      <span className={cn(
                        "text-xs",
                        isActive ? "text-red-100" : "text-gray-500"
                      )}>
                        {item.description}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Action Buttons */}
          <div className="px-6 mb-4">
            <div className="space-y-2">
              <Button className="w-full bg-red-600 hover:bg-red-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                New Job
              </Button>
              <Button variant="outline" className="w-full">
                <Upload className="h-4 w-4 mr-2" />
                Upload Resumes
              </Button>
            </div>
          </div>

          {/* Logout */}
          <div className="mt-auto px-6 pb-6">
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={onLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile sidebar */}
      <Sheet>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden fixed top-4 left-4 z-50"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-80 p-0">
          <div className="flex flex-col h-full">
            {/* Logo and Branding */}
            <div className="flex items-center px-6 py-6 border-b">
              <div className="relative">
                <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                  <Brain className="h-6 w-6 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full"></div>
              </div>
              <div className="ml-3">
                <h1 className="text-xl font-bold text-gray-900">Vrize</h1>
                <p className="text-sm text-gray-500">Smart Hiring Platform</p>
              </div>
            </div>

            <div className="flex-grow overflow-y-auto">
              {/* Connection Status Card */}
              <div className="px-6 py-2">
                <Card className="bg-green-50 border-green-200">
                  <CardContent className="p-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-sm font-medium text-green-700">Connected</span>
                      </div>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <RefreshCw className="h-3 w-3" />
                      </Button>
                    </div>
                    <p className="text-xs text-green-600 mt-1">
                      Last updated: {isClient ? loginTime : "Loading..."}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Performance Overview Card */}
              <div className="px-6 py-2">
                <Card className="bg-gray-50 border-gray-200">
                  <CardContent className="p-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <BarChart3 className="h-4 w-4 text-red-600" />
                        <div>
                          <h3 className="text-sm font-semibold text-gray-900">This Week Performance</h3>
                          <p className="text-xs text-gray-500">Performance</p>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-6 w-6 p-0"
                        onClick={() => setIsPerformanceExpanded(!isPerformanceExpanded)}
                      >
                        {isPerformanceExpanded ? (
                          <ChevronUp className="h-3 w-3" />
                        ) : (
                          <ChevronDown className="h-3 w-3" />
                        )}
                      </Button>
                    </div>
                    {isPerformanceExpanded && (
                      <div className="grid grid-cols-2 gap-4 mt-1">
                        <div>
                          <p className="text-2xl font-bold text-gray-900">0</p>
                          <p className="text-xs text-gray-500">New Apps</p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-green-600">0</p>
                          <p className="text-xs text-gray-500">Interviews</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Main Navigation */}
              <div className="px-6 py-4">
                <h2 className="text-xs font-semibold text-gray-900 uppercase tracking-wider mb-3">
                  Main Navigation
                </h2>
                <nav className="space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const isActive = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors",
                          isActive
                            ? "bg-red-600 text-white"
                            : "text-gray-700 hover:bg-gray-100"
                        )}
                      >
                        <item.icon
                          className={cn(
                            "mr-3 flex-shrink-0 h-5 w-5",
                            isActive ? "text-white" : "text-green-600 group-hover:text-green-700"
                          )}
                        />
                        <div className="flex flex-col">
                          <span className="font-medium">{item.label}</span>
                          <span className={cn(
                            "text-xs",
                            isActive ? "text-red-100" : "text-gray-500"
                          )}>
                            {item.description}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* AI Tools */}
              <div className="px-6 py-4">
                <h2 className="text-xs font-semibold text-gray-900 uppercase tracking-wider mb-3">
                  AI Tools
                </h2>
                <nav className="space-y-1">
                  {AI_TOOLS.map((item) => {
                    const isActive = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors",
                          isActive
                            ? "bg-red-600 text-white"
                            : "text-gray-700 hover:bg-gray-100"
                        )}
                      >
                        <item.icon
                          className={cn(
                            "mr-3 flex-shrink-0 h-5 w-5",
                            isActive ? "text-white" : "text-green-600 group-hover:text-green-700"
                          )}
                        />
                        <div className="flex flex-col">
                          <span className="font-medium">{item.label}</span>
                          <span className={cn(
                            "text-xs",
                            isActive ? "text-red-100" : "text-gray-500"
                          )}>
                            {item.description}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* Action Buttons */}
              <div className="px-6 py-4">
                <div className="space-y-2">
                  <Button className="w-full bg-red-600 hover:bg-red-700 text-white">
                    <Plus className="h-4 w-4 mr-2" />
                    New Job
                  </Button>
                  <Button variant="outline" className="w-full">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Resumes
                  </Button>
                </div>
              </div>
            </div>

            {/* Logout */}
            <div className="flex-shrink-0 p-6 border-t">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={onLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main content */}
      <div className="flex-1 flex flex-col md:ml-0">
        {/* Top Header - Desktop & Mobile */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  {NAV_ITEMS.find(item => pathname.startsWith(item.href))?.label || "Dashboard"}
                </h1>
                <p className="text-sm text-gray-500">
                  {NAV_ITEMS.find(item => pathname.startsWith(item.href))?.description || "Manage your hiring process"}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Search */}
              <div className="hidden md:flex relative">
                <input
                  type="text"
                  placeholder="Search jobs, candidates..."
                  className="w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
                <FileSearch className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              </div>
              
              {/* Notifications */}
              <Button variant="ghost" size="sm" className="relative">
                <Settings className="h-5 w-5" />
                <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full text-xs">
                  3
                </Badge>
              </Button>
              
              {/* Settings */}
              <Button variant="ghost" size="sm">
                <Settings className="h-5 w-5" />
              </Button>
              
              {/* User Profile */}
              <div className="flex items-center space-x-3">
                <div className="text-right hidden md:block">
                  <p className="text-sm font-medium text-gray-900">Test User1</p>
                  <p className="text-xs text-gray-500">HR Manager</p>
                </div>
                <Avatar className="h-8 w-8">
                  <AvatarFallback>TU</AvatarFallback>
                </Avatar>
                <Button variant="ghost" size="sm" onClick={onLogout}>
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}



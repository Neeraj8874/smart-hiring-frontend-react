"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  ChevronUp,
  ChevronDown,
  Sun,
  Moon,
  User,
  Shield,
  CreditCard,
  HelpCircle,
  ChevronRight,
  Bell,
  Sliders,
  X
} from "lucide-react";
import { clearAccessToken } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useTheme } from "@/lib/theme";
import { useUser } from "@/lib/user-context";
import { useConfig } from "@/lib/config-context";
import { CommandPalette } from "@/components/CommandPalette";
import { useQuery } from "@tanstack/react-query";
import { jobsAPI, candidatesAPI } from "@/lib/api-services";

// Utility function to get user initials
const getUserInitials = (name: string): string => {
  if (!name) return "U";
  const nameParts = name.trim().split(' ');
  if (nameParts.length >= 2) {
    return (nameParts[0].charAt(0) + nameParts[nameParts.length - 1].charAt(0)).toUpperCase();
  }
  return name.charAt(0).toUpperCase();
};

const NAV_ITEMS = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    description: "Insights & metrics"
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
    description: "Manage applications"
  },
  {
    label: "Reports",
    href: "/reports",
    icon: FileText,
    description: "Job reports & analytics",
    subItems: [
      {
        label: "Job Reports",
        href: "/reports?type=job-reports",
        description: "Jobs, customers & projects"
      },
      {
        label: "Candidate Reports",
        href: "/reports?type=candidate-reports",
        description: "candidates, name & address"
      },
      {
        label: "Evalution Reports",
        href: "/reports?type=candidate-score",
        description: "candidates score and reports"
      }
    ]
  },

  // { 
  //   label: "Analytics", 
  //   href: "/analytics", 
  //   icon: Target,
  //   description: "Insights & reports"
  // },
  // { 
  //   label: "Admin", 
  //   href: "/admin", 
  //   icon: Settings,
  //   description: "User & system management",
  //   subItems: [
  //     {
  //       label: "User Role Management",
  //       href: "/admin",
  //       description: "Users, roles & permissions"
  //     },
  //     {
  //       label: "Meta Data",
  //       href: "/admin/meta",
  //       description: "Job metadata management"
  //     }
  //   ]
  // },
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
  const searchParams = useSearchParams();
  const { theme, setTheme, isDark } = useTheme();
  const { user, isLoading: userLoading, clearUser } = useUser();
  const { config } = useConfig();
  const [isPerformanceExpanded, setIsPerformanceExpanded] = useState(true);
  const [loginTime, setLoginTime] = useState<string>("");
  const [isClient, setIsClient] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [isMac, setIsMac] = useState(false);
  const [reportType, setReportType] = useState<string>('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Auto-expand Reports section when on a reports page
  useEffect(() => {
    if (pathname === '/reports') {
      setExpandedItems(prev => new Set([...prev, '/reports']));
    }
  }, [pathname]);

  // Fetch jobs and candidates data for sidebar counts
  const { data: jobsResponse } = useQuery({
    queryKey: ["jobs", "count"],
    queryFn: () => jobsAPI.fetchAll({ page: 1, limit: 1 }),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: candidatesResponse } = useQuery({
    queryKey: ["candidates", "count"],
    queryFn: () => candidatesAPI.fetchAll({}),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Extract counts from API responses
  const jobsCount = (jobsResponse?.data as any)?.totalItems || jobsResponse?.data?.pagination?.totalItems || 0;
  const candidatesCount = (candidatesResponse?.data as any)?.totalItems || candidatesResponse?.data?.pagination?.totalItems || 0;

  const onLogout = () => {
    try {
      clearAccessToken();
      // Expire cookie for middleware guard
      document.cookie = "vrize_token=; path=/; max-age=0";
      // Clear user data from context
      clearUser();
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

    // Detect if user is on Mac
    setIsMac(navigator.platform.toUpperCase().indexOf('MAC') >= 0);
  }, []);

  // Safely handle search params on client side
  useEffect(() => {
    if (isClient) {
      const type = searchParams.get('type') || '';
      setReportType(type);
    }
  }, [searchParams, isClient]);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <div className="hidden md:flex md:w-72 md:flex-col">
        <div className="flex flex-col flex-grow pt-4 bg-background overflow-y-auto border-r border-sidebar-border">
          {/* Logo and Branding */}
          <div className="flex items-center px-4 mb-4">
            <div className="relative">
              <div className="w-10 h-10 flex items-center justify-center">
                <Image
                  src="/logo.svg"
                  alt="Vrize Logo"
                  width={40}
                  height={40}
                />
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
            <div className="ml-3">
              <h1 className="text-xl font-bold text-sidebar-foreground">Vrize</h1>
              <p className="text-sm text-muted-foreground">Smart Hiring Platform</p>
            </div>
          </div>

          {/* Connection Status Card */}
          {/* <div className="px-4 mb-3">
            <Card className="bg-emerald-50 border-emerald-200 dark:bg-emerald-950 dark:border-emerald-800">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Connected</span>
                  </div>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                </div>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                  Last updated: {isClient ? loginTime : "Loading..."}
                </p>
              </CardContent>
            </Card>
          </div> */}

          {/* Performance Overview Card */}
          {/* <div className="px-4 mb-4">
            <Card className="bg-muted border-border">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <BarChart3 className="h-4 w-4 text-primary" />
                    <div>
                      <h3 className="text-sm font-semibold text-card-foreground">This Week</h3>
                      <p className="text-xs text-muted-foreground">Performance</p>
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
                      <p className="text-2xl font-bold text-card-foreground">0</p>
                      <p className="text-xs text-muted-foreground">New Apps</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-green-600">0</p>
                      <p className="text-xs text-muted-foreground">Interviews</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div> */}

          {/* Main Navigation */}
          <div className="px-4 mb-4">
            <h2 className="text-xs font-semibold text-sidebar-foreground uppercase tracking-wider mb-2">
              Main Navigation
            </h2>
            <nav className="space-y-0.5">
              {NAV_ITEMS.map((item) => {
                const isActive = pathname.startsWith(item.href);
                const hasSubItems = item.subItems && item.subItems.length > 0;
                const isExpanded = expandedItems.has(item.href);

                return (
                  <div key={item.href}>
                    <div
                      className={cn(
                        "group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer",
                        isActive
                          ? "bg-sidebar-primary text-sidebar-primary-foreground"
                          : "text-sidebar-foreground hover:bg-accent/50"
                      )}
                      onClick={() => {
                        if (hasSubItems) {
                          const newExpanded = new Set(expandedItems);
                          if (isExpanded) {
                            newExpanded.delete(item.href);
                          } else {
                            newExpanded.add(item.href);
                          }
                          setExpandedItems(newExpanded);
                        } else {
                          router.push(item.href);
                        }
                      }}
                    >
                      <div className={cn(
                        "mr-2 flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center",
                        isActive
                          ? "bg-white/20"
                          : "bg-sidebar-accent"
                      )}>
                        <item.icon
                          className={cn(
                            "h-3 w-3",
                            isActive ? "text-white" : "text-sidebar-accent-foreground"
                          )}
                        />
                      </div>
                      <div className="flex flex-col flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{item.label}</span>
                          {item.href === "/jobs" && jobsCount > 0 && (
                            <Badge variant="secondary" className="ml-2 bg-green-100 text-green-800 text-xs">
                              {jobsCount}
                            </Badge>
                          )}
                          {item.href === "/candidates" && candidatesCount > 0 && (
                            <Badge variant="secondary" className="ml-2 bg-green-100 text-green-800 text-xs">
                              {candidatesCount}
                            </Badge>
                          )}
                        </div>
                        <span className={cn(
                          "text-xs",
                          isActive ? "text-sidebar-primary-foreground/80" : "text-muted-foreground"
                        )}>
                          {item.description}
                        </span>
                      </div>
                      {hasSubItems && (
                        <ChevronRight className={cn(
                          "h-4 w-4 transition-transform",
                          isExpanded ? "rotate-90" : "",
                          isActive ? "text-sidebar-primary-foreground" : "text-sidebar-accent-foreground group-hover:text-sidebar-foreground"
                        )} />
                      )}
                    </div>

                    {/* Sub-navigation */}
                    {hasSubItems && isExpanded && (
                      <div className="ml-6 mt-1 space-y-1">
                        {item.subItems.map((subItem) => {
                          // For Reports sub-items, check if the current URL matches the sub-item href
                          const isSubActive = subItem.href.includes('?')
                            ? pathname === subItem.href.split('?')[0] && reportType === subItem.href.split('?')[1].split('=')[1]
                            : pathname === subItem.href;
                          return (
                            <Link
                              key={subItem.href}
                              href={subItem.href}
                              className={cn(
                                "group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                                isSubActive
                                  ? "text-sidebar-primary"
                                  : "text-sidebar-foreground/70 hover:text-sidebar-foreground"
                              )}
                            >
                              <div className="flex flex-col">
                                <span className="font-medium">{subItem.label}</span>
                                <span className={cn(
                                  "text-xs",
                                  isSubActive ? "text-sidebar-primary/80" : "text-muted-foreground"
                                )}>
                                  {subItem.description}
                                </span>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* AI Tools */}
          {config.showAITools && (
            <div className="px-4 mb-4">
              <h2 className="text-xs font-semibold text-sidebar-foreground uppercase tracking-wider mb-2">
                AI Tools
              </h2>
              <nav className="space-y-0.5">
                {AI_TOOLS.map((item) => {
                  const isActive = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                        isActive
                          ? "bg-sidebar-primary text-sidebar-primary-foreground"
                          : "text-sidebar-foreground hover:bg-accent/50"
                      )}
                    >
                      <div className={cn(
                        "mr-2 flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center",
                        isActive
                          ? "bg-white/20"
                          : "bg-sidebar-accent"
                      )}>
                        <item.icon
                          className={cn(
                            "h-3 w-3",
                            isActive ? "text-white" : "text-sidebar-accent-foreground"
                          )}
                        />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium">{item.label}</span>
                        <span className={cn(
                          "text-xs",
                          isActive ? "text-sidebar-primary-foreground/80" : "text-muted-foreground"
                        )}>
                          {item.description}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </nav>
            </div>
          )}


        </div>
      </div>

      {/* Mobile sidebar */}
      <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className={`md:hidden fixed top-3 left-2 z-40 bg-background/95 backdrop-blur-sm border border-border/50 transition-opacity ${isMobileMenuOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0 bg-background z-50">
          <div className="flex flex-col h-full">
            {/* Logo and Branding */}
            <div className="flex items-center justify-between px-4 py-4 border-b">
              <div className="flex items-center">
                <div className="relative">
                  <div className="w-10 h-10 flex items-center justify-center">
                    {/* <Brain className="h-6 w-6 text-white" /> */}
                    <Image
                      src="/logo.svg"
                      alt="Vrize Logo"
                      width={40}
                      height={40}
                    />
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary/60 rounded-full"></div>
                </div>
                <div className="ml-3">
                  <h1 className="text-xl font-bold text-foreground">Vrize</h1>
                  <p className="text-sm text-muted-foreground">Smart Hiring Platform</p>
                </div>
              </div>
              {/* <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </Button> */}
            </div>

            <div className="flex-grow overflow-y-auto">
              {/* Connection Status Card */}
              {/* <div className="px-4 py-2">
                <Card className="bg-emerald-50 border-emerald-200">
                  <CardContent className="p-3">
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
              </div> */}

              {/* Performance Overview Card */}
              {/* <div className="px-4 py-2">
                <Card className="bg-sidebar-accent border-sidebar-border">
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <BarChart3 className="h-4 w-4 text-sidebar-primary" />
                        <div>
                          <h3 className="text-sm font-semibold text-sidebar-foreground">This Week</h3>
                          <p className="text-xs text-muted-foreground">Performance</p>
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
                          <p className="text-2xl font-bold text-sidebar-foreground">0</p>
                          <p className="text-xs text-muted-foreground">New Apps</p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-green-600">0</p>
                          <p className="text-xs text-muted-foreground">Interviews</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div> */}

              {/* Main Navigation */}
              <div className="px-4 py-4">
                <h2 className="text-xs font-semibold text-sidebar-foreground uppercase tracking-wider mb-2">
                  Main Navigation
                </h2>
                <nav className="space-y-0.5">
                  {NAV_ITEMS.map((item) => {
                    const isActive = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors",
                          isActive
                            ? "bg-sidebar-primary text-sidebar-primary-foreground"
                            : "text-sidebar-foreground hover:bg-accent/50"
                        )}
                      >
                        <div className={cn(
                          "mr-3 flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center",
                          isActive
                            ? "bg-white/20"
                            : "bg-sidebar-accent"
                        )}>
                          <item.icon
                            className={cn(
                              "h-4 w-4",
                              isActive ? "text-white" : "text-sidebar-accent-foreground"
                            )}
                          />
                        </div>
                        <div className="flex flex-col flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{item.label}</span>
                            {item.href === "/jobs" && jobsCount > 0 && (
                              <Badge variant="secondary" className="ml-2 bg-green-100 text-green-800 text-xs">
                                {jobsCount}
                              </Badge>
                            )}
                            {item.href === "/candidates" && candidatesCount > 0 && (
                              <Badge variant="secondary" className="ml-2 bg-green-100 text-green-800 text-xs">
                                {candidatesCount}
                              </Badge>
                            )}
                          </div>
                          <span className={cn(
                            "text-xs",
                            isActive ? "text-sidebar-primary-foreground/80" : "text-muted-foreground"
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
              {config.showAITools && (
                <div className="px-6 py-4">
                  <h2 className="text-xs font-semibold text-sidebar-foreground uppercase tracking-wider mb-3">
                    AI Tools
                  </h2>
                  <nav className="space-y-0.5">
                    {AI_TOOLS.map((item) => {
                      const isActive = pathname.startsWith(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={cn(
                            "group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                            isActive
                              ? "bg-sidebar-primary text-sidebar-primary-foreground"
                              : "text-sidebar-foreground hover:bg-accent/50"
                          )}
                        >
                          <div className={cn(
                            "mr-2 flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center",
                            isActive
                              ? "bg-white/20"
                              : "bg-sidebar-accent"
                          )}>
                            <item.icon
                              className={cn(
                                "h-3 w-3",
                                isActive ? "text-white" : "text-sidebar-accent-foreground"
                              )}
                            />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-medium">{item.label}</span>
                            <span className={cn(
                              "text-xs",
                              isActive ? "text-sidebar-primary-foreground/80" : "text-muted-foreground"
                            )}>
                              {item.description}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </nav>
                </div>
              )}


            </div>

            {/* User Profile */}
            <div className="flex-shrink-0 p-4 border-t">
              <div className="flex items-center space-x-3 mb-4">
                <Avatar className="h-10 w-10">
                  <AvatarImage src="/api/avatar" alt="User avatar" />
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {userLoading ? "..." : getUserInitials(user?.name || "")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {userLoading ? "Loading..." : user?.name || "Unknown User"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {userLoading ? "..." : user?.userRoles?.[0]?.role?.name || "No role"}
                  </p>
                </div>
              </div>

              {/* User Roles */}
              <div className="mb-4">
                <p className="text-xs font-medium text-muted-foreground mb-2">Roles</p>
                <div className="flex flex-wrap gap-1">
                  {userLoading ? (
                    <Badge variant="secondary" className="text-xs">Loading...</Badge>
                  ) : user?.userRoles && user.userRoles.length > 0 ? (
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


            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main content */}
      <div className="flex-1 flex flex-col md:ml-0">
        {/* Top Header - Desktop & Mobile */}
        <div className="bg-background border-b border-border px-3 sm:px-4 md:px-6 py-3 md:py-4 relative">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2 md:space-x-4 pl-12 md:pl-0">
              <div>
                {/* Breadcrumb Navigation */}
                <div className="flex items-center space-x-1 md:space-x-2 text-xs md:text-sm">
                  <Link
                    href="/dashboard"
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Dashboard
                  </Link>
                  <div className="w-px h-4 bg-border"></div>
                  <span className="text-foreground font-medium">
                    {pathname === "/dashboard" ? "Overview" : NAV_ITEMS.find(item => pathname.startsWith(item.href))?.label || "Overview"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-4">
              {/* Command Palette Trigger */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if ((window as any).openCommandPalette) {
                    (window as any).openCommandPalette();
                  }
                }}
                className="hidden md:flex items-center gap-2 text-muted-foreground"
              >
                <FileSearch className="h-4 w-4" />
                <span>Search</span>
                <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                  <span className="text-xs">
                    {isClient && isMac ? '⌘' : 'Ctrl'}
                  </span>K
                </kbd>
              </Button>

              {/* Mobile Search Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if ((window as any).openCommandPalette) {
                    (window as any).openCommandPalette();
                  }
                }}
                className="md:hidden"
              >
                <FileSearch className="h-4 w-4" />
              </Button>

              {/* Mobile Settings */}
              <Button variant="ghost" size="sm" asChild className="md:hidden">
                <Link href="/settings">
                  <Settings className="h-4 w-4" />
                </Link>
              </Button>

              {/* Notifications */}
              <Button variant="ghost" size="sm" className="relative">
                <Bell className="h-4 w-4 md:h-5 md:w-5" />
                <Badge className="absolute -top-1 -right-1 h-4 w-4 md:h-5 md:w-5 rounded-full text-xs">
                  0
                </Badge>
              </Button>

              {/* Theme Toggle */}
              {config.showDarkMode && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setTheme(isDark ? 'default' : 'dark')}
                  title={`Switch to ${isDark ? 'default' : 'dark'} theme`}
                  className="hidden sm:flex"
                >
                  {isDark ? <Sun className="h-4 w-4 md:h-5 md:w-5" /> : <Moon className="h-4 w-4 md:h-5 md:w-5" />}
                </Button>
              )}

              {/* Settings */}
              <Button variant="ghost" size="sm" asChild className="hidden sm:flex">
                <Link href="/settings">
                  <Settings className="h-4 w-4 md:h-5 md:w-5" />
                </Link>
              </Button>

              {/* Configuration */}
              <Button variant="ghost" size="sm" asChild className="hidden sm:flex">
                <Link href="/configure">
                  <Sliders className="h-4 w-4 md:h-5 md:w-5" />
                </Link>
              </Button>

              {/* User Profile Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 md:h-10 md:w-10 rounded-full">
                    <Avatar className="h-8 w-8 md:h-10 md:w-10">
                      <AvatarImage src="/api/avatar" alt="User avatar" />
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs md:text-sm">
                        {userLoading ? "..." : getUserInitials(user?.name || "")}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-72 md:w-80" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {userLoading ? "Loading..." : user?.name || "Unknown User"}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {userLoading ? "..." : user?.email || "No email"}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />

                  {/* User Roles */}
                  <div className="px-2 py-1.5">
                    <p className="text-xs font-medium text-muted-foreground mb-2">Roles</p>
                    <div className="flex flex-wrap gap-1">
                      {userLoading ? (
                        <Badge variant="secondary" className="text-xs">Loading...</Badge>
                      ) : user?.userRoles && user.userRoles.length > 0 ? (
                        user.userRoles.map((userRole, index) => (
                          <Badge key={index} variant="secondary" className="text-xs bg-[#0d9488] text-white border-[#0d9488]">
                            {userRole.role?.name || userRole.role?.key || "Unknown Role"}
                          </Badge>
                        ))
                      ) : (
                        <Badge variant="secondary" className="text-xs">No roles assigned</Badge>
                      )}
                    </div>
                  </div>

                  <DropdownMenuSeparator />

                  {/* Account Options */}
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="flex items-center">
                      <User className="mr-2 h-4 w-4" />
                      <span>Profile</span>
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem asChild>
                    <Link href="/settings" className="flex items-center">
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Settings</span>
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  {/* Help & Support */}
                  <DropdownMenuItem asChild>
                    <Link href="/help" className="flex items-center">
                      <HelpCircle className="mr-2 h-4 w-4" />
                      <span>Help & Support</span>
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  {/* Logout */}
                  <DropdownMenuItem
                    onClick={onLogout}
                    className="text-destructive focus:text-destructive"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>

                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>

      {/* Command Palette */}
      <CommandPalette />
    </div>
  );
}



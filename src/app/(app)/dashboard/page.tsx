"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  TrendingUp,
  TrendingDown,
  Users,
  Briefcase,
  FileText,
  Clock,
  RefreshCw,
  Eye,
  Mail,
  Phone,
  Plus,
  Upload,
  Settings,
  LogOut,
  Brain,
  Target,
  FileSearch,
  BarChart3,
  LineChart,
  User,
  Building
} from "lucide-react";
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  LineChart as RechartsLineChart,
  Line,
  Area,
  AreaChart
} from "recharts";
import { jobsAPI, jobsMetaAPI, candidatesAPI, dashboardAPI } from "@/lib/api-services";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

export default function DashboardPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  // Get user data from localStorage or context
  const [userName, setUserName] = useState("User");

  useEffect(() => {
    // Try to get user name from localStorage or other sources
    const token = localStorage.getItem('vrize_token');
    if (token) {
      try {
        // Try to decode JWT token to get user info
        const tokenParts = token.split('.');
        if (tokenParts.length === 3) {
          const payload = JSON.parse(atob(tokenParts[1]));
          if (payload.name) {
            setUserName(payload.name);
          } else if (payload.email) {
            // Extract name from email if available
            const emailName = payload.email.split('@')[0];
            setUserName(emailName.charAt(0).toUpperCase() + emailName.slice(1));
          }
        }
      } catch (error) {
        console.error('Error parsing user data:', error);
        // Fallback to a default name
        setUserName("User");
      }
    }
  }, []);

  // Fetch dashboard data
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["dashboard", "metrics", refreshKey],
    queryFn: () => dashboardAPI.getMetrics(),
  });

  // Fetch recent jobs
  const { data: jobsData, isLoading: jobsLoading } = useQuery({
    queryKey: ["jobs", "recent", refreshKey],
    queryFn: () => jobsAPI.getPreview({ page: 1, limit: 5 }),
  });

  // Fetch recent candidates
  const { data: candidatesData, isLoading: candidatesLoading } = useQuery({
    queryKey: ["candidates", "recent", refreshKey],
    queryFn: () => candidatesAPI.fetchAll({}),
  });

  // Fetch metadata for enhanced display
  const { data: jobRolesResponse } = useQuery({
    queryKey: ["job-roles"],
    queryFn: () => jobsMetaAPI.getJobRoles(),
  });

  const { data: projectsResponse } = useQuery({
    queryKey: ["projects"],
    queryFn: () => jobsMetaAPI.getProjects(),
  });

  // Extract data from nested responses
  const jobRoles = Array.isArray(jobRolesResponse) ? jobRolesResponse : (jobRolesResponse as any)?.data || [];
  const projects = Array.isArray(projectsResponse) ? projectsResponse : (projectsResponse as any)?.data || [];

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  // Mock data for charts (replace with real data when available)
  const applicationsByStatus = [
    { name: 'Applied', value: 45, color: '#0088FE' },
    { name: 'Screening', value: 25, color: '#00C49F' },
    { name: 'Interviewing', value: 15, color: '#FFBB28' },
    { name: 'Offered', value: 10, color: '#FF8042' },
    { name: 'Hired', value: 5, color: '#8884D8' }
  ];

  const topDepartments = [
    { name: 'Engineering', applications: 120, growth: 12 },
    { name: 'Sales', applications: 85, growth: 8 },
    { name: 'Marketing', applications: 65, growth: -3 },
    { name: 'HR', applications: 45, growth: 15 },
    { name: 'Finance', applications: 35, growth: 5 }
  ];

  const hiringTrends = [
    { month: 'Jan', hired: 12, applied: 150 },
    { month: 'Feb', hired: 18, applied: 180 },
    { month: 'Mar', hired: 15, applied: 160 },
    { month: 'Apr', hired: 22, applied: 200 },
    { month: 'May', hired: 25, applied: 220 },
    { month: 'Jun', hired: 30, applied: 250 }
  ];

  const getJobRoleName = (jobRoleId: string) => {
    if (!Array.isArray(jobRoles)) {
      console.warn('jobRoles is not an array:', jobRoles);
      return 'Unknown Role';
    }
    return jobRoles.find((role: any) => role.id === jobRoleId)?.name || 'Unknown Role';
  };

  const getProjectName = (projectId: string) => {
    if (!Array.isArray(projects)) {
      console.warn('projects is not an array:', projects);
      return 'Unknown Project';
    }
    return projects.find((project: any) => project.id === projectId)?.name || 'Unknown Project';
  };

  const MetricCard = ({ 
    title, 
    value, 
    subtitle, 
    icon: Icon, 
    color = 'blue', 
    trend = 0,
    loading = false 
  }: {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: any;
    color?: string;
    trend?: number;
    loading?: boolean;
  }) => (
    <Card className="h-full hover:shadow-md transition-shadow duration-200 border-0 shadow-sm">
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <p className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wide">
              {title}
            </p>
            {loading ? (
              <div className="w-12 h-6 bg-gray-200 rounded animate-pulse" />
            ) : (
              <p className={`text-2xl font-bold text-${color}-600 mb-1`}>
                {value}
              </p>
            )}
            {subtitle && (
              <p className="text-xs text-muted-foreground mb-2">
                {subtitle}
              </p>
            )}
            {trend !== 0 && (
              <div className="flex items-center space-x-1">
                {trend > 0 ? (
                  <TrendingUp className="h-3 w-3 text-green-600" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-600" />
                )}
                <span 
                  className={`text-xs font-medium ${
                    trend > 0 ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {Math.abs(trend)}% from last month
                </span>
              </div>
            )}
          </div>
          <div className={`p-2 rounded-lg bg-${color}-50 ml-3`}>
            <Icon className={`h-5 w-5 text-${color}-600`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  // Debug: Log API data
  console.log('Dashboard Data:', {
    metrics,
    jobs: jobsData,
    candidates: candidatesData,
    jobRoles,
    projects,
    jobsLoading,
    candidatesLoading,
    metricsLoading
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Main Content */}
      <div className="p-6">
        {/* Header */}
        <div className="mb-6 flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Hi, {userName}!</h2>
            <p className="text-gray-600">
              Welcome back! Here's what's happening with your hiring.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <MetricCard
            title="Total Applications"
            value={metrics?.totalApplications || 10}
            subtitle="This month"
            icon={FileText}
            color="blue"
            trend={12}
            loading={metricsLoading}
          />
          <MetricCard
            title="Active Jobs"
            value={metrics?.totalJobs || 0}
            subtitle="Open positions"
            icon={Briefcase}
            color="green"
            trend={0}
            loading={metricsLoading}
          />
          <MetricCard
            title="Avg. Time to Hire"
            value={`${metrics?.averageTimeToHire || 18} days`}
            subtitle="Average duration"
            icon={Clock}
            color="gray"
            trend={-2}
            loading={metricsLoading}
          />
          <MetricCard
            title="Success Rate"
            value={`${metrics?.hiringRate || 0}%`}
            subtitle="Hiring efficiency"
            icon={TrendingUp}
            color="gray"
            trend={1.2}
            loading={metricsLoading}
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Hiring Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Hiring Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsLineChart data={hiringTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <RechartsTooltip />
                  <Line 
                    type="monotone" 
                    dataKey="applied" 
                    stroke="#3B82F6" 
                    strokeWidth={2}
                    name="Applications"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="hired" 
                    stroke="#10B981" 
                    strokeWidth={2}
                    name="Hires"
                  />
                </RechartsLineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Top Skills in Demand */}
          <Card>
            <CardHeader>
              <CardTitle>Top Skills in Demand</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={topDepartments}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <RechartsTooltip />
                  <Bar dataKey="applications" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Jobs */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Job Postings</CardTitle>
            </CardHeader>
            <CardContent>
              {jobsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                  ))}
                </div>
              ) : (jobsData?.data?.data || []).length === 0 ? (
                <div className="text-center py-8">
                  <Briefcase className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">No recent jobs</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {(jobsData?.data?.data || []).slice(0, 5).map((job: any) => (
                    <div key={job.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">
                          {getJobRoleName(job.jobRoleId)}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {getProjectName(job.projectId)}
                        </p>
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge variant={job.status === 'OPEN' ? 'default' : 'secondary'}>
                            {job.status}
                          </Badge>
                          {job.isTestRequired && (
                            <Badge variant="outline">Test Required</Badge>
                          )}
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Candidates */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Candidates</CardTitle>
            </CardHeader>
            <CardContent>
              {candidatesLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                  ))}
                </div>
              ) : (candidatesData?.data?.candidates || []).length === 0 ? (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">No recent candidates</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {(candidatesData?.data?.candidates || []).slice(0, 5).map((candidate: any) => (
                    <div key={candidate.candidateJobId || candidate.candidate?.id || candidate.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                      <Avatar>
                        <AvatarFallback>
                          {candidate?.name?.charAt(0) || 'C'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">
                          {candidate?.name || 'Unknown Candidate'}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {candidate?.email || 'No email'}
                        </p>
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge 
                            variant={
                              candidate?.status === 'HIRED' ? 'default' : 
                              candidate?.status === 'INTERVIEWING' ? 'secondary' : 'outline'
                            }
                          >
                            {candidate?.status || 'Unknown'}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {candidate?.experience || 0} years exp
                          </span>
                        </div>
                      </div>
                      <div className="flex space-x-1">
                        <Button variant="ghost" size="sm">
                          <Mail className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Phone className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}



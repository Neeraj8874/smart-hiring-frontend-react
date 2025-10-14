"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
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
  RefreshCw,
  Eye,
  Mail,
  Phone,
  Plus,
  Upload,
  Settings,
  BarChart3,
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
  Tooltip,
  Legend,
  PieLabelRenderProps,
} from "recharts";
import { jobsMetaAPI, dashboardAPI } from "@/lib/api-services";

import { useUser } from "@/lib/user-context";
import { usePageTitle } from "@/hooks/usePageTitle";
import Link from "next/link";
import { text } from "stream/consumers";

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#8884D8",
  "#82CA9D",
];

// Define proper types for job and candidate data
interface JobData {
  jobId: string;
  jobTitle: string;
  customerName: string;
  location: string;
  jobType: string;
  status: string;
  totalApplications: number;
  postedAt: string;
  lastUpdated: string;
  isTestRequired?: boolean;
}

interface CandidateData {
  candidateId: string;
  candidateName?: string;
  email?: string;
  status?: string;
  phone?: string;
  appliedJobId?: string;
}

export default function DashboardPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const { user, isLoading: userLoading } = useUser();

  // Set page title
  usePageTitle("Dashboard - Vrize Smart Hiring");

  // Detect mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Get user name from user context
  const userName = userLoading ? "User" : user?.name || "User";

  // Fetch dashboard analytics data
  const {
    data: analytics,
    isLoading: analyticsLoading,
    error: analyticsError,
  } = useQuery({
    queryKey: ["dashboard", "analytics", refreshKey],
    queryFn: () => dashboardAPI.getAnalytics(),
    retry: 2,
    retryDelay: 1000,
  });


  // Fetch dashboard metrics data (fallback)
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["dashboard", "metrics", refreshKey],
    queryFn: () => dashboardAPI.getMetrics(),
  });

  // Recent jobs data from analytics - using recentJobPostings from API response
  const recentJobs =
    (analytics as any)?.data?.recentJobPostings?.jobs ||
    (analytics as any)?.recentJobPostings?.jobs || [];

  // Recent candidates data from analytics
  const recentCandidates =
    (analytics as any)?.data?.recentCandidates?.candidates ||
    (analytics as any)?.recentCandidates?.candidates?.slice(0, 5) || [];


  const jobOpeningsDistribution =
    (analytics as any)?.data?.jobOpeningsDistribution ||
    (analytics as any)?.jobOpeningsDistribution || [];

  const hiringTrends =
    (analytics as any)?.data?.hiringTrends ||
    (analytics as any)?.hiringTrends || [];

  const avgTimeToHire =
    (analytics as any)?.data?.avgTimeToHire ||
    (analytics as any)?.avgTimeToHire || [];

  const successRate =
    (analytics as any)?.data?.successRate ||
    (analytics as any)?.successRate || [];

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
  const jobRoles = Array.isArray(jobRolesResponse)
    ? jobRolesResponse
    : (jobRolesResponse as any)?.data || [];
  const projects = Array.isArray(projectsResponse)
    ? projectsResponse
    : (projectsResponse as any)?.data || [];

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  // Analytics data is now fetched from the backend API

  // Mock data for charts (keeping original data)
  const applicationsByStatus = [
    { status: "Applied", count: 45 },
    { status: "Screening", count: 23 },
    { status: "Interviewing", count: 18 },
    { status: "Offered", count: 8 },
    { status: "Hired", count: 12 },
  ];

  const topDepartments = [
    { name: "Engineering", count: 25 },
    { name: "Sales", count: 18 },
    { name: "Marketing", count: 15 },
    { name: "HR", count: 12 },
    { name: "Finance", count: 8 },
  ];

  // Use real hiring trends data from API
  const hiringTrendsData = hiringTrends.length > 0 ? hiringTrends : [
    // { month: "Jan", applications: 65, hires: 12 },
    // { month: "Feb", applications: 78, hires: 15 },
    // { month: "Mar", applications: 92, hires: 18 },
    // { month: "Apr", applications: 85, hires: 16 },
    // { month: "May", applications: 103, hires: 22 },
    // { month: "Jun", applications: 95, hires: 19 },
  ];

  // Chart data for the new charts
  const chartData = {
    candidatesByRole: ((analytics as any)?.data?.candidateDistribution?.byJobRole ||
      (analytics as any)?.candidateDistribution?.byJobRole)?.map(
        (role: any, index: number) => ({
          name: role.jobRoleName,
          value: role.candidateCount,
          fill: COLORS[index % COLORS.length],
        })
      ) || [
      ],
    // Use real job openings distribution data from API
    jobOpenings: jobOpeningsDistribution.length > 0 ? jobOpeningsDistribution.map((item: any, index: number) => ({
      name: item.name,
      value: item.totalJob,
      fill: COLORS[index % COLORS.length],
    })) : [
      // { name: "Onsite", value: 20, fill: "#38b2ac" },
      // { name: "Remote", value: 20, fill: "#9f7aea" },
      // { name: "Offsite", value: 30, fill: "#ed8936" },
      // { name: "Hybrid", value: 30, fill: "#f56565" },
    ],
  };

  const getJobRoleName = (jobRoleId: string) => {
    if (!Array.isArray(jobRoles)) {
      return "Unknown Role";
    }
    return (
      jobRoles.find((role) => role.id === jobRoleId)?.name || "Unknown Role"
    );
  };

  const getProjectName = (projectId: string) => {
    if (!Array.isArray(projects)) {
      return "Unknown Project";
    }
    return (
      projects.find((project) => project.id === projectId)?.name ||
      "Unknown Project"
    );
  };

  const MetricCard = ({
    title,
    value,
    subtitle,
    icon: Icon,
    color = "blue",
    trend = 0,
    loading = false,
  }: {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: any;
    color?: string;
    trend?: number;
    loading?: boolean;
  }) => (
    <Card className="h-full hover:bg-accent/50 transition-colors duration-200 border border-border rounded-lg">
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <p className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wide">
              {title}
            </p>
            {loading ? (
              <div className="w-12 h-6 bg-muted rounded animate-pulse" />
            ) : (
              <p className={`text-2xl font-bold text-${color}-600 mb-1`}>
                {value}
              </p>
            )}
            {subtitle && (
              <p className="text-xs text-muted-foreground mb-2">{subtitle}</p>
            )}
            {trend !== 0 && (
              <div className="flex items-center space-x-1">
                {trend > 0 ? (
                  <TrendingUp className="h-3 w-3 text-green-600" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-600" />
                )}
                <span
                  className={`text-xs font-medium ${trend > 0 ? "text-green-600" : "text-red-600"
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

  return (
    <div className="container mx-auto p-3 sm:p-4 md:p-6 space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">
            Welcome back, {userName}! 👋
          </h1>
          <p className="text-sm md:text-base text-muted-foreground mt-1">
            Here's what's happening with your hiring process today.
          </p>
        </div>
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            className="flex-1 sm:flex-none"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <MetricCard
          title="Total Applications"
          value={(analytics as any)?.data?.summary?.totalCandidates || (analytics as any)?.summary?.totalCandidates || 0}
          subtitle="Total candidates"
          icon={FileText}
          color="blue"
          trend={0}
          loading={analyticsLoading}
        />
        <MetricCard
          title="Active Jobs"
          value={(analytics as any)?.data?.summary?.activeJobs || (analytics as any)?.summary?.activeJobs || 0}
          subtitle="Open positions"
          icon={Briefcase}
          color="green"
          trend={0}
          loading={analyticsLoading}
        />
        <MetricCard
          title="Avg. Time to Hire"
          value={avgTimeToHire || "0"}
          //subtitle="N/A days improvement"
          icon={Briefcase}
          color="purple"
          trend={0}
          loading={metricsLoading}
        />
        <MetricCard
          title="Success Rate"
          value={successRate || "0"}
          //subtitle="N/A from last month"
          icon={FileText}
          color="orange"
          trend={0}
          loading={metricsLoading}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Hiring Trends */}
        <Card className="border border-border rounded-lg">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl">Hiring Trends</CardTitle>
            <CardDescription>
              Monthly applications and hires over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 sm:h-80">
              {analyticsLoading ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-2"></div>
                    <p className="text-sm text-muted-foreground">
                      Loading chart...
                    </p>
                  </div>
                </div>
              ) : hiringTrendsData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsLineChart data={hiringTrendsData}>
                    <XAxis dataKey="month" />
                    <YAxis />
                    <RechartsTooltip
                      formatter={(value, name) => {
                        if (name === 'applications') {
                          return [`${value} applications`, 'Applications'];
                        } else if (name === 'hires') {
                          return [`${value} hires`, 'Hires'];
                        }
                        return [`${value}`, name];
                      }}
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid #ccc",
                        borderRadius: "8px",
                        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="applications"
                      stroke="#3B82F6"
                      strokeWidth={2}
                      name="Applications"
                    />
                    <Line
                      type="monotone"
                      dataKey="hires"
                      stroke="#10B981"
                      strokeWidth={2}
                      name="Hires"
                    />
                  </RechartsLineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-sm text-muted-foreground">
                      No hiring trends data available
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top Skills in Demand */}
        <Card className="border border-border rounded-lg">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl">
              Top Skills in Demand
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 sm:h-80">
              {analyticsLoading ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-2"></div>
                    <p className="text-sm text-muted-foreground">
                      Loading chart...
                    </p>
                  </div>
                </div>
              ) : ((analytics as any)?.data?.topSkillsInDemand?.skills || (analytics as any)?.topSkillsInDemand?.skills)?.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={((analytics as any)?.data?.topSkillsInDemand?.skills || (analytics as any)?.topSkillsInDemand?.skills)?.slice(0, 5)}
                    margin={{ bottom: 20 }}
                  >
                    <XAxis
                      dataKey="skillName"
                      angle={-45}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis />
                    <RechartsTooltip />
                    <Bar
                      dataKey="totalUsage"
                      fill="#8B5CF6"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-sm text-muted-foreground">
                      No skills data available
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Candidates by Job Role</CardTitle>
            <CardDescription>
              Distribution of candidates across different roles
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] md:h-[350px]">
              {analyticsLoading ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-2"></div>
                    <p className="text-sm text-muted-foreground">
                      Loading chart...
                    </p>
                  </div>
                </div>
              ) : chartData.candidatesByRole.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData.candidatesByRole}
                    margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                      dataKey="name"
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      fontSize={12}
                      interval={0}
                    />
                    <YAxis
                      fontSize={12}
                      label={{
                        value: "Number of Candidates",
                        angle: -90,
                        position: "outside",
                        offset: 10,
                        style: { textAnchor: "middle" }
                      }}
                    />
                    <Tooltip
                      formatter={(value, name) => [
                        `${value} candidates`,
                        "Count",
                      ]}
                      labelFormatter={(label) => `Role: ${label}`}
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid #ccc",
                        borderRadius: "8px",
                        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                      }}
                    />
                    <Bar
                      dataKey="value"
                      fill="#38b2ac"
                      radius={[4, 4, 0, 0]}
                      name="Candidates"
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-sm text-muted-foreground">
                      No candidate data available
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm md:text-base">Job Openings Distribution</CardTitle>
            <CardDescription className="text-xs md:text-sm">
              Current job openings by work location
            </CardDescription>
          </CardHeader>
          <CardContent className="p-2 md:p-6">
            <div className="h-[250px] md:h-[350px]">
              {analyticsLoading ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto mb-2"></div>
                    <p className="text-sm text-muted-foreground">
                      Loading chart...
                    </p>
                  </div>
                </div>
              ) : chartData.jobOpenings.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData.jobOpenings}
                      cx="50%"
                      cy="50%"
                      outerRadius={isMobile ? 60 : 90}
                      dataKey="value"
                      label={(props: any) => {
                        const cx = props.cx;
                        const cy = props.cy;
                        const midAngle = props.midAngle;
                        const outerRadius = props.outerRadius;
                        const name = props.name;
                        const percent = props.percent;
                        const fill = props.fill;

                        // Comprehensive safety checks - TypeScript will now understand these are checked
                        if (
                          cx == null ||
                          cy == null ||
                          midAngle == null ||
                          outerRadius == null ||
                          percent == null ||
                          !name ||
                          !fill
                        ) {
                          return null;
                        }

                        const RADIAN = Math.PI / 180;
                        const radius = Number(outerRadius) + (isMobile ? 25 : 35);
                        const x = Number(cx) + radius * Math.cos(-Number(midAngle) * RADIAN);
                        const y = Number(cy) + radius * Math.sin(-Number(midAngle) * RADIAN);
                        const percentage = (Number(percent) * 100).toFixed(1);

                        // Only show label if percentage is significant
                        if (parseFloat(percentage) < 5) return null;

                        return (
                          <text
                            x={x}
                            y={y}
                            textAnchor={x > Number(cx) ? 'start' : 'end'}
                            dominantBaseline="central"
                            style={{ fontSize: isMobile ? '11px' : '13px', fontWeight: '600' }}
                          >
                            <tspan x={x} dy="0" fill={fill}>{percentage}%</tspan>
                            <tspan
                              x={x}
                              dy="14"
                              fill={fill}
                              style={{ fontSize: isMobile ? '10px' : '12px', fontWeight: '500' }}
                            >
                              {name}
                            </tspan>
                          </text>
                        );
                      }}

                      labelLine={{
                        stroke: "#9ca3af",
                        strokeWidth: 1,
                      }}
                    >
                      {chartData.jobOpenings.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>


                    <Tooltip
                      formatter={(value) => [`${value} positions`, "Count"]}
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid #ccc",
                        borderRadius: "8px",
                        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                        fontSize: "12px",
                      }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={isMobile ? 60 : 36}
                      formatter={(value, entry) => {
                        const count = entry?.payload?.value || 0;
                        return isMobile
                          ? `${value}: ${count}`
                          : `${value}: ${count} positions`;
                      }}
                      wrapperStyle={{
                        paddingTop: "10px",
                        fontSize: isMobile ? "10px" : "12px",
                        textAlign: "center"
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-sm text-muted-foreground">
                      No job openings data available
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Recent Jobs */}
        <Card className="border border-border rounded-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg sm:text-xl">
                Recent Job Postings
              </CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link href="/jobs">
                  <Eye className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">View All</span>
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {analyticsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-16 bg-muted rounded animate-pulse"
                  />
                ))}
              </div>
            ) : recentJobs.length === 0 ? (
              <div className="text-center py-8">
                <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No recent jobs</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentJobs.map((job: JobData) => (
                  <div
                    key={job.jobId}
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors duration-200"
                  >
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-foreground truncate">
                        {job.jobTitle || "Unknown Role"}
                      </h4>
                      <p className="text-sm text-muted-foreground truncate">
                        {job.customerName || "Unknown Customer"} • {job.location || "Location Not Specified"} •  {(
                          <span className="text-xs text-muted-foreground">
                            {job.totalApplications} {job.totalApplications > 1 ? 'applications' : 'application'}
                          </span>
                        )}
                      </p>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <Badge
                          variant='default'
                          className="text-xs"
                        >
                          {job.status || "Unknown"}
                        </Badge>
                        <Badge
                          variant='outline'
                          className="text-xs"
                        >
                          {job.isTestRequired && 'Test Required'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Candidates */}
        <Card className="border border-border rounded-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg sm:text-xl">
                Recent Hired Candidates
              </CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link href="/candidates">
                  <Users className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">View All</span>
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {analyticsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-16 bg-muted rounded animate-pulse"
                  />
                ))}
              </div>
            ) : recentCandidates.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No recent candidates</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentCandidates.map((candidate: CandidateData) => (
                  <div
                    // key={candidate.candidateId}
                    key={`${candidate.candidateId}-${candidate.appliedJobId}`}

                    className="flex items-center space-x-4 p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors duration-200"
                  >
                    <Avatar>
                      <AvatarFallback>
                        {candidate.candidateName?.charAt(0) || "C"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-foreground truncate">
                        {candidate.candidateName || "Unknown Candidate"}
                      </h4>
                      <p className="text-sm text-muted-foreground truncate">
                        {candidate.email || "No email"}
                      </p>
                      <div className="flex items-center space-x-2 mt-2">
                        <Badge
                          className={`px-3 py-1 text-xs font-medium border
                                                    ${candidate.status === "OFFER ACCEPTED"
                              ? 'bg-green-100 text-green-800 border-blue-200'
                              : 'bg-gray-100 text-gray-800 border-gray-200'
                            }`}
                        >
                          {candidate.status || "Unknown"}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button asChild variant="ghost" size="sm" className="group">
                        <a
                          href={`mailto:${candidate.email}`}
                          className="flex items-center space-x-1"
                        >
                          <Mail className="h-4 w-4" />
                        </a>
                      </Button>

                      <Button asChild variant="ghost" size="sm" className="group">
                        <a
                          href={`tel:${candidate.phone}`}
                          className="flex items-center space-x-1"
                        >
                          <Phone className="h-4 w-4" />
                          <span className="hidden group-hover:inline">{candidate.phone}</span>
                        </a>
                      </Button>
                    </div>


                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      {/* <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-center space-y-2"
              asChild
            >
              <Link href="/jobs/create">
                <Plus className="h-6 w-6" />
                <span className="text-sm font-medium">Create Job</span>
              </Link>
            </Button>
            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-center space-y-2"
              asChild
            >
              <Link href="/candidates">
                <Upload className="h-6 w-6" />
                <span className="text-sm font-medium">Upload Resume</span>
              </Link>
            </Button>
            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-center space-y-2"
              asChild
            >
              <Link href="/analytics">
                <BarChart3 className="h-6 w-6" />
                <span className="text-sm font-medium">View Analytics</span>
              </Link>
            </Button>
            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-center space-y-2"
              asChild
            >
              <Link href="/settings">
                <Settings className="h-6 w-6" />
                <span className="text-sm font-medium">Settings</span>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card> */}
    </div>
  );
}

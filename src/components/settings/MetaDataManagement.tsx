"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Briefcase,
  Building,
  Code,
  MapPin,
  GraduationCap,
  Globe,
  Star,
  Zap,
  CheckCircle,
  Users,
  Award,
  Heart,
  Loader2
} from "lucide-react";
import DataList from "./DataList";
import { jobsMetaAPI } from "@/lib/api-services";

// Meta Data Management sections - all dropdown fields from job creation
const metaDataSections = [
  {
    id: 'job-roles',
    title: 'Job Roles',
    description: 'Define job positions and titles',
    icon: Briefcase,
    color: 'bg-blue-500',
  },
  {
    id: 'customers',
    title: 'Customers',
    description: 'Manage customer organizations',
    icon: Building,
    color: 'bg-green-500',
  },
  {
    id: 'projects',
    title: 'Projects',
    description: 'Configure project categories',
    icon: Code,
    color: 'bg-purple-500',
  },
  {
    id: 'countries',
    title: 'Countries',
    description: 'Manage country and location data',
    icon: MapPin,
    color: 'bg-orange-500',
  },
  {
    id: 'job-types',
    title: 'Job Types',
    description: 'Define different types of employment',
    icon: Briefcase,
    color: 'bg-indigo-500',
  },
  {
    id: 'employment-types',
    title: 'Employment Types',
    description: 'Full-time, part-time, contract, etc.',
    icon: Users,
    color: 'bg-pink-500',
  },
  {
    id: 'departments',
    title: 'Departments',
    description: 'Organizational departments and teams',
    icon: Building,
    color: 'bg-teal-500',
  },
  {
    id: 'domains',
    title: 'Domains',
    description: 'Industry domains and sectors',
    icon: Globe,
    color: 'bg-cyan-500',
  },
  {
    id: 'skills',
    title: 'Skills',
    description: 'Technical and soft skills catalog',
    icon: Star,
    color: 'bg-yellow-500',
  },
  {
    id: 'skill-levels',
    title: 'Skill Levels',
    description: 'Beginner, intermediate, expert levels',
    icon: Zap,
    color: 'bg-red-500',
  },
  {
    id: 'benefits-perks',
    title: 'Benefits & Perks',
    description: 'Employee benefits and perks',
    icon: Heart,
    color: 'bg-emerald-500',
  },
  {
    id: 'qualifications',
    title: 'Qualifications',
    description: 'Educational qualifications and certifications',
    icon: GraduationCap,
    color: 'bg-violet-500',
  },
  {
    id: 'seniority-levels',
    title: 'Seniority Levels',
    description: 'Junior, mid-level, senior, lead positions',
    icon: Award,
    color: 'bg-amber-500',
  }
];

interface MetaDataManagementProps {
  onOpenDrawer: (section: string) => void;
  onEditItem: (item: any, section: string) => void;
  onDeleteItem: (item: any, section: string) => void;
  onCreateItem: (section: string) => void;
}

export default function MetaDataManagement({ onOpenDrawer, onEditItem, onDeleteItem, onCreateItem }: MetaDataManagementProps) {
  // Fetch data for all metadata sections
  const { data: jobRolesData, isLoading: jobRolesLoading } = useQuery({
    queryKey: ['job-roles'],
    queryFn: jobsMetaAPI.getJobRoles,
  });

  const { data: customersData, isLoading: customersLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: jobsMetaAPI.getCustomers,
  });

  const { data: projectsData, isLoading: projectsLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: jobsMetaAPI.getProjects,
  });

  const { data: countriesData, isLoading: countriesLoading } = useQuery({
    queryKey: ['countries'],
    queryFn: jobsMetaAPI.getCountries,
  });

  const { data: jobTypesData, isLoading: jobTypesLoading } = useQuery({
    queryKey: ['job-types'],
    queryFn: jobsMetaAPI.getJobTypes,
  });

  const { data: employmentTypesData, isLoading: employmentTypesLoading } = useQuery({
    queryKey: ['employment-types'],
    queryFn: jobsMetaAPI.getEmploymentTypes,
  });

  const { data: departmentsData, isLoading: departmentsLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: jobsMetaAPI.getDepartments,
  });

  const { data: domainsData, isLoading: domainsLoading } = useQuery({
    queryKey: ['domains'],
    queryFn: jobsMetaAPI.getDomains,
  });

  const { data: skillsData, isLoading: skillsLoading } = useQuery({
    queryKey: ['skills'],
    queryFn: jobsMetaAPI.getSkills,
  });

  const { data: skillLevelsData, isLoading: skillLevelsLoading } = useQuery({
    queryKey: ['skill-levels'],
    queryFn: jobsMetaAPI.getSkillLevels,
  });

  const { data: benefitsPerksData, isLoading: benefitsPerksLoading } = useQuery({
    queryKey: ['benefits-perks'],
    queryFn: jobsMetaAPI.getBenefitsPerks,
  });

  const { data: qualificationsData, isLoading: qualificationsLoading } = useQuery({
    queryKey: ['qualifications'],
    queryFn: jobsMetaAPI.getQualifications,
  });

  // Calculate counts from API responses
  const getCount = (data: any) => {
    if (!data?.data) return 0;
    
    // Handle different response structures
    if (data.data.items) return data.data.items.length;
    if (data.data.data) return data.data.data.length;
    if (Array.isArray(data.data)) return data.data.length;
    
    return 0;
  };

  const isLoading = jobRolesLoading || customersLoading || projectsLoading || countriesLoading || 
                   jobTypesLoading || employmentTypesLoading || departmentsLoading || domainsLoading || 
                   skillsLoading || skillLevelsLoading || benefitsPerksLoading || qualificationsLoading;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Meta Data Management</h2>
        <p className="text-muted-foreground">Configure system metadata and reference data used in job creation</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {metaDataSections.map((section) => {
          const count = getCount(
            section.id === 'job-roles' ? jobRolesData :
            section.id === 'customers' ? customersData :
            section.id === 'projects' ? projectsData :
            section.id === 'countries' ? countriesData :
            section.id === 'job-types' ? jobTypesData :
            section.id === 'employment-types' ? employmentTypesData :
            section.id === 'departments' ? departmentsData :
            section.id === 'domains' ? domainsData :
            section.id === 'skills' ? skillsData :
            section.id === 'skill-levels' ? skillLevelsData :
            section.id === 'benefits-perks' ? benefitsPerksData :
            qualificationsData
          );

          return (
            <Card key={section.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${section.color}`}>
                      <section.icon className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{section.title}</CardTitle>
                      <CardDescription className="text-sm">{section.description}</CardDescription>
                    </div>
                  </div>
                  <Badge variant="secondary" className="bg-[#0d9488] text-white">
                    {isLoading ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      count
                    )}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Data List for this section */}
                <DataList
                  section={section.id}
                  sectionTitle={section.title}
                  onEditItem={onEditItem}
                  onDeleteItem={onDeleteItem}
                  onCreateItem={() => onCreateItem(section.id)}
                  onViewAll={() => {}} // No longer used but keeping for compatibility
                />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

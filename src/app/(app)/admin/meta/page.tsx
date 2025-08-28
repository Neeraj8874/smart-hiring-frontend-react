"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Briefcase, 
  FileText, 
  Globe, 
  Building, 
  Code, 
  GraduationCap, 
  Workflow, 
  MapPin,
  Database,
  Settings
} from "lucide-react";
import { cn } from "@/lib/utils";
import MetaDataManager from "@/components/admin/MetaDataManager";

const metaCategories = [
  {
    id: 'job-roles',
    title: 'Job Roles',
    description: 'Manage job roles and positions',
    icon: Briefcase,
    path: '/admin/meta/job-roles',
    color: 'bg-blue-500',
    count: 0,
  },
  {
    id: 'job-types',
    title: 'Job Types',
    description: 'Different types of employment',
    icon: FileText,
    path: '/admin/meta/job-types',
    color: 'bg-green-500',
    count: 0,
  },
  {
    id: 'countries',
    title: 'Countries',
    description: 'Available countries for job postings',
    icon: Globe,
    path: '/admin/meta/countries',
    color: 'bg-purple-500',
    count: 0,
  },
  {
    id: 'projects',
    title: 'Projects',
    description: 'Company projects and initiatives',
    icon: Building,
    path: '/admin/meta/projects',
    color: 'bg-orange-500',
    count: 0,
  },
  {
    id: 'skills',
    title: 'Skills',
    description: 'Technical and soft skills',
    icon: Code,
    path: '/admin/meta/skills',
    color: 'bg-red-500',
    count: 0,
  },
  {
    id: 'skill-levels',
    title: 'Skill Levels',
    description: 'Proficiency levels for skills',
    icon: GraduationCap,
    path: '/admin/meta/skill-levels',
    color: 'bg-indigo-500',
    count: 0,
  },
  {
    id: 'employment-types',
    title: 'Employment Types',
    description: 'Full-time, part-time, contract, etc.',
    icon: Workflow,
    path: '/admin/meta/employment-types',
    color: 'bg-teal-500',
    count: 0,
  },
  {
    id: 'working-conditions',
    title: 'Working Conditions',
    description: 'Remote, hybrid, on-site options',
    icon: MapPin,
    path: '/admin/meta/working-conditions',
    color: 'bg-pink-500',
    count: 0,
  },
  {
    id: 'qualifications',
    title: 'Qualifications',
    description: 'Educational and professional qualifications',
    icon: GraduationCap,
    path: '/admin/meta/qualifications',
    color: 'bg-yellow-500',
    count: 0,
  },
  {
    id: 'streams',
    title: 'Streams',
    description: 'Department and team streams',
    icon: Code,
    path: '/admin/meta/streams',
    color: 'bg-cyan-500',
    count: 0,
  },
];

export default function MetaDataOverviewPage() {
  const [activeCategory, setActiveCategory] = useState('job-roles');

  const currentCategory = metaCategories.find(cat => cat.id === activeCategory);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Database className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Job Meta Data</h1>
            <p className="text-sm text-muted-foreground">
              Manage all job-related metadata and configurations
            </p>
          </div>
        </div>
        <Badge variant="outline" className="text-sm">
          {metaCategories.length} Categories
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Sidebar - Meta Categories */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Meta Data Categories</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {metaCategories.map((category) => {
                const Icon = category.icon;
                const isActive = activeCategory === category.id;
                
                return (
                  <div key={category.id} className="space-y-2">
                    <div
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors",
                        isActive
                          ? "bg-primary/10 border border-primary/20"
                          : "hover:bg-muted/50"
                      )}
                      onClick={() => setActiveCategory(category.id)}
                    >
                      <Icon className={cn(
                        "h-5 w-5",
                        isActive ? "text-primary" : "text-muted-foreground"
                      )} />
                      <div className="flex-1">
                        <div className={cn(
                          "text-sm font-medium",
                          isActive ? "text-primary" : "text-foreground"
                        )}>
                          {category.title}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {category.description}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Right Panel - Content */}
        <div className="lg:col-span-3">
          {currentCategory && (
            <MetaDataManager
              title={currentCategory.title}
              description={currentCategory.description}
              icon={currentCategory.icon}
              apiEndpoint={`/api/jobs/meta/${currentCategory.id}`}
              queryKey={`meta-${currentCategory.id}`}
              fields={getFieldsForCategory(currentCategory.id)}
              additionalFields={getAdditionalFieldsForCategory(currentCategory.id)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// Helper functions to get fields for each category
function getFieldsForCategory(categoryId: string) {
  const fieldMappings: Record<string, Array<{
    key: string;
    label: string;
    type: 'text' | 'textarea' | 'switch' | 'select';
    required?: boolean;
    options?: Array<{ value: string; label: string }>;
    placeholder?: string;
  }>> = {
    'job-roles': [
      { key: 'name', label: 'Role Name', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'textarea' }
    ],
    'job-types': [
      { key: 'name', label: 'Type Name', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'textarea' }
    ],
    'countries': [
      { key: 'name', label: 'Country Name', type: 'text', required: true },
      { key: 'code', label: 'Country Code', type: 'text', required: true }
    ],
    'projects': [
      { key: 'name', label: 'Project Name', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'textarea' }
    ],
    'skills': [
      { key: 'name', label: 'Skill Name', type: 'text', required: true },
      { 
        key: 'type', 
        label: 'Skill Type', 
        type: 'select', 
        required: true,
        options: [
          { value: 'primary', label: 'Primary' },
          { value: 'secondary', label: 'Secondary' }
        ]
      }
    ],
    'skill-levels': [
      { key: 'name', label: 'Level Name', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'textarea' }
    ],
    'employment-types': [
      { key: 'name', label: 'Type Name', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'textarea' }
    ],
    'working-conditions': [
      { key: 'name', label: 'Condition Name', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'textarea' }
    ],
    'qualifications': [
      { key: 'name', label: 'Qualification Name', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'textarea' }
    ],
    'streams': [
      { key: 'name', label: 'Stream Name', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'textarea' }
    ]
  };
  
  return fieldMappings[categoryId] || [];
}

function getAdditionalFieldsForCategory(categoryId: string) {
  const additionalFieldsMappings: Record<string, Array<{
    key: string;
    label: string;
    type: 'text' | 'number' | 'select';
    required?: boolean;
    options?: Array<{ value: string; label: string }>;
  }>> = {
    'countries': [
      { key: 'currency', label: 'Currency', type: 'text' }
    ]
  };
  
  return additionalFieldsMappings[categoryId] || [];
}

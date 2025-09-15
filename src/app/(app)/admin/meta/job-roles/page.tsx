"use client";
import MetaDataManager from "@/components/admin/MetaDataManager";
import { Briefcase } from "lucide-react";

export default function JobRolesPage() {
  return (
    <MetaDataManager
      title="Job Roles"
      description="Manage job roles and positions for job postings"
      icon={Briefcase}
      apiEndpoint="/api/jobs/meta/job-roles"
      queryKey="job-roles"
      fields={[  // Add this fields prop
        {
          key: "name", label: "Role Name",
          type: "text"
        },
        {
          key: "description", label: "Description",
          type: "text"
        },
        {
          key: "isActive", label: "Active",
          type: "text"
        }
      ]}
      createFields={[
        {
          key: "name",
          label: "Role Name",
          type: "text",
          required: true,
          placeholder: "e.g., Senior Software Engineer"
        },
        {
          key: "description",
          label: "Description",
          type: "textarea",
          placeholder: "Brief description of the role"
        }
      ]}
      editFields={[
        {
          key: "name",
          label: "Role Name",
          type: "text",
          required: true,
          placeholder: "e.g., Senior Software Engineer"
        },
        {
          key: "description",
          label: "Description",
          type: "textarea",
          placeholder: "Brief description of the role"
        },
        {
          key: "isActive",
          label: "Active",
          type: "switch"
        }
      ]}
    />
  );
}

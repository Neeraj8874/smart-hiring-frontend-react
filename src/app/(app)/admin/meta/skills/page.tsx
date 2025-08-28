"use client";

import MetaDataManager from "@/components/admin/MetaDataManager";
import { Code } from "lucide-react";

export default function SkillsPage() {
  return (
    <MetaDataManager
      title="Skills"
      description="Manage technical and soft skills for job requirements"
      icon={Code}
      apiEndpoint="/api/jobs/meta/skills"
      queryKey="skills"
      fields={[
        {
          key: "name",
          label: "Skill Name",
          type: "text",
          required: true,
          placeholder: "e.g., React, Python, Communication"
        },
        {
          key: "description",
          label: "Description",
          type: "textarea",
          placeholder: "Brief description of the skill"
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

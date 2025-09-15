"use client";

import MetaDataManager from "@/components/admin/MetaDataManager";
import { Globe } from "lucide-react";

export default function CountriesPage() {
  return (
    <MetaDataManager
      title="Countries"
      description="Manage countries available for job postings"
      icon={Globe}
      apiEndpoint="/api/jobs/meta/countries"
      queryKey="countries"
      fields={[
        {
          key: "name", label: "Country Name",
          type: "text"
        },
        {
          key: "currency", label: "Currency",
          type: "text"
        },
        {
          key: "currencySymbol", label: "Currency Symbol",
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
          label: "Country Name",
          type: "text",
          required: true,
          placeholder: "e.g., United States, India, United Kingdom",
        },
        {
          key: "description",
          label: "Description",
          type: "textarea",
          placeholder: "Brief description or notes about the country",
        },
        {
          key: "currency",
          label: "Currency",
          type: "text",
          placeholder: "e.g., USD, INR, GBP",
        },
        {
          key: "currencySymbol",
          label: "Currency Symbol",
          type: "text",
          placeholder: "e.g., $, ₹, £",
        }
      ]}
      editFields={[
        {
          key: "name",
          label: "Country Name",
          type: "text",
          required: true,
          placeholder: "e.g., United States, India, United Kingdom",
        },
        {
          key: "description",
          label: "Description",
          type: "textarea",
          placeholder: "Brief description or notes about the country",
        },
        {
          key: "currency",
          label: "Currency",
          type: "text",
          placeholder: "e.g., USD, INR, GBP",
        },
        {
          key: "currencySymbol",
          label: "Currency Symbol",
          type: "text",
          placeholder: "e.g., $, ₹, £",
        },
        {
          key: "isActive",
          label: "Active",
          type: "switch",
        }
      ]}
    />
  );
}

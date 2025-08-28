import { useEffect } from 'react';

export const usePageTitle = (title: string) => {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;
    
    // Restore previous title on cleanup
    return () => {
      document.title = previousTitle;
    };
  }, [title]);
};

// Helper function to set title without hook
export const setPageTitle = (title: string) => {
  document.title = title;
};

// Default app title
export const DEFAULT_APP_TITLE = "Vrize Smart Hiring";

// Page title configurations
export const PAGE_TITLES = {
  // Auth pages
  login: "Login - Vrize Smart Hiring",
  
  // Dashboard
  dashboard: "Dashboard - Vrize Smart Hiring",
  
  // Jobs
  jobs: "Job Postings - Vrize Smart Hiring",
  "jobs/create": "Create New Job - Vrize Smart Hiring",
  "jobs/update": "Update Job - Vrize Smart Hiring",
  
  // Admin
  admin: "Admin Dashboard - Vrize Smart Hiring",
  "admin/meta": "Meta Data Management - Vrize Smart Hiring",
  
  // Profile
  profile: "Profile - Vrize Smart Hiring",
  
  // Candidates
  candidates: "Candidates - Vrize Smart Hiring",
} as const;

// Helper function to get title by path
export const getPageTitle = (path: string): string => {
  // Remove leading slash and get the path
  const cleanPath = path.replace(/^\//, '');
  
  // Check for exact matches first
  if (PAGE_TITLES[cleanPath as keyof typeof PAGE_TITLES]) {
    return PAGE_TITLES[cleanPath as keyof typeof PAGE_TITLES];
  }
  
  // Check for dynamic routes (like jobs/update/[id])
  if (cleanPath.startsWith('jobs/update/')) {
    return "Update Job - Vrize Smart Hiring";
  }
  
  // Default fallback
  return DEFAULT_APP_TITLE;
};

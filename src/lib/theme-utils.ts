import { cn } from "@/lib/utils";
import { useTheme } from "@/lib/theme";

export function useThemeClasses() {
  const { theme, isDark } = useTheme();
  
  return {
    // Background classes
    bg: {
      primary: "bg-primary",
      secondary: "bg-secondary", 
      accent: "bg-accent",
      muted: "bg-muted",
      card: "bg-card",
      sidebar: "bg-sidebar",
      destructive: "bg-destructive",
    },
    
    // Text classes
    text: {
      primary: "text-primary",
      secondary: "text-secondary",
      accent: "text-accent-foreground",
      muted: "text-muted-foreground",
      card: "text-card-foreground",
      sidebar: "text-sidebar-foreground",
      destructive: "text-destructive",
    },
    
    // Border classes
    border: {
      primary: "border-primary",
      secondary: "border-secondary",
      accent: "border-accent",
      muted: "border-muted",
      card: "border-card",
      sidebar: "border-sidebar-border",
      destructive: "border-destructive",
    },
    
    // Button variants
    button: {
      primary: "bg-primary text-primary-foreground hover:bg-primary/90",
      secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/90",
      accent: "bg-accent text-accent-foreground hover:bg-accent/90",
      destructive: "bg-destructive text-white hover:bg-destructive/90",
      outline: "border border-border bg-background hover:bg-accent/50 hover:text-accent-foreground",
      ghost: "hover:bg-accent/50 hover:text-accent-foreground",
    },
    
    // Card styles
    card: "bg-card text-card-foreground border border-border",
    
    // Sidebar styles
    sidebar: "bg-sidebar text-sidebar-foreground border-r border-sidebar-border",
    
    // Utility functions
    theme: theme,
    isDark,
    
    // Helper function to combine classes
    combine: (...classes: (string | undefined | null | false)[]) => cn(...classes),
  };
}

export function getThemeColor(color: string, fallback?: string) {
  // This function should be used within a React component that has access to useTheme
  return fallback || color;
}

export function createThemeStyles(styles: Record<string, string>) {
  // This function should be used within a React component that has access to useTheme
  return styles.default || '';
}

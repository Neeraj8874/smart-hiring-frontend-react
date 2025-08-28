import Providers from "@/app/providers";

export default function CreateJobLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <div className="min-h-screen bg-background">
        {children}
      </div>
    </Providers>
  );
}

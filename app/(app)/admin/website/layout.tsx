import { CmsToastProvider } from "@/components/website-admin/cms-toast";
import { WebsiteAdminNav } from "@/components/website-admin/website-admin-nav";

export default function WebsiteAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <CmsToastProvider>
      <div className="flex flex-col gap-6">
        <WebsiteAdminNav />
        {children}
      </div>
    </CmsToastProvider>
  );
}

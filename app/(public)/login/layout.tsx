import { SheetFrame } from "@/components/ui/sheet-frame";

/**
 * Constrained sheet for OTP login. Login page component is unchanged.
 */
export default function LoginLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="bg-paper-dim px-3 py-6 sm:px-5 sm:py-8">
      <SheetFrame sheetNo="PUB" projectCode="KDS-PORTAL" className="mx-auto max-w-3xl">
        {children}
      </SheetFrame>
    </div>
  );
}

import type { ReactNode } from "react";
import Sidebar from "@/components/shell/Sidebar";
import { isAdmin } from "@/lib/admin";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col md:flex-row">
      <Sidebar showSettings={isAdmin()} />
      <main className="min-w-0 flex-1 px-4 py-6 md:px-7 md:py-7">
        <div className="mx-auto w-full max-w-[1200px]">{children}</div>
      </main>
    </div>
  );
}

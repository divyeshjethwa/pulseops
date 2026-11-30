import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHeader from "@/components/shell/PageHeader";
import ComingSoon from "@/components/shell/ComingSoon";
import { isAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  if (!isAdmin()) {
    notFound();
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Manage alerts, thresholds, and system health."
      />
      <ComingSoon what="Alert settings and worker health will live here." />
    </>
  );
}

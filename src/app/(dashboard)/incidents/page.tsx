import type { Metadata } from "next";
import PageHeader from "@/components/shell/PageHeader";
import ComingSoon from "@/components/shell/ComingSoon";

export const metadata: Metadata = { title: "Incidents" };

export default function IncidentsPage() {
  return (
    <>
      <PageHeader
        title="Incidents"
        description="Outages across your services, from first failed check to recovery."
      />
      <ComingSoon what="A full incident timeline for every monitor is on its way." />
    </>
  );
}

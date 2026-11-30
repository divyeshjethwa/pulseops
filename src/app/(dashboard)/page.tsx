import { Suspense } from "react";
import PageHeader from "@/components/shell/PageHeader";
import AddMonitorButton from "@/components/monitors/AddMonitorButton";
import AutoRefresh from "@/components/monitors/AutoRefresh";
import MonitorsTable from "@/components/monitors/MonitorsTable";
import UptimeChart from "@/components/monitors/UptimeChart";
import { isAdmin } from "@/lib/admin";
import { getMonitorsOverview } from "@/lib/monitors-overview";

const CARD = "rounded-xl border border-[#26262a] bg-[#111113]";

function StatCard({
  label,
  value,
  dot,
}: {
  label: string;
  value: number;
  dot?: boolean;
}) {
  return (
    <div className={`${CARD} min-w-0 px-3 py-3 sm:px-4 sm:py-4`}>
      <p className="flex items-center gap-2 text-[12px] leading-tight text-zinc-300 sm:text-[13px]">
        {dot && (
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[#22c55e]"
          />
        )}
        {label}
      </p>
      <p className="mt-3 text-[22px] font-semibold text-white">{value}</p>
    </div>
  );
}

async function MonitorsOverviewSection({ canManage }: { canManage: boolean }) {
  const { monitors, openIncidents, uptimeBuckets } =
    await getMonitorsOverview();

  const operational = monitors.filter(
    (monitor) => monitor.status === "operational"
  ).length;

  return (
    <>
      <section
        aria-label="Summary"
        className="mt-6 grid grid-cols-3 gap-2 sm:gap-4"
      >
        <StatCard label="Operational" value={operational} dot />
        <StatCard label="Total monitors" value={monitors.length} />
        <StatCard label="Incidents" value={openIncidents} />
      </section>

      <section className={`${CARD} mt-4 px-4 pt-4 pb-3`}>
        <h2 className="mb-3 text-[14px] font-medium text-white">
          Uptime (last 24 hours)
        </h2>
        <UptimeChart buckets={uptimeBuckets} />
      </section>

      <MonitorsTable monitors={monitors} canManage={canManage} />
      <AutoRefresh />
    </>
  );
}

function OverviewSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading monitors">
      <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-4">
        {[0, 1, 2].map((item) => (
          <div key={item} className={`${CARD} h-[90px] animate-pulse`} />
        ))}
      </div>
      <div className={`${CARD} mt-4 h-[205px] animate-pulse`} />
      <div className={`${CARD} mt-4 h-[200px] animate-pulse`} />
    </div>
  );
}

export default function MonitorsPage() {
  const canManage = isAdmin();

  return (
    <>
      <PageHeader
        title="Monitors"
        description="Track the availability and health of your services."
        actions={canManage ? <AddMonitorButton /> : undefined}
      />

      <Suspense fallback={<OverviewSkeleton />}>
        <MonitorsOverviewSection canManage={canManage} />
      </Suspense>
    </>
  );
}

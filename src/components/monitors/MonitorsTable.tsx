import Link from "next/link";
import MonitorIcon from "@/components/monitors/MonitorIcon";
import MonitorRowMenu from "@/components/monitors/MonitorRowMenu";
import StatusBadge from "@/components/monitors/StatusBadge";
import type { MonitorSummary } from "@/lib/monitors-overview";

const GRID =
  "grid grid-cols-[minmax(0,1fr)_auto_40px] items-center gap-x-4 sm:grid-cols-[minmax(0,1fr)_150px_150px_40px]";

function displayUrl(url: string): string {
  return url.replace(/\/$/, "");
}

type Props = {
  monitors: MonitorSummary[];
  canManage: boolean;
};

export default function MonitorsTable({ monitors, canManage }: Props) {
  return (
    <section
      aria-label="Monitors"
      className="mt-4 rounded-xl border border-[#26262a] bg-[#111113]"
    >
      <div
        className={`${GRID} border-b border-[#26262a] px-4 py-3 text-[13px] text-zinc-400`}
      >
        <span>Monitor</span>
        <span>Status</span>
        <span className="hidden sm:block">Response time</span>
        <span className="sr-only">Actions</span>
      </div>

      {monitors.length === 0 ? (
        <p className="px-4 py-10 text-center text-[14px] text-zinc-400">
          No monitors yet.
        </p>
      ) : (
        <ul>
          {monitors.map((monitor) => (
            <li
              key={monitor.id}
              className={`${GRID} relative border-b border-[#202024] px-4 py-3 transition-colors last:border-b-0 hover:bg-[#151517]`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <MonitorIcon
                  name={monitor.icon}
                  className="shrink-0 text-zinc-200"
                />
                <div className="min-w-0">
                  <Link
                    href={`/monitors/${monitor.id}`}
                    className="block truncate text-[14px] text-white after:absolute after:inset-0 focus-visible:outline-none"
                  >
                    {monitor.name}
                  </Link>
                  <p className="truncate text-[12px] text-zinc-500">
                    {displayUrl(monitor.url)}
                  </p>
                </div>
              </div>

              <div>
                <StatusBadge status={monitor.status} />
              </div>

              <div className="hidden text-[14px] text-white sm:block">
                {monitor.responseTimeMs === null || !monitor.isActive
                  ? "—"
                  : `${monitor.responseTimeMs} ms`}
              </div>

              <div className="flex justify-end">
                <MonitorRowMenu
                  monitorId={monitor.id}
                  monitorName={monitor.name}
                  url={monitor.url}
                  isActive={monitor.isActive}
                  canManage={canManage}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

import type { MonitorStatus } from "@/lib/monitors-overview";

const STYLES: Record<
  MonitorStatus,
  { label: string; badge: string; dot: string }
> = {
  operational: {
    label: "Operational",
    badge: "bg-[#0f2a1a] text-[#4ade80]",
    dot: "bg-[#22c55e]",
  },
  down: {
    label: "Down",
    badge: "bg-[#2c1215] text-[#f87171]",
    dot: "bg-[#ef4444]",
  },
  paused: {
    label: "Paused",
    badge: "bg-[#1f1f23] text-zinc-400",
    dot: "bg-zinc-500",
  },
  pending: {
    label: "Pending",
    badge: "bg-[#1f1f23] text-zinc-300",
    dot: "bg-zinc-400",
  },
};

export default function StatusBadge({ status }: { status: MonitorStatus }) {
  const style = STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-md px-2.5 py-[5px] text-[13px] ${style.badge}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
      />
      {style.label}
    </span>
  );
}

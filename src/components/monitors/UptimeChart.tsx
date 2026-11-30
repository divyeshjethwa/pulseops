"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { UptimeBucket } from "@/lib/monitors-overview";

const CHART_HEIGHT = 150;
const HOUR_MS = 60 * 60 * 1000;

type Point = { time: number; uptime: number | null };

// Smallest axis floor (and tick step) that still shows the worst hour.
const AXIS_FLOORS: Array<[floor: number, step: number]> = [
  [98.5, 0.5],
  [96, 1],
  [90, 2],
  [80, 5],
  [50, 10],
  [0, 20],
];

function startOfLocalHour(ms: number): number {
  const date = new Date(ms);
  date.setMinutes(0, 0, 0);
  return date.getTime();
}

function toHourlyPoints(buckets: UptimeBucket[], now: number): Point[] {
  const totals = new Map<number, { total: number; up: number }>();

  for (const bucket of buckets) {
    const hour = startOfLocalHour(new Date(bucket.start).getTime());
    const entry = totals.get(hour) ?? { total: 0, up: 0 };
    entry.total += bucket.total;
    entry.up += bucket.up;
    totals.set(hour, entry);
  }

  const currentHour = startOfLocalHour(now);
  const points: Point[] = [];

  for (let i = 23; i >= 0; i--) {
    const time = currentHour - i * HOUR_MS;
    const entry = totals.get(time);
    points.push({
      time,
      uptime:
        entry && entry.total > 0 ? (entry.up / entry.total) * 100 : null,
    });
  }

  // A step line only draws the span *after* each point, so repeat the last
  // value at the end of the current hour to draw that hour too.
  const last = points[points.length - 1];
  points.push({ time: currentHour + HOUR_MS, uptime: last.uptime });

  return points;
}

// A shared clock that ticks once a minute, so the hour labels move on
// without re-rendering every second.
let clock = 0;

function getClock(): number {
  if (clock === 0) {
    clock = Date.now();
  }
  return clock;
}

function subscribeClock(onChange: () => void) {
  const timer = setInterval(() => {
    clock = Date.now();
    onChange();
  }, 60_000);

  return () => clearInterval(timer);
}

function formatHour(ms: number): string {
  return new Date(ms).toLocaleTimeString([], { hour: "numeric" });
}

function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

type TooltipProps = {
  active?: boolean;
  payload?: Array<{ payload: Point }>;
};

function ChartTooltip({ active, payload }: TooltipProps) {
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <div className="rounded-lg border border-[#2a2a2f] bg-[#161618] px-3 py-2 text-[12px] shadow-lg">
      <p className="text-zinc-400">{formatHour(point.time)}</p>
      <p className="mt-0.5 font-medium text-white">
        {point.uptime === null
          ? "No checks"
          : `${point.uptime.toFixed(2)}% uptime`}
      </p>
    </div>
  );
}

export default function UptimeChart({ buckets }: { buckets: UptimeBucket[] }) {
  // Hours are shown in the visitor's own time zone, so the chart is only
  // drawn in the browser to avoid a server/client mismatch.
  const now = useSyncExternalStore(subscribeClock, getClock, () => 0);
  const inBrowser = now !== 0;

  const points = useMemo(
    () => (inBrowser ? toHourlyPoints(buckets, now) : []),
    [buckets, now, inBrowser]
  );

  const { floor, ticks } = useMemo(() => {
    const values = points
      .map((point) => point.uptime)
      .filter((value): value is number => value !== null);
    const lowest = values.length > 0 ? Math.min(...values) : 100;
    const [axisFloor, step] =
      AXIS_FLOORS.find(([candidate]) => candidate <= lowest) ??
      AXIS_FLOORS[AXIS_FLOORS.length - 1];
    const axisTicks: number[] = [];

    for (let value = axisFloor; value <= 100 + 1e-9; value += step) {
      axisTicks.push(Number(value.toFixed(1)));
    }

    return { floor: axisFloor, ticks: axisTicks };
  }, [points]);

  const xTicks = points
    .filter((point) => new Date(point.time).getHours() % 3 === 0)
    .map((point) => point.time);

  if (!inBrowser) {
    return <div style={{ height: CHART_HEIGHT }} aria-hidden="true" />;
  }

  return (
    <div
      style={{ height: CHART_HEIGHT }}
      role="img"
      aria-label="Hourly uptime across all monitors for the last 24 hours"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={points}
          margin={{ top: 4, right: 4, bottom: 0, left: 0 }}
        >
          <defs>
            <linearGradient id="uptimeFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e40af" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#172554" stopOpacity={0.7} />
            </linearGradient>
          </defs>

          <CartesianGrid vertical={false} stroke="#232327" />

          <XAxis
            dataKey="time"
            type="number"
            scale="time"
            domain={["dataMin", "dataMax"]}
            ticks={xTicks}
            tickFormatter={formatHour}
            tick={{ fill: "#a1a1aa", fontSize: 11 }}
            axisLine={{ stroke: "#2a2a2f" }}
            tickLine={false}
            tickMargin={8}
          />

          <YAxis
            domain={[floor, 100]}
            ticks={ticks}
            tickFormatter={formatPercent}
            tick={{ fill: "#a1a1aa", fontSize: 11 }}
            axisLine={{ stroke: "#2a2a2f" }}
            tickLine={false}
            width={48}
            interval={0}
            allowDataOverflow
          />

          <Tooltip
            content={<ChartTooltip />}
            cursor={{ stroke: "#3f3f46", strokeWidth: 1 }}
          />

          <Area
            type="stepAfter"
            dataKey="uptime"
            stroke="#3b82f6"
            strokeWidth={2}
            fill="url(#uptimeFill)"
            fillOpacity={1}
            baseValue={floor}
            connectNulls
            isAnimationActive={false}
            activeDot={{ r: 3, fill: "#3b82f6", stroke: "#0a0a0b" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

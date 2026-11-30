import pool from "@/lib/db";

export type MonitorStatus = "operational" | "down" | "paused" | "pending";

export type MonitorSummary = {
  id: string;
  name: string;
  url: string;
  icon: string;
  isActive: boolean;
  status: MonitorStatus;
  responseTimeMs: number | null;
};

// Check counts per 30-minute bucket. 30-minute buckets let the browser
// regroup them into its own local hours, including half-hour time zones.
export type UptimeBucket = {
  start: string;
  total: number;
  up: number;
};

export type MonitorsOverview = {
  monitors: MonitorSummary[];
  openIncidents: number;
  uptimeBuckets: UptimeBucket[];
};

type MonitorRow = {
  id: string;
  name: string | null;
  url: string;
  icon: string;
  is_active: boolean;
  status: "up" | "down" | null;
  response_time_ms: number | null;
};

export function displayName(name: string | null, url: string): string {
  if (name?.trim()) {
    return name.trim();
  }

  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function toStatus(row: MonitorRow): MonitorStatus {
  if (!row.is_active) return "paused";
  if (row.status === "up") return "operational";
  if (row.status === "down") return "down";
  return "pending";
}

export async function getMonitorsOverview(): Promise<MonitorsOverview> {
  const [monitorsResult, incidentsResult, uptimeResult] = await Promise.all([
    pool.query<MonitorRow>(`
      SELECT
        m.id,
        m.name,
        m.url,
        m.icon,
        m.is_active,
        c.status,
        c.response_time_ms
      FROM monitors m
      LEFT JOIN LATERAL (
        SELECT status, response_time_ms
        FROM monitor_checks
        WHERE monitor_id = m.id
        ORDER BY checked_at DESC, id DESC
        LIMIT 1
      ) c ON TRUE
      ORDER BY m.created_at ASC, m.id ASC
    `),

    pool.query<{ count: number }>(`
      SELECT COUNT(*)::int AS count
      FROM incidents
      WHERE resolved_at IS NULL
    `),

    pool.query<{ start: Date; total: number; up: number }>(`
      WITH buckets AS (
        SELECT generate_series(
          date_bin(
            INTERVAL '30 minutes',
            NOW() - INTERVAL '25 hours',
            TIMESTAMPTZ '2000-01-01 00:00:00+00'
          ),
          date_bin(
            INTERVAL '30 minutes',
            NOW(),
            TIMESTAMPTZ '2000-01-01 00:00:00+00'
          ),
          INTERVAL '30 minutes'
        ) AS start
      )
      SELECT
        b.start,
        COUNT(c.id)::int AS total,
        COUNT(c.id) FILTER (WHERE c.status = 'up')::int AS up
      FROM buckets b
      LEFT JOIN monitor_checks c
        ON c.checked_at >= b.start
        AND c.checked_at < b.start + INTERVAL '30 minutes'
      GROUP BY b.start
      ORDER BY b.start
    `),
  ]);

  return {
    monitors: monitorsResult.rows.map((row) => ({
      id: row.id,
      name: displayName(row.name, row.url),
      url: row.url,
      icon: row.icon,
      isActive: row.is_active,
      status: toStatus(row),
      responseTimeMs: row.response_time_ms,
    })),
    openIncidents: incidentsResult.rows[0]?.count ?? 0,
    uptimeBuckets: uptimeResult.rows.map((row) => ({
      start: new Date(row.start).toISOString(),
      total: row.total,
      up: row.up,
    })),
  };
}

// Icons a monitor can use. Keep in sync with the monitors_icon_check
// constraint in database/schema.sql and database/migrations.
export const MONITOR_ICONS = [
  "globe",
  "layers",
  "apple",
  "server",
  "code",
  "shopping-cart",
  "book-open",
  "smartphone",
  "database",
  "cloud",
  "rocket",
  "zap",
] as const;

export type MonitorIconName = (typeof MONITOR_ICONS)[number];

export function isMonitorIcon(value: unknown): value is MonitorIconName {
  return (
    typeof value === "string" &&
    (MONITOR_ICONS as readonly string[]).includes(value)
  );
}

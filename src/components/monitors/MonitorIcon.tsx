import {
  Apple,
  BookOpen,
  Cloud,
  Code,
  Database,
  Globe,
  Layers,
  Rocket,
  Server,
  ShoppingCart,
  Smartphone,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { MonitorIconName } from "@/lib/monitor-icons";

const ICONS: Record<MonitorIconName, LucideIcon> = {
  globe: Globe,
  layers: Layers,
  apple: Apple,
  server: Server,
  code: Code,
  "shopping-cart": ShoppingCart,
  "book-open": BookOpen,
  smartphone: Smartphone,
  database: Database,
  cloud: Cloud,
  rocket: Rocket,
  zap: Zap,
};

type Props = {
  name: string;
  className?: string;
  size?: number;
};

export default function MonitorIcon({ name, className, size = 18 }: Props) {
  const Icon = ICONS[name as MonitorIconName] ?? Globe;

  return (
    <Icon
      aria-hidden="true"
      size={size}
      strokeWidth={1.75}
      className={className}
    />
  );
}

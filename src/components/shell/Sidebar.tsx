"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bell,
  BellRing,
  ExternalLink,
  Monitor,
  Settings,
  type LucideIcon,
} from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  isActive: (pathname: string) => boolean;
  external?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Monitors",
    icon: Monitor,
    isActive: (p) => p === "/" || p.startsWith("/monitors"),
  },
  {
    href: "/incidents",
    label: "Incidents",
    icon: Bell,
    isActive: (p) => p.startsWith("/incidents"),
  },
  {
    href: "/notifications",
    label: "Notifications",
    icon: BellRing,
    isActive: (p) => p.startsWith("/notifications"),
  },
  {
    href: "/status",
    label: "Status page",
    icon: ExternalLink,
    isActive: () => false,
    external: true,
  },
];

const SETTINGS_ITEM: NavItem = {
  href: "/settings",
  label: "Settings",
  icon: Settings,
  isActive: (p) => p.startsWith("/settings"),
};

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = item.isActive(pathname);
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      {...(item.external
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
      className={`flex h-10 shrink-0 items-center gap-3 whitespace-nowrap rounded-lg px-3 text-[14px] transition-colors ${
        active
          ? "bg-[#1c1c1f] text-white"
          : "text-zinc-300 hover:bg-[#151517] hover:text-white"
      }`}
    >
      <Icon aria-hidden="true" size={18} strokeWidth={1.75} />
      {item.label}
    </Link>
  );
}

function NavList({
  pathname,
  showSettings,
}: {
  pathname: string;
  showSettings: boolean;
}) {
  return (
    <>
      {NAV_ITEMS.map((item) => (
        <NavLink key={item.href} item={item} pathname={pathname} />
      ))}

      {showSettings && (
        <>
          <div
            aria-hidden="true"
            className="mx-2 my-4 hidden border-t border-[#26262a] md:block"
          />
          <NavLink item={SETTINGS_ITEM} pathname={pathname} />
        </>
      )}
    </>
  );
}

// Reads the current URL, so it renders at request time inside <Suspense>.
function CurrentNavList({ showSettings }: { showSettings: boolean }) {
  const pathname = usePathname();
  return <NavList pathname={pathname} showSettings={showSettings} />;
}

export default function Sidebar({ showSettings }: { showSettings: boolean }) {
  return (
    <aside className="border-b border-[#1f1f23] px-4 pt-5 pb-3 md:sticky md:top-0 md:h-screen md:w-[215px] md:shrink-0 md:border-r md:border-b-0 md:px-4 md:pt-6">
      <Link
        href="/"
        className="mb-5 flex items-center gap-2.5 px-2 md:mb-8"
      >
        <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#2563eb]">
          <Activity
            aria-hidden="true"
            size={15}
            strokeWidth={2.25}
            className="text-white"
          />
        </span>
        <span className="text-[17px] font-semibold tracking-tight text-white">
          PulseOps
        </span>
      </Link>

      <nav
        aria-label="Main"
        className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none] md:mx-0 md:flex-col md:overflow-visible md:px-0"
      >
        <Suspense
          fallback={<NavList pathname="" showSettings={showSettings} />}
        >
          <CurrentNavList showSettings={showSettings} />
        </Suspense>
      </nav>
    </aside>
  );
}

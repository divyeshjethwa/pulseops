"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Ellipsis, Pause, Play } from "lucide-react";

type Props = {
  monitorId: string;
  monitorName: string;
  url: string;
  isActive: boolean;
  canManage: boolean;
};

const ITEM_CLASS =
  "flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] text-zinc-200 hover:bg-[#1f1f23] focus-visible:bg-[#1f1f23] focus-visible:outline-none disabled:opacity-50";

export default function MonitorRowMenu({
  monitorId,
  monitorName,
  url,
  isActive,
  canManage,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function toggleActive() {
    setSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/monitors/${monitorId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error ?? "Couldn't update the monitor.");
      }

      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Couldn't update the monitor."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      ref={containerRef}
      className={`relative ${open ? "z-30" : "z-10"}`}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Actions for ${monitorName}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-300 hover:bg-[#1f1f23] hover:text-white"
      >
        <Ellipsis aria-hidden="true" size={18} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute top-full right-0 z-20 mt-1 w-52 overflow-hidden rounded-lg border border-[#2a2a2f] bg-[#161618] py-1 shadow-xl shadow-black/40"
        >
          <Link
            role="menuitem"
            href={`/monitors/${monitorId}`}
            className={ITEM_CLASS}
          >
            View details
          </Link>

          <a
            role="menuitem"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={ITEM_CLASS}
          >
            Open site
            <ArrowUpRight
              aria-hidden="true"
              size={14}
              className="ml-auto text-zinc-500"
            />
          </a>

          {canManage && (
            <>
              <div className="my-1 border-t border-[#2a2a2f]" />
              <button
                role="menuitem"
                type="button"
                onClick={toggleActive}
                disabled={saving}
                className={ITEM_CLASS}
              >
                {isActive ? (
                  <Pause aria-hidden="true" size={14} />
                ) : (
                  <Play aria-hidden="true" size={14} />
                )}
                {isActive ? "Pause monitoring" : "Resume monitoring"}
              </button>
              {error && (
                <p className="px-3 pt-1 pb-2 text-[12px] text-[#f87171]">
                  {error}
                </p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

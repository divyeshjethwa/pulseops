"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import MonitorIcon from "@/components/monitors/MonitorIcon";
import { MONITOR_ICONS, type MonitorIconName } from "@/lib/monitor-icons";

const INPUT_CLASS =
  "h-10 w-full rounded-lg border border-[#2a2a2f] bg-[#0a0a0b] px-3 text-[14px] text-white placeholder:text-zinc-600 focus:border-[#3b82f6] focus:outline-none";

export default function AddMonitorButton() {
  const router = useRouter();
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [icon, setIcon] = useState<MonitorIconName>("globe");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  function close() {
    setOpen(false);
    setError(null);
    triggerRef.current?.focus();
  }

  useEffect(() => {
    if (!open) return;

    nameRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        setError(null);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) {
      setError("Enter a name for this monitor.");
      return;
    }

    if (!url.trim()) {
      setError("Enter the URL to monitor.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/monitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          url: url.trim(),
          icon,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error ?? "Couldn't add the monitor.");
      }

      setName("");
      setUrl("");
      setIcon("globe");
      close();
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Couldn't add the monitor."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-[14px] font-medium text-black transition-colors hover:bg-zinc-200"
      >
        <Plus aria-hidden="true" size={17} strokeWidth={2} />
        Add monitor
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          onPointerDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="w-full max-w-md rounded-xl border border-[#2a2a2f] bg-[#111113] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 id={titleId} className="text-[16px] font-semibold text-white">
                Add monitor
              </h2>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:bg-[#1f1f23] hover:text-white"
              >
                <X aria-hidden="true" size={17} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
              <label className="block">
                <span className="mb-1.5 block text-[13px] text-zinc-300">
                  Name
                </span>
                <input
                  ref={nameRef}
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setError(null);
                  }}
                  maxLength={60}
                  placeholder="Marketing site"
                  className={INPUT_CLASS}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-[13px] text-zinc-300">
                  URL
                </span>
                <input
                  value={url}
                  onChange={(event) => {
                    setUrl(event.target.value);
                    setError(null);
                  }}
                  type="url"
                  inputMode="url"
                  placeholder="https://example.com"
                  className={INPUT_CLASS}
                />
              </label>

              <fieldset>
                <legend className="mb-1.5 text-[13px] text-zinc-300">
                  Icon
                </legend>
                <div className="grid grid-cols-6 gap-2">
                  {MONITOR_ICONS.map((option) => (
                    <label
                      key={option}
                      className={`flex h-10 cursor-pointer items-center justify-center rounded-lg border transition-colors has-focus-visible:ring-2 has-focus-visible:ring-[#3b82f6] ${
                        icon === option
                          ? "border-[#3b82f6] bg-[#172554] text-white"
                          : "border-[#2a2a2f] text-zinc-400 hover:text-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name="icon"
                        value={option}
                        checked={icon === option}
                        onChange={() => setIcon(option)}
                        className="sr-only"
                        aria-label={option.replace("-", " ")}
                      />
                      <MonitorIcon name={option} />
                    </label>
                  ))}
                </div>
              </fieldset>

              {error && (
                <p role="alert" className="text-[13px] text-[#f87171]">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={close}
                  className="h-10 rounded-lg border border-[#2a2a2f] px-4 text-[14px] text-zinc-200 hover:bg-[#1f1f23]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 rounded-lg bg-white px-4 text-[14px] font-medium text-black hover:bg-zinc-200 disabled:opacity-60"
                >
                  {saving ? "Adding…" : "Add monitor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

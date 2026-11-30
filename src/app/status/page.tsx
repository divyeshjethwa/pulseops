import type { Metadata } from "next";
import Link from "next/link";
import { Activity } from "lucide-react";

export const metadata: Metadata = { title: "Status" };

export default function StatusPage() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl border border-[#26262a] bg-[#111113] px-6 py-10 text-center">
        <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-[#2563eb]">
          <Activity aria-hidden="true" size={18} className="text-white" />
        </span>
        <h1 className="mt-4 text-[18px] font-semibold text-white">
          Status page coming soon
        </h1>
        <p className="mt-2 text-[14px] text-zinc-400">
          A public overview of every service&apos;s availability is on its way.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block text-[14px] text-[#60a5fa] hover:underline"
        >
          Go to monitors
        </Link>
      </div>
    </main>
  );
}

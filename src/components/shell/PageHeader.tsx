import type { ReactNode } from "react";

type Props = {
  title: string;
  description: string;
  actions?: ReactNode;
};

export default function PageHeader({ title, description, actions }: Props) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-white">
          {title}
        </h1>
        <p className="mt-2 text-[14px] text-zinc-400">{description}</p>
      </div>
      {actions}
    </header>
  );
}

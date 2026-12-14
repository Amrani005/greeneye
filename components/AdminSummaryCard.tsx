import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type AdminSummaryCardProps = {
  label: string;
  value: number;
  href: string;
  icon: ReactNode;
};

export default function AdminSummaryCard({ label, value, href, icon }: AdminSummaryCardProps) {
  return (
    <Link
      href={href}
      className="flex min-w-0 items-center justify-between gap-4 rounded-xl
       bg-white border border-zinc-200 p-6 shadow-sm transition-shadow hover:shadow-md dark:bg-stone-900 dark:border-stone-600"
    >
      <div className="min-w-0">
        <p className="text-sm text-stone-500 dark:text-stone-400">{label}</p>
        <strong className="mt-2 block text-3xl">{value}</strong>
      </div>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#0D3B31]">
        {icon}
      </span>
      <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-stone-400" />
    </Link>
  );
}

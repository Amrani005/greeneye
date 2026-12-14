import SideBarNav from "@/components/SideBarNav";
import { requireOwner } from "@/lib/owner-auth";

export default async function AdminPanelLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireOwner();

  return (
    <div dir="ltr" className="min-h-dvh bg-[#f8fafc] font-sans text-[#141414] dark:bg-neutral-950 dark:text-stone-100">
      <SideBarNav />
      {children}
    </div>
  );
}

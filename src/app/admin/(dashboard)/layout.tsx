import { redirect } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import Toaster from "@/components/ui/Toaster";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = {
  title: "Command Center",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const unread = await db.message
    .count({ where: { read: false, archived: false } })
    .catch(() => 0);

  return (
    <AdminSidebar email={session.email} name={session.name} unread={unread}>
      {children}
      <Toaster />
    </AdminSidebar>
  );
}

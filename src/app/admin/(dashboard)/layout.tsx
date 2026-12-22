import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { cached } from "@/lib/server-cache";
import { AdminSidebar } from "@/components/admin/admin-sidebar";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const dbConfigured = isDatabaseConfigured();
  let unreadCount = 0;
  if (dbConfigured) {
    try {
      unreadCount = await cached("admin:unreadCount", 30_000, () =>
        prisma.contactMessage.count({ where: { status: "unread" } })
      );
    } catch {}
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <AdminSidebar email={session.email} unreadCount={unreadCount} dbConfigured={dbConfigured} />
      <main className="flex-1 w-full md:pl-64">
        <div className="p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">{children}</div>
      </main>
    </div>
  );
}

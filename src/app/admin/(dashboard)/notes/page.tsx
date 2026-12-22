import { getNotes } from "@/lib/data";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { cached } from "@/lib/server-cache";
import { NotesManager } from "@/components/admin/notes-manager";

export const dynamic = "force-dynamic";

export default async function AdminNotesPage() {
  const [notes, subscribers] = await Promise.all([
    getNotes({ includeDrafts: true }),
    isDatabaseConfigured()
      ? cached("admin:subscribers", 30_000, async () => {
          const rows = await prisma.subscriber.findMany({ orderBy: { createdAt: "desc" } });
          return rows.map((r) => ({ id: r.id, email: r.email, createdAt: r.createdAt.toISOString() }));
        }).catch(() => [])
      : Promise.resolve([]),
  ]);
  return <NotesManager notes={notes} subscribers={subscribers} />;
}

import { getNotes } from "@/lib/data";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { cached } from "@/lib/server-cache";
import { NotesManager } from "@/components/admin/notes-manager";

export const dynamic = "force-dynamic";

export default async function AdminNotesPage() {
  const [notes, subscriberCount] = await Promise.all([
    getNotes({ includeDrafts: true }),
    isDatabaseConfigured()
      ? cached("admin:subscriberCount", 60_000, () => prisma.subscriber.count()).catch(() => 0)
      : Promise.resolve(0),
  ]);
  return <NotesManager notes={notes} subscriberCount={subscriberCount} />;
}

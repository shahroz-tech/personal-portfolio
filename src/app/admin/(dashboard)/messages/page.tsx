import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { cached } from "@/lib/server-cache";
import { getMailStatus } from "@/lib/mail";
import { MessagesManager } from "@/components/admin/messages-manager";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const mail = getMailStatus();
  if (!isDatabaseConfigured()) {
    return <MessagesManager messages={[]} mailConfigured={mail.configured} />;
  }

  const serialized = await cached("admin:messages", 30_000, async () => {
    const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
    return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
  });
  return <MessagesManager messages={serialized} mailConfigured={mail.configured} />;
}

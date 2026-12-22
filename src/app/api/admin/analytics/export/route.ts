import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { csvEscape } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return new NextResponse("sessionId,path,referrer,country,city,device,browser,durationSeconds,createdAt\n", {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="portfolio-analytics.csv"',
      },
    });
  }

  const rows = await prisma.pageViewEvent.findMany({
    orderBy: { createdAt: "desc" },
    take: 5000,
  });

  const header = "sessionId,path,referrer,country,city,device,browser,durationSeconds,createdAt";
  const body = rows
    .map((r) =>
      [
        r.sessionId,
        r.path,
        r.referrer,
        r.country,
        r.city,
        r.device,
        r.browser,
        r.durationSeconds,
        r.createdAt.toISOString(),
      ]
        .map(csvEscape)
        .join(",")
    )
    .join("\n");

  return new NextResponse(`${header}\n${body}\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="portfolio-analytics.csv"',
    },
  });
}

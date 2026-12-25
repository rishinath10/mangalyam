import { db } from "@/lib/db";
import { requireInvitation } from "@/lib/auth/ownership";
import { ApiError } from "@/lib/api";
import { NextResponse } from "next/server";
import { occasionLabel } from "@/lib/ceremonies";
import { csvCell } from "@/lib/csv";
import { slugify } from "@/lib/slug";

type Params = { params: Promise<{ invitationId: string }> };

export async function GET(_req: Request, { params }: Params) {
  try {
    const { invitationId } = await params;
    const { invitation } = await requireInvitation(invitationId);

    const rsvps = await db.rsvp.findMany({
      where: { invitationId: invitation.id },
      orderBy: { createdAt: "asc" },
    });

    const header = ["Name", "Attending", "Guests", "Meal", "Message", "Replied at"];
    const rows = rsvps.map((r) =>
      [
        r.guestName,
        r.attending ? "Yes" : "No",
        r.guestCount,
        r.mealPreference,
        r.message,
        r.createdAt.toISOString(),
      ]
        .map(csvCell)
        .join(","),
    );

    // A BOM so Excel reads the UTF-8 names correctly rather than mangling them.
    const csv = `﻿${header.map(csvCell).join(",")}\n${rows.join("\n")}\n`;
    const label = occasionLabel(invitation.ceremonyType, invitation.customCeremonyName, invitation.event.eventType);
    const name = slugify(`${label} rsvps`);

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${name || "rsvps"}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    if (err instanceof ApiError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}

import { NextResponse } from "next/server";
import { ApiError } from "@/lib/api";
import { csvCell } from "@/lib/csv";
import { splitHostNames } from "@/lib/format";
import { loadGuests, requirePlanner } from "@/lib/planner/access";
import { matchReplies, standing } from "@/lib/planner/guests";

type Params = { params: Promise<{ eventId: string }> };

const LABEL = { coming: "Coming", declined: "Not coming", sent: "No reply yet", todo: "Not sent" } as const;

export async function GET(_req: Request, { params }: Params) {
  try {
    const event = await requirePlanner((await params).eventId);
    const { guests, replies } = await loadGuests(event.id);
    const { linked } = matchReplies(guests, replies);
    const [one, two] = splitHostNames(event.hostNames);
    const lines = [
      ["Name", "Phone", "Side", "Invited", "Status", "Coming", "Note"],
      ...guests.map((g) => {
        const s = standing(g, linked.get(g.id) ?? []);
        return [g.name, g.phone, two && g.side ? (g.side === "one" ? one : two) : null, g.party, LABEL[s.status], s.people, g.note];
      }),
    ].map((row) => row.map(csvCell).join(","));
    // A BOM so Excel reads the UTF-8 names correctly rather than mangling them.
    return new NextResponse(`\uFEFF${lines.join("\n")}\n`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="guest-list.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    if (err instanceof ApiError) return NextResponse.json({ error: err.message }, { status: err.status });
    throw err;
  }
}

import { NextResponse } from "next/server";
import { ApiError } from "@/lib/api";
import { csvCell } from "@/lib/csv";
import { loadBudget, requirePlanner } from "@/lib/planner/access";
import { itemMoney } from "@/lib/planner/budget";

type Params = { params: Promise<{ eventId: string }> };

const ringgit = (sen: number) => (sen / 100).toFixed(2);

export async function GET(_req: Request, { params }: Params) {
  try {
    const event = await requirePlanner((await params).eventId, "budget");
    const { items } = await loadBudget(event.id);
    const lines = [
      ["Cost", "Vendor", "Phone", "Total (RM)", "Paid (RM)", "Still to pay (RM)", "Next payment", "Note"],
      ...items.map((i) => {
        const m = itemMoney(i);
        const next = i.payments.filter((p) => !p.paidOn && p.due).map((p) => p.due!).sort()[0] ?? null;
        return [i.title, i.vendor, i.phone, m.priced ? ringgit(m.total) : null, ringgit(m.paid), ringgit(m.owing), next, i.note];
      }),
    ].map((row) => row.map(csvCell).join(","));
    // A BOM so Excel reads the UTF-8 names correctly rather than mangling them.
    return new NextResponse(`\uFEFF${lines.join("\n")}\n`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="budget.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    if (err instanceof ApiError) return NextResponse.json({ error: err.message }, { status: err.status });
    throw err;
  }
}

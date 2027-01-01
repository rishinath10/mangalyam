import { db } from "@/lib/db";
import { badRequest, handle, notFound, parseBody } from "@/lib/api";
import { requireEvent } from "@/lib/auth/ownership";
import { siteUrl } from "@/lib/email/send";
import { isUuid } from "@/lib/planner/access";
import { MAX_SHARES, newToken } from "@/lib/planner/share";
import { shareAddSchema } from "@/lib/validation";

/** Makes a link that lets one person into this planner. The host alone may. */
export async function POST(req: Request, { params }: { params: Promise<{ eventId: string }> }) {
  return handle(async () => {
    const { eventId } = await params;
    if (!isUuid(eventId)) throw notFound("Event");
    const { event } = await requireEvent(eventId);
    const body = await parseBody(req, shareAddSchema);
    // A link nobody used in time is only clutter, and should not use up a place.
    await db.plannerShare.deleteMany({ where: { eventId: event.id, userId: null, expiresAt: { lte: new Date() } } });
    if ((await db.plannerShare.count({ where: { eventId: event.id } })) >= MAX_SHARES) {
      throw badRequest(`You can share a planner with up to ${MAX_SHARES} people. Remove someone first.`);
    }
    const { token, tokenHash, expiresAt } = newToken();
    const { id } = await db.plannerShare.create({
      data: { eventId: event.id, name: body.name, money: body.money, tokenHash, expiresAt },
      select: { id: true },
    });
    // The only time the link itself is ever seen.
    return { id, url: siteUrl(`/join/${token}`) };
  });
}

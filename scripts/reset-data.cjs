/**
 * Owner maintenance: start fresh.
 *
 *   node scripts/reset-data.cjs            dry run: lists what would be deleted
 *   node scripts/reset-data.cjs --confirm  deletes it
 *
 * Deletes every customer account except those in ADMIN_EMAILS (their events,
 * invitations, replies and purchase records go with them), and clears the
 * admin activity log. Admin accounts, designs, quotes and settings are kept.
 * Uploaded photos are left in storage; they are unreachable once the rows go.
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports -- plain Node script run outside the app
const { PrismaClient } = require("@prisma/client");

(async () => {
  const db = new PrismaClient();
  const confirm = process.argv.includes("--confirm");
  const admins = (process.env.ADMIN_EMAILS || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (admins.length === 0) {
    console.error("ADMIN_EMAILS is empty — refusing to run, it would delete every account.");
    process.exit(1);
  }
  const users = await db.user.findMany({ select: { id: true, email: true, _count: { select: { events: true } } } });
  const remove = users.filter((u) => !admins.includes(u.email.toLowerCase()));
  const keep = users.filter((u) => admins.includes(u.email.toLowerCase()));
  const ids = remove.map((u) => u.id);
  const [events, invitations, rsvps, paid, audit] = await Promise.all([
    db.event.count({ where: { userId: { in: ids } } }),
    db.invitation.count({ where: { event: { userId: { in: ids } } } }),
    db.rsvp.count({ where: { invitation: { event: { userId: { in: ids } } } } }),
    db.purchase.count({ where: { status: "paid", event: { userId: { in: ids } } } }),
    db.adminAudit.count(),
  ]);
  console.log(`KEEP ${keep.length}: ${keep.map((u) => u.email).join(", ")}`);
  console.log(`DELETE ${remove.length} customers: ${remove.map((u) => u.email).join(", ") || "none"}`);
  console.log(`  with ${events} events, ${invitations} invitations, ${rsvps} replies, ${paid} paid purchases`);
  console.log(`  and ${audit} activity log entries`);
  if (!confirm) {
    console.log("DRY RUN — nothing deleted. Run with --confirm to delete.");
  } else {
    const d = await db.user.deleteMany({ where: { id: { in: ids } } });
    const a = await db.adminAudit.deleteMany({});
    console.log(`DELETED ${d.count} customers and ${a.count} log entries.`);
  }
  await db.$disconnect();
})().catch((e) => { console.error("ERR", e.message); process.exit(1); });

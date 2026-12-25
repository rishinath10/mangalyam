-- The host's own guest list, and a link from a reply to the person on it.
-- Adds only: no existing row, column or invitation is changed.
CREATE TABLE "guests" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "side" TEXT,
    "party" INTEGER NOT NULL DEFAULT 1,
    "note" TEXT,
    "sent_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "guests_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "guests_event_id_idx" ON "guests"("event_id");
ALTER TABLE "guests" ADD CONSTRAINT "guests_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "rsvps" ADD COLUMN "guest_id" UUID,
ADD COLUMN "guest_checked" BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX "rsvps_guest_id_idx" ON "rsvps"("guest_id");
ALTER TABLE "rsvps" ADD CONSTRAINT "rsvps_guest_id_fkey" FOREIGN KEY ("guest_id") REFERENCES "guests"("id") ON DELETE SET NULL ON UPDATE CASCADE;

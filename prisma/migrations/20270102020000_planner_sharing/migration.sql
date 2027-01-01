-- Additive only: new columns are nullable or defaulted, and one new table.
ALTER TABLE "events" ADD COLUMN "remind" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "events" ADD COLUMN "reminded_on" DATE;
ALTER TABLE "guests" ADD COLUMN "meal" TEXT;

CREATE TABLE "planner_shares" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "user_id" UUID,
    "name" TEXT NOT NULL,
    "money" BOOLEAN NOT NULL DEFAULT false,
    "token_hash" TEXT,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "accepted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "planner_shares_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "planner_shares_token_hash_key" ON "planner_shares"("token_hash");
CREATE UNIQUE INDEX "planner_shares_event_id_user_id_key" ON "planner_shares"("event_id", "user_id");
CREATE INDEX "planner_shares_user_id_idx" ON "planner_shares"("user_id");
ALTER TABLE "planner_shares" ADD CONSTRAINT "planner_shares_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "planner_shares" ADD CONSTRAINT "planner_shares_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

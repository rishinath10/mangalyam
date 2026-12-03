-- Email: password resets, and the once-a-day summary of new replies.
--
-- A reset token is stored only as its SHA-256 hash, so a copy of this table
-- cannot be used to take over an account. Each is single-use and short-lived.
CREATE TABLE "password_reset_tokens" (
  "id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "token_hash" TEXT NOT NULL,
  "expires_at" TIMESTAMP(3) NOT NULL,
  "used_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "password_reset_tokens_token_hash_key" ON "password_reset_tokens"("token_hash");
CREATE INDEX "password_reset_tokens_user_id_idx" ON "password_reset_tokens"("user_id");
ALTER TABLE "password_reset_tokens"
  ADD CONSTRAINT "password_reset_tokens_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- On by default: a host who has sent an invitation wants to know who replied.
ALTER TABLE "users" ADD COLUMN "rsvp_digest" BOOLEAN NOT NULL DEFAULT true;

-- Which replies have already gone out in a summary. Existing replies are
-- marked as sent so the first summary does not replay a whole guest list.
ALTER TABLE "rsvps" ADD COLUMN "digested_at" TIMESTAMP(3);
UPDATE "rsvps" SET "digested_at" = CURRENT_TIMESTAMP;
CREATE INDEX "rsvps_digested_at_idx" ON "rsvps"("digested_at");

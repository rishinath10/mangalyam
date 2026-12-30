-- A vendor's phone number and email, and a count of taps on each. Additive only.
ALTER TABLE "vendors"
  ADD COLUMN "phone" TEXT,
  ADD COLUMN "email" TEXT,
  ADD COLUMN "call_taps" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "mail_taps" INTEGER NOT NULL DEFAULT 0;

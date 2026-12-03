-- Payment details and refunds, for the admin payments list.
ALTER TABLE "purchases" ADD COLUMN "payment_intent_id" TEXT;
ALTER TABLE "purchases" ADD COLUMN "payment_method" TEXT;
ALTER TABLE "purchases" ADD COLUMN "paid_at" TIMESTAMP(3);
ALTER TABLE "purchases" ADD COLUMN "refunded_at" TIMESTAMP(3);
ALTER TABLE "purchases" ADD COLUMN "refund_reason" TEXT;
ALTER TABLE "purchases" ADD COLUMN "refunded_by" TEXT;

CREATE UNIQUE INDEX "purchases_payment_intent_id_key" ON "purchases"("payment_intent_id");
CREATE INDEX "purchases_status_created_at_idx" ON "purchases"("status", "created_at");

-- Purchases already paid get a best-guess paid date: when they were made.
UPDATE "purchases" SET "paid_at" = "created_at" WHERE "status" = 'paid' AND "paid_at" IS NULL;

-- The event budget: a total, the costs, and what has been or will be paid. Additive only.
ALTER TABLE "events" ADD COLUMN "budget_sen" INTEGER;

CREATE TABLE "budget_items" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "cost_sen" INTEGER,
    "vendor" TEXT,
    "phone" TEXT,
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "budget_items_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "budget_payments" (
    "id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "amount_sen" INTEGER NOT NULL,
    "due" DATE,
    "paid_on" DATE,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "budget_payments_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "budget_items_event_id_idx" ON "budget_items"("event_id");
CREATE INDEX "budget_payments_item_id_idx" ON "budget_payments"("item_id");

ALTER TABLE "budget_items" ADD CONSTRAINT "budget_items_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "budget_payments" ADD CONSTRAINT "budget_payments_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "budget_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- What a family has done to the wedding checklist: ticks, dates, names, and
-- the items they added. Adds only: no existing table is changed.
CREATE TABLE "plan_tasks" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "key" TEXT,
    "title" TEXT,
    "due" DATE,
    "who" TEXT,
    "note" TEXT,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "done_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "plan_tasks_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "plan_tasks_event_id_key_key" ON "plan_tasks"("event_id", "key");
ALTER TABLE "plan_tasks" ADD CONSTRAINT "plan_tasks_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

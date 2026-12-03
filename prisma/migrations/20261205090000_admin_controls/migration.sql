-- Admin controls: suspension, view counts, runtime settings, audit log, notes.
ALTER TABLE "users" ADD COLUMN "suspended_at" TIMESTAMP(3);
ALTER TABLE "users" ADD COLUMN "suspend_reason" TEXT;
ALTER TABLE "invitations" ADD COLUMN "view_count" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "site_settings" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" TEXT,
    CONSTRAINT "site_settings_pkey" PRIMARY KEY ("key")
);

CREATE TABLE "admin_audit" (
    "id" UUID NOT NULL,
    "actor" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "target_type" TEXT,
    "target_id" TEXT,
    "summary" TEXT NOT NULL,
    "meta" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "admin_audit_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "admin_audit_created_at_idx" ON "admin_audit"("created_at");
CREATE INDEX "admin_audit_target_type_target_id_idx" ON "admin_audit"("target_type", "target_id");

CREATE TABLE "admin_notes" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "author" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "admin_notes_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "admin_notes_user_id_created_at_idx" ON "admin_notes"("user_id", "created_at");
ALTER TABLE "admin_notes" ADD CONSTRAINT "admin_notes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

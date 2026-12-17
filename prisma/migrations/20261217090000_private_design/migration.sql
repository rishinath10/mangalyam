-- A design made privately for one host, remembered on their invitation so
-- they can switch designs and come back to it.
ALTER TABLE "invitations" ADD COLUMN "private_template_id" TEXT;

-- Invitations already on a private design keep it in their picker.
UPDATE "invitations" SET "private_template_id" = "template_id"
WHERE "template_id" IN ('custom-jasmine-lotus-01', 'custom-thamarai-hk-01');

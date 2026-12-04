-- AlterTable
ALTER TABLE "invitation_settings" ADD COLUMN "music_start" INTEGER,
ADD COLUMN "music_title" TEXT;

-- AlterTable
ALTER TABLE "invitations" ADD COLUMN "father_one" TEXT,
ADD COLUMN "mother_one" TEXT,
ADD COLUMN "father_two" TEXT,
ADD COLUMN "mother_two" TEXT;

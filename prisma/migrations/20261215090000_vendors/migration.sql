-- CreateEnum
CREATE TYPE "VendorCategory" AS ENUM ('planner', 'decor', 'photography', 'catering', 'makeup', 'venue', 'music');

-- CreateTable
CREATE TABLE "vendors" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "VendorCategory" NOT NULL,
    "state" TEXT,
    "area" TEXT,
    "blurb" TEXT NOT NULL,
    "about" TEXT,
    "logo_url" TEXT,
    "cover_url" TEXT,
    "photos" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "whatsapp" TEXT,
    "instagram" TEXT,
    "tiktok" TEXT,
    "facebook" TEXT,
    "website" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "views" INTEGER NOT NULL DEFAULT 0,
    "wa_taps" INTEGER NOT NULL DEFAULT 0,
    "ig_taps" INTEGER NOT NULL DEFAULT 0,
    "tt_taps" INTEGER NOT NULL DEFAULT 0,
    "fb_taps" INTEGER NOT NULL DEFAULT 0,
    "web_taps" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vendors_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "vendors_slug_key" ON "vendors"("slug");

-- CreateIndex
CREATE INDEX "vendors_published_category_sort_order_idx" ON "vendors"("published", "category", "sort_order");

-- CreateIndex
CREATE INDEX "vendors_published_featured_sort_order_idx" ON "vendors"("published", "featured", "sort_order");

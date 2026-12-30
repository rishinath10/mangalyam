/**
 * Owner maintenance: adds a vendor listing from a folder beside this file.
 *
 *   node scripts/vendors/add.cjs amazshot-visuals              dry run: says what would be added
 *   node scripts/vendors/add.cjs amazshot-visuals --publish    adds it and shows it on the site
 *
 * The folder holds vendor.json, logo.webp, cover.webp and numbered pictures.
 * It only ever adds: a vendor that already exists is left exactly as it is.
 */
/* eslint-disable @typescript-eslint/no-require-imports -- plain Node script run outside the app */
const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { PrismaClient } = require("@prisma/client");
const { PutObjectCommand, S3Client } = require("@aws-sdk/client-s3");

(async () => {
  const [name, flag] = process.argv.slice(2);
  if (!/^[a-z0-9-]+$/.test(name || "")) throw new Error("Name the vendor's folder");
  const dir = path.join(__dirname, name);
  const vendor = JSON.parse(fs.readFileSync(path.join(dir, "vendor.json"), "utf8"));
  const photos = fs.readdirSync(dir).filter((f) => /^\d+-.*\.webp$/.test(f)).sort((a, b) => parseInt(a) - parseInt(b));

  const db = new PrismaClient();
  try {
    if (await db.vendor.findUnique({ where: { slug: vendor.slug } })) {
      console.log(`${vendor.name} is already listed, nothing changed`);
      return;
    }
    if (flag !== "--publish") {
      console.log(`DRY RUN: would add ${vendor.name} with a logo, a cover and ${photos.length} pictures`);
      return;
    }
    const s3 = new S3Client({
      endpoint: process.env.S3_ENDPOINT,
      region: process.env.S3_REGION || "us-east-1",
      credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY },
      forcePathStyle: true,
    });
    const id = randomUUID();
    const put = async (file) => {
      const key = `vendors/${id}/${randomUUID()}.webp`;
      await s3.send(
        new PutObjectCommand({
          Bucket: process.env.S3_BUCKET,
          Key: key,
          Body: fs.readFileSync(path.join(dir, file)),
          ContentType: "image/webp",
          CacheControl: "public, max-age=31536000, immutable",
        }),
      );
      return `${process.env.S3_PUBLIC_URL.replace(/\/+$/, "")}/${key}`;
    };
    const logoUrl = await put("logo.webp");
    const coverUrl = await put("cover.webp");
    const urls = [];
    for (const f of photos) urls.push(await put(f));
    // One transaction: the listing and its line in the activity log, or neither.
    await db.$transaction([
      db.vendor.create({ data: { ...vendor, id, logoUrl, coverUrl, photos: urls, published: true } }),
      db.adminAudit.create({
        data: { actor: "system", action: "vendor.create", targetType: "vendor", targetId: id, summary: `Added vendor ${vendor.name}` },
      }),
    ]);
    console.log(`Added ${vendor.name} with ${urls.length} pictures`);
  } finally {
    await db.$disconnect();
  }
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});

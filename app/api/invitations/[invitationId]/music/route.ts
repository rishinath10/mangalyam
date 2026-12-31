import { db } from "@/lib/db";
import { badRequest, handle } from "@/lib/api";
import { requireInvitation } from "@/lib/auth/ownership";
import { deleteImage, isStoredUrl, storeAudio } from "@/lib/storage";
import { ACCEPTED_AUDIO_TYPES, MAX_AUDIO_BYTES } from "@/lib/music";

type Params = { params: Promise<{ invitationId: string }> };

export const runtime = "nodejs";

/**
 * What the bytes actually are, whatever the file claims. An MP3 starts with an
 * ID3 tag or an MPEG frame sync; an M4A is an MP4 container with "ftyp" at
 * byte 4. Anything else is refused, so the public page never serves a file
 * that merely has an .mp3 name.
 */
function sniff(buf: Buffer): "audio/mpeg" | "audio/mp4" | null {
  if (buf.length < 12) return null;
  if (buf.toString("latin1", 0, 3) === "ID3") return "audio/mpeg";
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return "audio/mpeg";
  if (buf.toString("latin1", 4, 8) === "ftyp") return "audio/mp4";
  return null;
}

/** "02 - Kanna Kaatu Podhum (Wedding Mix).mp3" → "02 - Kanna Kaatu Podhum (Wedding Mix)" */
function titleFrom(name: string): string {
  return name.replace(/\.[a-z0-9]{2,4}$/i, "").replace(/[_]+/g, " ").trim().slice(0, 120) || "Your song";
}

/** Uploads the host's own song and turns music on with it. */
export async function POST(req: Request, { params }: Params) {
  return handle(async () => {
    const { invitationId } = await params;
    const { invitation } = await requireInvitation(invitationId);

    const form = await req.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) throw badRequest("Your song did not reach us. Please check your connection and try again.");
    if (file.size > MAX_AUDIO_BYTES) {
      throw badRequest(`Songs must be under ${Math.round(MAX_AUDIO_BYTES / 1024 / 1024)} MB`);
    }
    const looksAudio =
      ACCEPTED_AUDIO_TYPES.includes(file.type as (typeof ACCEPTED_AUDIO_TYPES)[number]) ||
      /\.(mp3|m4a|aac)$/i.test(file.name);
    if (!looksAudio) throw badRequest("Upload an MP3 or M4A song");

    const buffer = Buffer.from(await file.arrayBuffer());
    const type = sniff(buffer);
    if (!type) throw badRequest("That file could not be read as an MP3 or M4A song");

    const stored = await storeAudio(buffer, type, `invitations/${invitation.id}/music`);
    const title = titleFrom(file.name);

    const previous = await db.invitationSettings.findUnique({
      where: { invitationId: invitation.id },
      select: { musicUrl: true },
    });
    const settings = await db.invitationSettings.upsert({
      where: { invitationId: invitation.id },
      create: { invitationId: invitation.id, musicEnabled: true, musicUrl: stored.url, musicTitle: title, musicStart: null },
      update: { musicEnabled: true, musicUrl: stored.url, musicTitle: title, musicStart: null },
    });
    if (previous?.musicUrl && isStoredUrl(previous.musicUrl)) await deleteImage(previous.musicUrl);

    return { musicUrl: settings.musicUrl, musicTitle: settings.musicTitle, musicEnabled: settings.musicEnabled };
  });
}

/** Removes the music. An uploaded file is deleted from storage too. */
export async function DELETE(_req: Request, { params }: Params) {
  return handle(async () => {
    const { invitationId } = await params;
    const { invitation } = await requireInvitation(invitationId);
    const previous = await db.invitationSettings.findUnique({
      where: { invitationId: invitation.id },
      select: { musicUrl: true },
    });
    await db.invitationSettings.updateMany({
      where: { invitationId: invitation.id },
      data: { musicUrl: null, musicTitle: null, musicStart: null },
    });
    if (previous?.musicUrl && isStoredUrl(previous.musicUrl)) await deleteImage(previous.musicUrl);
    return { ok: true };
  });
}

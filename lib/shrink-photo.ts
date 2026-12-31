/**
 * Makes a photo small enough to send from a phone.
 *
 * A new phone takes pictures of 10 to 20 MB, and nothing on an invitation is
 * shown larger than 2000px, so sending the original only costs the customer
 * their data and their patience. Anything that cannot be read here goes up
 * untouched: the server decides whether it is really a picture.
 */
const SMALL_ENOUGH = 1.5 * 1024 * 1024;
const MAX_EDGE = 2400;

export async function shrinkPhoto(file: File): Promise<File> {
  if (file.size <= SMALL_ENOUGH) return file;
  const url = URL.createObjectURL(file);
  try {
    // An <img>, not createImageBitmap: every browser turns it the right way up.
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, MAX_EDGE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.88));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], "photo.jpg", { type: "image/jpeg" });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(url);
  }
}

const THUMBNAIL_SIZE = 160;
const THUMBNAIL_QUALITY = 0.7;

/**
 * Small square-ish JPEG data URL of a photo, for lists. Returns `null` when the browser cannot
 * decode the image. The original is never stored, only this thumbnail.
 */
export async function createThumbnail(file: File): Promise<string | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, THUMBNAIL_SIZE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return canvas.toDataURL("image/jpeg", THUMBNAIL_QUALITY);
  } catch {
    return null;
  }
}

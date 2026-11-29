/** Rules and image handling for a profile photo the person uploads. Everything stays in the browser. */

export const PHOTO_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const PHOTO_SIZE = 192;
const PHOTO_QUALITY = 0.85;

/** Returns a message for the person when the file cannot be used, otherwise `null`. */
export function validatePhoto(file: File): string | null {
  if (!(PHOTO_TYPES as readonly string[]).includes(file.type)) {
    return "Use a PNG, JPG or WebP picture.";
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return "The picture is bigger than 5 MB.";
  }
  return null;
}

/** Reads the file, reporting progress from 0 to 100, and returns the bytes as a data URL. */
function readAsDataUrl(file: File, onProgress: (percent: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/** Cuts the picture to a centered square and shrinks it, so it is small enough to keep in the browser. */
async function toSquare(dataUrl: string): Promise<string> {
  const image = new Image();
  image.src = dataUrl;
  await image.decode();

  const side = Math.min(image.naturalWidth, image.naturalHeight);
  const canvas = document.createElement("canvas");
  canvas.width = PHOTO_SIZE;
  canvas.height = PHOTO_SIZE;
  canvas
    .getContext("2d")
    ?.drawImage(
      image,
      (image.naturalWidth - side) / 2,
      (image.naturalHeight - side) / 2,
      side,
      side,
      0,
      0,
      PHOTO_SIZE,
      PHOTO_SIZE
    );
  return canvas.toDataURL("image/jpeg", PHOTO_QUALITY);
}

/** Turns the chosen file into a small square photo. Throws when the browser cannot read the picture. */
export async function prepareProfilePhoto(file: File, onProgress: (percent: number) => void): Promise<string> {
  const dataUrl = await readAsDataUrl(file, onProgress);
  return toSquare(dataUrl);
}

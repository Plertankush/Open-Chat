const LINK_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);
const IMAGE_DATA_URL = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/;

/** True for an absolute `http`, `https` or `mailto` address. Anything else (javascript:, data:, relative text) is refused. */
export function isSafeLink(value: string): boolean {
  try {
    return LINK_PROTOCOLS.has(new URL(value).protocol);
  } catch {
    return false;
  }
}

/** True for an `https` image address, a same-site path, or an inline PNG / JPEG / WEBP / GIF. SVG data is refused because it can carry scripts. */
export function isSafeImage(value: string): boolean {
  if (value.startsWith("/") && !value.startsWith("//")) {
    return true;
  }
  if (IMAGE_DATA_URL.test(value)) {
    return true;
  }
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

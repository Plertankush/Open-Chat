/** The two export steps that need a browser: printing a page to PDF, and drawing an image into a bitmap. */

const PRINT_CLEANUP_MS = 60_000;
const MAX_SIDE = 4096;

/** Opens the print dialog for a complete HTML page (the person chooses "Save as PDF"). Uses a hidden frame, so no pop-up is needed. */
export function printHtml(html: string): void {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  frame.srcdoc = html;
  frame.onload = () => {
    frame.contentWindow?.focus();
    frame.contentWindow?.print();
    window.setTimeout(() => frame.remove(), PRINT_CLEANUP_MS);
  };
  document.body.append(frame);
}

export type RasterType = "image/png" | "image/jpeg" | "image/webp";

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("The image could not be read"));
    image.src = source;
  });
}

/** Draws an image address (an SVG or a data URL) at 2x into a bitmap file. JPG and WEBP get a white background. */
export async function rasterize(source: string, type: RasterType, scale = 2): Promise<Blob> {
  const image = await loadImage(source);
  const width = Math.min(MAX_SIDE, Math.round((image.naturalWidth || 800) * scale));
  const height = Math.min(MAX_SIDE, Math.round((image.naturalHeight || 600) * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Drawing is not available in this browser");
  }
  if (type !== "image/png") {
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
  }
  context.drawImage(image, 0, 0, width, height);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The image could not be saved"))), type, 0.92));
}

/** An SVG text as an image address. Scripts in an SVG never run when it is drawn as an image. */
export const svgDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

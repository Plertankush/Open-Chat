/** Saves text or a file to the person's device through a temporary download link. */
export function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/** Turns a title into a safe file name without an extension. */
export function toFileName(title: string): string {
  const cleaned = title.replace(/[^\p{L}\p{N}\s-]/gu, "").trim().replace(/\s+/g, "-");
  return cleaned.slice(0, 60) || "planwise";
}

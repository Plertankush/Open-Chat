const BYTES_PER_KB = 1024;
const BYTES_PER_MB = BYTES_PER_KB * BYTES_PER_KB;
const BYTES_PER_GB = BYTES_PER_KB * BYTES_PER_MB;

/** File size for lists: "0 KB", "12 KB", "1.4 MB" or "2.0 GB". */
export function formatFileSize(bytes: number): string {
  if (bytes <= 0) {
    return "0 KB";
  }
  if (bytes >= BYTES_PER_GB) {
    return `${(bytes / BYTES_PER_GB).toFixed(1)} GB`;
  }
  return bytes < BYTES_PER_MB
    ? `${Math.max(1, Math.round(bytes / BYTES_PER_KB))} KB`
    : `${(bytes / BYTES_PER_MB).toFixed(1)} MB`;
}

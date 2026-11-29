/** A TAR archive (ustar) and its gzip form, written by hand. Used for the TAR and TAR.GZ exports. */

export type TarEntry = { path: string; content: string | Uint8Array };

const BLOCK = 512;
const NAME_LIMIT = 100;
const PREFIX_LIMIT = 155;
const encoder = new TextEncoder();

function writeText(block: Uint8Array, offset: number, length: number, text: string): void {
  block.set(encoder.encode(text).slice(0, length), offset);
}

function octal(value: number, width: number): string {
  return `${value.toString(8).padStart(width - 1, "0")}\0`;
}

/** Splits a long path into the ustar `prefix` and `name` fields. Returns null when it cannot fit. */
function splitPath(path: string): { prefix: string; name: string } | null {
  if (encoder.encode(path).length <= NAME_LIMIT) {
    return { name: path, prefix: "" };
  }
  for (let slash = path.indexOf("/"); slash !== -1; slash = path.indexOf("/", slash + 1)) {
    const prefix = path.slice(0, slash);
    const name = path.slice(slash + 1);
    if (encoder.encode(prefix).length <= PREFIX_LIMIT && encoder.encode(name).length <= NAME_LIMIT) {
      return { name, prefix };
    }
  }
  return null;
}

function header(path: string, size: number, modified: number): Uint8Array {
  const parts = splitPath(path);
  if (!parts) {
    throw new Error(`The path is too long for a TAR file: ${path}`);
  }
  const block = new Uint8Array(BLOCK);
  writeText(block, 0, NAME_LIMIT, parts.name);
  writeText(block, 100, 8, octal(0o644, 8));
  writeText(block, 108, 8, octal(0, 8));
  writeText(block, 116, 8, octal(0, 8));
  writeText(block, 124, 12, octal(size, 12));
  writeText(block, 136, 12, octal(modified, 12));
  writeText(block, 148, 8, "        ");
  writeText(block, 156, 1, "0");
  writeText(block, 257, 6, "ustar\0");
  writeText(block, 263, 2, "00");
  writeText(block, 345, PREFIX_LIMIT, parts.prefix);
  const checksum = block.reduce((total, byte) => total + byte, 0);
  writeText(block, 148, 8, `${checksum.toString(8).padStart(6, "0")}\0 `);
  return block;
}

/** The entries as a TAR file. Paths use `/`, with no leading slash. */
export function createTar(entries: readonly TarEntry[], now: Date = new Date()): Blob {
  const modified = Math.floor(now.getTime() / 1000);
  const parts: BlobPart[] = [];
  for (const entry of entries) {
    const data = typeof entry.content === "string" ? encoder.encode(entry.content) : entry.content;
    parts.push(header(entry.path.replace(/^\/+/, ""), data.length, modified), data, new Uint8Array((BLOCK - (data.length % BLOCK)) % BLOCK));
  }
  parts.push(new Uint8Array(BLOCK * 2));
  return new Blob(parts, { type: "application/x-tar" });
}

/** Compresses a blob with gzip, using the browser's built-in compressor. */
export async function gzip(blob: Blob): Promise<Blob> {
  const stream = blob.stream().pipeThrough(new CompressionStream("gzip"));
  return new Response(stream).blob();
}

/** The entries as a TAR.GZ file. */
export async function createTarGz(entries: readonly TarEntry[], now?: Date): Promise<Blob> {
  return new Blob([await gzip(createTar(entries, now))], { type: "application/gzip" });
}

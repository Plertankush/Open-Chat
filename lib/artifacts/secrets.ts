/**
 * Real secrets never go into an artifact. A value that looks like a key is replaced before saving,
 * and the review pass reports any that slipped in.
 */

export const REDACTED = "<REDACTED>";

/** Shapes of well-known keys and tokens. */
const KEY_SHAPES = [
  /\bsk-[A-Za-z0-9_-]{16,}\b/,
  /\bsk_(?:live|test)_[A-Za-z0-9]{12,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bgh[pousr]_[A-Za-z0-9]{30,}\b/,
  /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/,
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
];

const SECRET_NAME = /(key|secret|token|password|passwd|credential)/i;
const PLACEHOLDER_VALUE = /^(?:<.*>|\[.*\]|\$\{.*\}|your[-_ ].*|x{3,}|\*{3,}|changeme|example.*|)$/i;

/** True when a value has the shape of a real key or token. */
export function looksLikeSecret(value: string): boolean {
  return KEY_SHAPES.some((shape) => shape.test(value));
}

/** Replaces key-shaped text with a marker. */
export function redactSecrets(text: string): string {
  return KEY_SHAPES.reduce((current, shape) => current.replace(new RegExp(shape.source, "g"), REDACTED), text);
}

/**
 * Makes an `.env.example`: every value is a placeholder. A variable whose name suggests a secret keeps only a
 * placeholder, and any value that is key-shaped is replaced whatever the name.
 */
export function sanitizeEnvTemplate(content: string): string {
  return content
    .split("\n")
    .map((line) => {
      const match = /^(\s*(?:export\s+)?)([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
      if (!match) {
        return redactSecrets(line);
      }
      const [, lead, name, value] = match;
      const bare = value.replace(/^["']|["']$/g, "");
      const needsPlaceholder = looksLikeSecret(bare) || (SECRET_NAME.test(name) && !PLACEHOLDER_VALUE.test(bare));
      return `${lead}${name}=${needsPlaceholder ? `<your-${name.toLowerCase().replace(/_/g, "-")}>` : value}`;
    })
    .join("\n");
}

import { Fragment } from "react";
import { isSafeLink } from "@/lib/chat-blocks/safe-url";

/** Bold, code, links, then italic. The order matters: `**` must be tried before `*`. */
const TOKEN = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\[[^\]\n]+\]\([^)\s]+\)|\*[^*\n]+\*|_[^_\n]+_)/;
const LINK = /^\[([^\]]+)\]\(([^)\s]+)\)$/;

/** A link that opens in a new tab, or plain text when the address is not safe. */
export function SafeLink({ href, children }: { href: string; children: React.ReactNode }) {
  if (!isSafeLink(href)) {
    return <span>{children}</span>;
  }
  return (
    <a className="underline underline-offset-2 hover:text-brand" href={href} rel="noopener noreferrer" target="_blank">
      {children}
    </a>
  );
}

function renderToken(part: string) {
  if (part.startsWith("**")) {
    return <strong className="font-semibold">{part.slice(2, -2)}</strong>;
  }
  if (part.startsWith("`")) {
    return <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.9em]">{part.slice(1, -1)}</code>;
  }
  const link = LINK.exec(part);
  if (link) {
    return <SafeLink href={link[2]}>{link[1]}</SafeLink>;
  }
  return <em>{part.slice(1, -1)}</em>;
}

/** Inline Markdown: bold, italic, `code` and links. Nothing else, and never raw HTML. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(TOKEN).map((part, index) => (
        // Parts never reorder, so the position is a stable key.
        // biome-ignore lint/suspicious/noArrayIndexKey: static split of one string
        <Fragment key={`${index}-${part.length}`}>{index % 2 === 1 ? renderToken(part) : part}</Fragment>
      ))}
    </>
  );
}

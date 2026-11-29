/** Drawn folder with two sheets peeking out, used on folder cards. Colours follow the theme tokens. */
export function FolderIllustration({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 160 110"
    >
      <path
        className="fill-secondary stroke-border"
        d="M12 22a8 8 0 0 1 8-8h38l10 10h72a8 8 0 0 1 8 8v66a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8z"
        strokeWidth="1.5"
      />
      <rect
        className="fill-foreground/80"
        height="40"
        rx="4"
        transform="rotate(-5 60 45)"
        width="52"
        x="38"
        y="26"
      />
      <rect
        className="fill-foreground"
        height="40"
        rx="4"
        transform="rotate(4 100 45)"
        width="52"
        x="76"
        y="24"
      />
      <path
        className="fill-card stroke-border"
        d="M12 46a8 8 0 0 1 8-8h120a8 8 0 0 1 8 8v50a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8z"
        strokeWidth="1.5"
      />
    </svg>
  );
}

import { Rich } from "./rich";

type LabeledListProps = {
  label: string;
  items: readonly string[];
  /** Items are inline Markdown when true, plain text otherwise. */
  rich?: boolean;
};

/** A small heading with a bullet list under it. Renders nothing when the list is empty. */
export function LabeledList({ label, items, rich }: LabeledListProps) {
  if (items.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-col gap-1">
      <h5 className="font-medium text-muted-foreground text-xs uppercase tracking-wide">{label}</h5>
      <ul className="list-disc pl-5 text-sm leading-[1.55]">
        {items.map((item) => (
          <li key={item}>{rich ? <Rich text={item} /> : item}</li>
        ))}
      </ul>
    </div>
  );
}

/** A short rounded label. */
export function Pill({ children }: { children: React.ReactNode }) {
  return <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-xs">{children}</span>;
}

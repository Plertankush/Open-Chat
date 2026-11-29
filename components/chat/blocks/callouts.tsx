import { Icon } from "@/components/icons/icon";
import type { IconName } from "@/components/icons/icon-paths";
import type { Tone } from "@/lib/chat-blocks/schemas/base";
import type { BlockOf } from "@/lib/chat-blocks/schema";
import { cn } from "@/lib/utils";
import { BlockFrame } from "./core/block-frame";
import { Rich } from "./core/rich";

const TONE_ICONS: Record<Tone, IconName> = {
  danger: "xCircle",
  info: "info",
  neutral: "info",
  success: "checkCircle",
  warning: "warning",
};

const TONE_WORDS: Record<Tone, string> = {
  danger: "Danger",
  info: "Note",
  neutral: "Note",
  success: "Done",
  warning: "Warning",
};

type ShellProps = {
  tone: Tone;
  title?: string;
  icon?: IconName;
  /** Announces the callout at once to screen readers. Only for critical warnings. */
  alert?: boolean;
  children: React.ReactNode;
};

/** The look shared by callouts: a tone-coloured bar, an icon, an optional title. */
function CalloutShell({ tone, title, icon, alert, children }: ShellProps) {
  return (
    <aside className="tone-bar tone-fill flex gap-3 rounded-r-xl p-3.5" data-tone={tone} role={alert ? "alert" : undefined}>
      <Icon className="tone-text mt-0.5 shrink-0" name={icon ?? TONE_ICONS[tone]} size={18} />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="font-semibold">
          <span className="sr-only">{TONE_WORDS[tone]}: </span>
          {title}
        </p>
        <div className="text-sm leading-[1.6]">{children}</div>
      </div>
    </aside>
  );
}

const CALLOUT_ICONS: Record<NonNullable<BlockOf<"callout">["icon"]>, IconName> = {
  check: "checkCircle",
  idea: "idea",
  info: "info",
  lock: "lock",
  warning: "warning",
};

export function CalloutBlock({ block }: { block: BlockOf<"callout"> }) {
  return (
    <CalloutShell icon={block.icon ? CALLOUT_ICONS[block.icon] : undefined} title={block.title} tone={block.tone ?? "info"}>
      <Rich text={block.body} />
    </CalloutShell>
  );
}

export function InfoBlock({ block }: { block: BlockOf<"info-block"> }) {
  return (
    <CalloutShell title={block.title} tone="info">
      <Rich text={block.body} />
    </CalloutShell>
  );
}

export function WarningBlock({ block }: { block: BlockOf<"warning-block"> }) {
  const critical = block.severity === "critical";
  return (
    <CalloutShell alert={critical} title={block.title} tone={critical ? "danger" : "warning"}>
      <Rich text={block.body} />
    </CalloutShell>
  );
}

function ReasonList({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex list-disc flex-col gap-1 pl-5">
      {items.map((item) => (
        <li key={item}>
          <Rich text={item} />
        </li>
      ))}
    </ul>
  );
}

export function DecisionBlock({ block }: { block: BlockOf<"decision"> }) {
  const decided = block.status === "decided";
  return (
    <BlockFrame caption={block.caption} card>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="tone-fill tone-text rounded-full px-2.5 py-0.5 font-semibold" data-tone={decided ? "success" : "warning"}>
          {decided ? "Decided" : "Needs a decision"}
        </span>
        {block.owner ? <span className="text-muted-foreground">Owner: {block.owner}</span> : null}
        {block.date ? <span className="text-muted-foreground">{block.date}</span> : null}
      </div>
      <p className="font-semibold">{block.question}</p>
      {decided && block.answer ? (
        <p className="rounded-lg bg-muted px-3 py-2">
          <Rich text={block.answer} />
        </p>
      ) : null}
      {block.reasons?.length ? <ReasonList items={block.reasons} /> : null}
    </BlockFrame>
  );
}

export function RecommendationBlock({ block }: { block: BlockOf<"recommendation"> }) {
  return (
    <BlockFrame caption={block.caption} card>
      <div className="flex items-center gap-2">
        <Icon className="text-brand" name="spark" size={18} />
        <h4 className="font-semibold">{block.title ?? "Recommendation"}</h4>
        {block.confidence ? <span className="ml-auto text-muted-foreground text-xs">Confidence: {block.confidence}</span> : null}
      </div>
      <p className="leading-[1.6]">
        <Rich text={block.summary} />
      </p>
      <div className={cn("grid gap-3", block.tradeoffs?.length && "sm:grid-cols-2")}>
        <div>
          <p className="mb-1 font-medium text-muted-foreground text-xs uppercase tracking-wide">Because</p>
          <ReasonList items={block.because} />
        </div>
        {block.tradeoffs?.length ? (
          <div>
            <p className="mb-1 font-medium text-muted-foreground text-xs uppercase tracking-wide">It costs</p>
            <ReasonList items={block.tradeoffs} />
          </div>
        ) : null}
      </div>
      {block.next ? (
        <p className="text-sm">
          <span className="font-semibold">Next: </span>
          <Rich text={block.next} />
        </p>
      ) : null}
    </BlockFrame>
  );
}

export function ProsConsBlock({ block }: { block: BlockOf<"pros-cons"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.subject}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="tone-fill rounded-xl p-3" data-tone="success">
          <p className="tone-text mb-1.5 flex items-center gap-1.5 font-semibold text-sm">
            <Icon name="check" size={16} /> Pros
          </p>
          <ReasonList items={block.pros} />
        </div>
        <div className="tone-fill rounded-xl p-3" data-tone="danger">
          <p className="tone-text mb-1.5 flex items-center gap-1.5 font-semibold text-sm">
            <Icon name="close" size={16} /> Cons
          </p>
          <ReasonList items={block.cons} />
        </div>
      </div>
    </BlockFrame>
  );
}

const RISK_ORDER = { high: 0, low: 2, medium: 1 } as const;

export function AssumptionsBlock({ block }: { block: BlockOf<"assumptions"> }) {
  const items = [...block.items].sort((a, b) => RISK_ORDER[a.risk ?? "low"] - RISK_ORDER[b.risk ?? "low"]);
  return (
    <BlockFrame caption={block.caption} title={block.title ?? "Assumptions"}>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li className="flex items-start gap-2.5 text-sm" key={item.text}>
            <Icon className="mt-0.5 shrink-0" name={item.validated ? "checkCircle" : "circle"} size={18} />
            <span className="flex-1">
              <Rich text={item.text} />
              <span className="ml-2 text-muted-foreground text-xs">
                {item.validated ? "Validated" : "Not validated"}
                {item.risk ? ` · ${item.risk} risk` : ""}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </BlockFrame>
  );
}

export function OpenQuestionsBlock({ block }: { block: BlockOf<"open-questions"> }) {
  const items = [...block.items].sort((a, b) => Number(b.blocking ?? false) - Number(a.blocking ?? false));
  return (
    <BlockFrame caption={block.caption} title={block.title ?? "Open questions"}>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li className="flex items-start gap-2.5 text-sm" key={item.question}>
            <Icon className="mt-0.5 shrink-0" name={item.blocking ? "warning" : "info"} size={18} />
            <span className="flex-1">
              <Rich text={item.question} />
              {item.blocking ? <span className="tone-text ml-2 font-semibold text-xs" data-tone="warning">Blocking</span> : null}
              {item.owner ? <span className="ml-2 text-muted-foreground text-xs">Owner: {item.owner}</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </BlockFrame>
  );
}

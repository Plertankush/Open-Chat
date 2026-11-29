import { Icon } from "@/components/icons/icon";
import { contrastRatio, isSecretName, readableOn, safeFontFamily, toCreateTable, wcagLevel } from "@/lib/chat-blocks/tech";
import type { BlockOf } from "@/lib/chat-blocks/schema";
import { cn } from "@/lib/utils";
import { BlockFrame } from "./core/block-frame";
import { CopyButton } from "./core/copy-button";
import { LabeledList, Pill } from "./core/labeled-list";
import { Rich, SafeLink } from "./core/rich";

function Snippet({ text }: { text: string }) {
  return <pre className="overflow-x-auto rounded-xl bg-muted p-3 font-mono text-xs leading-[1.6]">{text}</pre>;
}

const ADR_STATUS = { accepted: "Accepted", proposed: "Proposed", superseded: "Superseded" } as const;

export function AdrBlock({ block }: { block: BlockOf<"adr"> }) {
  const sections = [
    ["Context", block.context],
    ["Decision", block.decision],
    ["Alternatives considered", block.alternatives],
    ["Consequences", block.consequences],
  ].filter((section): section is [string, string] => Boolean(section[1]));

  return (
    <BlockFrame caption={block.caption} card>
      <div className="flex items-start justify-between gap-3">
        <h4 className="font-semibold text-base">{block.title}</h4>
        <Pill>{ADR_STATUS[block.status]}</Pill>
      </div>
      {sections.map(([label, text]) => (
        <div key={label}>
          <h5 className="font-medium text-muted-foreground text-xs uppercase tracking-wide">{label}</h5>
          <p className="text-sm leading-[1.6]">
            <Rich text={text} />
          </p>
        </div>
      ))}
    </BlockFrame>
  );
}

export function TechStackBlock({ block }: { block: BlockOf<"tech-stack"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <ul className="flex flex-col divide-y divide-border rounded-xl border border-border">
        {block.layers.map((layer) => (
          <li className="flex flex-col gap-0.5 px-3 py-2.5 text-sm" key={layer.name}>
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-medium text-muted-foreground text-xs uppercase tracking-wide">{layer.name}</span>
              <span className="font-semibold">{layer.choice}</span>
            </div>
            <p className="leading-[1.55]">
              <Rich text={layer.why} />
            </p>
            {layer.alternatives?.length ? <p className="text-muted-foreground text-xs">Also considered: {layer.alternatives.join(", ")}</p> : null}
          </li>
        ))}
      </ul>
    </BlockFrame>
  );
}

export function ApiEndpointBlock({ block }: { block: BlockOf<"api-endpoint"> }) {
  return (
    <BlockFrame caption={block.caption} card title={block.title}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-md bg-foreground px-2 py-0.5 font-bold font-mono text-background text-xs">{block.method}</span>
        <code className="font-mono text-sm">{block.path}</code>
        {block.auth ? <Pill>{block.auth}</Pill> : null}
      </div>
      <p className="text-sm leading-[1.55]">
        <Rich text={block.summary} />
      </p>
      {block.params?.length ? (
        <ul className="flex flex-col gap-1 text-sm">
          {block.params.map((param) => (
            <li key={param.name}>
              <code className="font-mono">{param.name}</code> <span className="text-muted-foreground">{param.type}{param.required ? ", required" : ""}</span>
              {param.description ? <span> – {param.description}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
      {block.request ? (
        <div className="flex flex-col gap-1">
          <h5 className="font-medium text-muted-foreground text-xs uppercase tracking-wide">Request body</h5>
          <Snippet text={block.request} />
        </div>
      ) : null}
      {block.responses.map((response) => (
        <div className="flex flex-col gap-1" key={response.status}>
          <h5 className="font-medium text-muted-foreground text-xs uppercase tracking-wide">Response {response.status}</h5>
          {response.example ? <Snippet text={response.example} /> : null}
        </div>
      ))}
    </BlockFrame>
  );
}

const KEY_MARK = { fk: "FK", pk: "PK", unique: "UQ" } as const;

export function SchemaTableBlock({ block }: { block: BlockOf<"schema-table"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="overflow-hidden rounded-xl border border-border">
        <div className="flex items-center justify-between bg-muted px-3 py-2">
          <code className="font-mono font-semibold text-sm">{block.name}</code>
          <CopyButton label="Copy as SQL" text={toCreateTable(block.name, block.columns)} />
        </div>
        <ul className="divide-y divide-border text-sm">
          {block.columns.map((column) => (
            <li className="flex flex-wrap items-baseline gap-x-3 px-3 py-1.5" key={column.name}>
              <span className="w-8 font-mono text-muted-foreground text-xs">{column.key ? KEY_MARK[column.key] : ""}</span>
              <code className="font-mono">{column.name}</code>
              <span className="text-muted-foreground">
                {column.type}
                {column.nullable ? ", nullable" : ""}
              </span>
              {column.note ? <span className="text-xs">{column.note}</span> : null}
            </li>
          ))}
        </ul>
        {block.indexes?.length ? <p className="border-border border-t px-3 py-2 text-muted-foreground text-xs">Indexes: {block.indexes.join("; ")}</p> : null}
      </div>
    </BlockFrame>
  );
}

export function EnvVarsBlock({ block }: { block: BlockOf<"env-vars"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <ul className="divide-y divide-border rounded-xl border border-border">
        {block.vars.map((variable) => (
          <li className="flex flex-col gap-0.5 px-3 py-2 text-sm" key={variable.name}>
            <div className="flex flex-wrap items-center gap-2">
              <code className="font-mono font-semibold">{variable.name}</code>
              <Pill>{variable.required ? "Required" : "Optional"}</Pill>
              {isSecretName(variable.name) ? (
                <span className="inline-flex items-center gap-1 text-muted-foreground text-xs">
                  <Icon name="lock" size={12} /> Secret, keep out of the browser
                </span>
              ) : null}
            </div>
            <span className="text-muted-foreground">{variable.purpose}</span>
            {variable.example ? <code className="font-mono text-xs">{isSecretName(variable.name) ? "••••••••" : variable.example}</code> : null}
          </li>
        ))}
      </ul>
    </BlockFrame>
  );
}

const EMOTION_WORD = { "-2": "Very negative", "-1": "Negative", "0": "Neutral", "1": "Positive", "2": "Very positive" } as const;
const CHART_HEIGHT = 40;

function EmotionLine({ values }: { values: readonly number[] }) {
  const step = values.length > 1 ? 100 / (values.length - 1) : 0;
  const y = (value: number) => ((2 - value) / 4) * CHART_HEIGHT;
  const points = values.map((value, index) => `${index * step},${y(value)}`).join(" ");
  return (
    <svg aria-hidden="true" className="h-10 w-full overflow-visible text-brand" preserveAspectRatio="none" viewBox={`0 0 100 ${CHART_HEIGHT}`}>
      <line stroke="currentColor" strokeDasharray="2 2" strokeOpacity="0.3" vectorEffect="non-scaling-stroke" x1="0" x2="100" y1={y(0)} y2={y(0)} />
      <polyline fill="none" points={points} stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function UserJourneyMapBlock({ block }: { block: BlockOf<"user-journey-map"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <p className="text-sm">
        Journey of <strong className="font-semibold">{block.persona}</strong>
      </p>
      <EmotionLine values={block.stages.map((stage) => stage.emotion)} />
      <div className="flex gap-2 overflow-x-auto pb-1">
        {block.stages.map((stage) => (
          <section className="flex w-56 shrink-0 flex-col gap-2 rounded-xl border border-border p-3" key={stage.name}>
            <h5 className="font-semibold text-sm">{stage.name}</h5>
            <p className="text-muted-foreground text-xs">Feeling: {EMOTION_WORD[String(stage.emotion) as keyof typeof EMOTION_WORD]}</p>
            <LabeledList items={stage.actions} label="Does" />
            <LabeledList items={stage.thoughts} label="Thinks" />
            <LabeledList items={stage.painPoints} label="Pain points" />
            <LabeledList items={stage.opportunities} label="Opportunities" />
          </section>
        ))}
      </div>
    </BlockFrame>
  );
}

const DEVICE_HEIGHT = { desktop: 62.5, phone: 180, tablet: 133 } as const;
const DEVICE_WIDTH = { desktop: "max-w-xl", phone: "max-w-[14rem]", tablet: "max-w-sm" } as const;

export function WireframeBlock({ block }: { block: BlockOf<"wireframe"> }) {
  const height = DEVICE_HEIGHT[block.device];
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <svg aria-label={`${block.device} wireframe`} className={cn("w-full text-foreground", DEVICE_WIDTH[block.device])} role="img" viewBox={`0 0 100 ${height}`}>
        <rect fill="none" height={height} stroke="currentColor" strokeOpacity="0.4" width="100" />
        {block.regions.map((region) => {
          const x = region.x;
          const y = (region.y / 100) * height;
          const h = (region.h / 100) * height;
          return (
            <g key={`${region.kind}-${region.label}-${region.x}-${region.y}`}>
              <rect fill="currentColor" fillOpacity={region.kind === "button" ? 0.15 : 0.04} height={h} rx={region.kind === "button" ? 2 : 0.8} stroke="currentColor" strokeOpacity="0.6" strokeWidth="0.4" width={region.w} x={x} y={y} />
              {region.kind === "image" ? <path d={`M${x} ${y}L${x + region.w} ${y + h}M${x + region.w} ${y}L${x} ${y + h}`} stroke="currentColor" strokeOpacity="0.3" strokeWidth="0.3" /> : null}
              <text fill="currentColor" fontSize="3" x={x + 1.5} y={y + Math.min(h / 2 + 1, 5)}>
                {region.label}
              </text>
            </g>
          );
        })}
      </svg>
    </BlockFrame>
  );
}

export function ColorPaletteBlock({ block }: { block: BlockOf<"color-palette"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {block.colors.map((color) => {
          const text = readableOn(color.hex);
          const ratio = contrastRatio(color.hex, text);
          return (
            <li className="overflow-hidden rounded-xl border border-border" key={`${color.name}-${color.hex}`}>
              <div className="px-3 py-4 font-semibold text-sm" style={{ backgroundColor: color.hex, color: text }}>
                {color.name}
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                <span>
                  <code className="font-mono">{color.hex.toUpperCase()}</code>
                  {color.role ? <span className="text-muted-foreground"> · {color.role}</span> : null}
                </span>
                <span className="text-muted-foreground">
                  {ratio.toFixed(1)}:1 {wcagLevel(ratio)}
                </span>
                <CopyButton label={`Copy ${color.hex}`} text={color.hex} />
              </div>
            </li>
          );
        })}
      </ul>
    </BlockFrame>
  );
}

export function TypeSpecimenBlock({ block }: { block: BlockOf<"type-specimen"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="flex flex-col gap-3">
        {block.fonts.map((font) => (
          <section className="rounded-xl border border-border p-3" key={`${font.role}-${font.family}`} style={{ fontFamily: safeFontFamily(font.family), fontWeight: font.weight }}>
            <p className="text-muted-foreground text-xs" style={{ fontFamily: "inherit", fontWeight: "normal" }}>
              {font.role} · {font.family}
              {font.weight ? ` · ${font.weight}` : ""}
            </p>
            {font.sizes.map((size) => (
              <p className="leading-tight" key={size} style={{ fontSize: size }}>
                The quick brown fox jumps over the lazy dog <span className="text-muted-foreground text-xs">{size}px</span>
              </p>
            ))}
          </section>
        ))}
      </div>
    </BlockFrame>
  );
}

export function BeforeAfterBlock({ block }: { block: BlockOf<"before-after"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title ?? block.label}>
      <div className="grid gap-2 sm:grid-cols-2">
        {(
          [
            ["Before", block.before],
            ["After", block.after],
          ] as const
        ).map(([label, text]) => (
          <section className="rounded-xl border border-border p-3" key={label}>
            <h5 className="mb-1 font-medium text-muted-foreground text-xs uppercase tracking-wide">{label}</h5>
            <p className="text-sm leading-[1.6]">
              <Rich text={text} />
            </p>
          </section>
        ))}
      </div>
    </BlockFrame>
  );
}

export function LinkCardBlock({ block }: { block: BlockOf<"link-card"> }) {
  return (
    <BlockFrame caption={block.caption}>
      <div className="raised-card flex items-start gap-3 rounded-xl p-3">
        <Icon name="link" size={18} />
        <div className="min-w-0">
          <p className="font-semibold text-sm">
            <SafeLink href={block.url}>{block.title}</SafeLink>
          </p>
          <p className="text-muted-foreground text-xs">{block.site}</p>
          {block.description ? (
            <p className="mt-1 text-sm leading-[1.5]">
              <Rich text={block.description} />
            </p>
          ) : null}
        </div>
      </div>
    </BlockFrame>
  );
}

import { Icon } from "@/components/icons/icon";
import { costTotals, unitEconomics } from "@/lib/chat-blocks/calc";
import { formatMoney, formatNumber } from "@/lib/chat-blocks/format";
import type { BlockOf } from "@/lib/chat-blocks/schema";
import { cn } from "@/lib/utils";
import { BlockFrame } from "./core/block-frame";
import { Rich } from "./core/rich";

export function CostEstimateBlock({ block }: { block: BlockOf<"cost-estimate"> }) {
  const totals = costTotals(block.items);
  const money = (amount: number) => formatMoney(amount, block.currency);

  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="px-3 py-2 text-left font-semibold" scope="col">
                Item
              </th>
              <th className="px-3 py-2 text-right font-semibold" scope="col">
                Low
              </th>
              <th className="px-3 py-2 text-right font-semibold" scope="col">
                High
              </th>
            </tr>
          </thead>
          <tbody>
            {block.items.map((item) => (
              <tr className="border-border border-t" key={item.name}>
                <th className="px-3 py-2 text-left font-medium" scope="row">
                  {item.name}
                  {item.unit ? <span className="font-normal text-muted-foreground text-xs"> {item.unit}</span> : null}
                  {item.note ? <span className="block font-normal text-muted-foreground text-xs">{item.note}</span> : null}
                </th>
                <td className="px-3 py-2 text-right tabular-nums">{money(item.low)}</td>
                <td className="px-3 py-2 text-right tabular-nums">{money(item.high)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-border border-t bg-muted/50 font-semibold">
              <th className="px-3 py-2 text-left" scope="row">
                Total{block.period ? ` per ${block.period}` : ""}
              </th>
              <td className="px-3 py-2 text-right tabular-nums">{money(totals.low)}</td>
              <td className="px-3 py-2 text-right tabular-nums">{money(totals.high)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="text-muted-foreground text-xs">Estimates, not quotes. Totals are added up here from the items.</p>
    </BlockFrame>
  );
}

export function PricingTiersBlock({ block }: { block: BlockOf<"pricing-tiers"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {block.tiers.map((tier) => (
          <section className={cn("flex flex-col gap-2 rounded-xl border p-4", tier.highlight ? "border-brand" : "border-border")} key={tier.name}>
            <h5 className="font-semibold text-sm">
              {tier.name}
              {tier.highlight ? <span className="ml-2 font-normal text-brand text-xs">Recommended</span> : null}
            </h5>
            <p>
              <span className="font-semibold text-2xl">{tier.price}</span> <span className="text-muted-foreground text-sm">{tier.period}</span>
            </p>
            <ul className="flex flex-col gap-1 text-sm">
              {tier.features.map((feature) => (
                <li className="flex items-start gap-1.5" key={feature}>
                  <Icon name="check" size={14} />
                  {feature}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </BlockFrame>
  );
}

function MatrixCell({ value }: { value: boolean | string | undefined }) {
  if (typeof value === "boolean") {
    return (
      <>
        <Icon name={value ? "check" : "close"} size={14} />
        <span className="sr-only">{value ? "Yes" : "No"}</span>
      </>
    );
  }
  return <Rich text={value ?? ""} />;
}

export function FeatureMatrixBlock({ block }: { block: BlockOf<"feature-matrix"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="sticky left-0 bg-muted px-3 py-2 text-left font-semibold" scope="col">
                Feature
              </th>
              {block.columns.map((column) => (
                <th className="px-3 py-2 text-center font-semibold" key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row) => (
              <tr className="border-border border-t" key={row.feature}>
                <th className="sticky left-0 bg-background px-3 py-2 text-left font-medium" scope="row">
                  {row.feature}
                </th>
                {block.columns.map((column, index) => (
                  <td className="px-3 py-2 text-center" key={column}>
                    <MatrixCell value={row.values[index]} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </BlockFrame>
  );
}

const CANVAS_COLUMNS = { bmc: "lg:grid-cols-3", custom: "sm:grid-cols-2 lg:grid-cols-3", lean: "lg:grid-cols-3", vpc: "sm:grid-cols-2" } as const;

export function CanvasBoardBlock({ block }: { block: BlockOf<"canvas-board"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className={cn("grid gap-2", CANVAS_COLUMNS[block.layout])}>
        {block.cells.map((cell) => (
          <section className="flex flex-col gap-1.5 rounded-xl border border-border p-3" key={cell.id}>
            <h5 className="font-semibold text-sm">{cell.title}</h5>
            {cell.items.length === 0 ? <p className="text-muted-foreground text-xs">Empty</p> : null}
            <ul className="list-disc pl-5 text-sm leading-[1.5]">
              {cell.items.map((item) => (
                <li key={item}>
                  <Rich text={item} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </BlockFrame>
  );
}

function Figure({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-xl border border-border p-3">
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="font-semibold text-xl tabular-nums">{value}</dd>
      {note ? <dd className="text-muted-foreground text-xs">{note}</dd> : null}
    </div>
  );
}

const MISSING = "n/a";

function ratioToneOf(ratio: number | null): "neutral" | "success" | "warning" {
  if (ratio === null) {
    return "neutral";
  }
  return ratio >= 3 ? "success" : "warning";
}

export function UnitEconomicsBlock({ block }: { block: BlockOf<"unit-economics"> }) {
  const result = unitEconomics(block);
  const money = (amount: number) => formatMoney(amount, block.currency);
  const ratioTone = ratioToneOf(result.ltvToCac);

  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <dl className="grid gap-2 sm:grid-cols-3">
        <Figure label="Margin per customer per month" note={result.marginPercent === null ? undefined : `${formatNumber(result.marginPercent, 1)}% of price`} value={money(result.margin)} />
        <Figure label="Customer lifetime" note={`Churn ${formatNumber(block.churn)}% per month`} value={result.lifetimeMonths === null ? MISSING : `${formatNumber(result.lifetimeMonths, 1)} months`} />
        <Figure label="Lifetime value (LTV)" value={result.lifetimeValue === null ? MISSING : money(result.lifetimeValue)} />
        <Figure label="Cost to win a customer (CAC)" value={money(block.cac)} />
        <Figure label="Payback" value={result.paybackMonths === null ? MISSING : `${formatNumber(result.paybackMonths, 1)} months`} />
        <div className="tone-fill rounded-xl border border-border p-3" data-tone={ratioTone}>
          <dt className="text-muted-foreground text-xs">LTV to CAC</dt>
          <dd className="tone-text font-semibold text-xl tabular-nums">{result.ltvToCac === null ? MISSING : `${formatNumber(result.ltvToCac, 1)} : 1`}</dd>
          <dd className="text-muted-foreground text-xs">3 : 1 or more is a common target</dd>
        </div>
      </dl>
    </BlockFrame>
  );
}

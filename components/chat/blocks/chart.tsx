"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { niceMax, shortNumber, slicePath, ticks } from "@/lib/chat-blocks/chart-math";
import type { BlockOf } from "@/lib/chat-blocks/schema";
import { BlockFrame } from "./core/block-frame";

type ChartBlock = BlockOf<"chart">;
type Series = ChartBlock["series"][number];

const WIDTH = 600;
const HEIGHT = 300;
const PAD = { bottom: 36, left: 52, right: 12, top: 12 };
const PLOT_W = WIDTH - PAD.left - PAD.right;
const PLOT_H = HEIGHT - PAD.top - PAD.bottom;

/** Series colours. Orange first, then foreground, then tints of both, so any theme stays readable. */
const SERIES_COLORS = [
  "var(--brand)",
  "var(--foreground)",
  "color-mix(in srgb, var(--brand) 50%, var(--background))",
  "color-mix(in srgb, var(--foreground) 50%, var(--background))",
  "color-mix(in srgb, var(--brand) 75%, var(--foreground))",
  "color-mix(in srgb, var(--foreground) 25%, var(--background))",
  "color-mix(in srgb, var(--brand) 25%, var(--foreground))",
  "color-mix(in srgb, var(--brand) 30%, var(--background))",
];

const colorOf = (index: number) => SERIES_COLORS[index % SERIES_COLORS.length];
const toNumber = (value: string | number, fallback: number) => (typeof value === "number" ? value : Number.parseFloat(value) || fallback);

function Axes({ max, min, labels, yLabel }: { max: number; min: number; labels: string[]; yLabel?: string }) {
  const scale = (value: number) => PAD.top + PLOT_H - ((value - min) / (max - min || 1)) * PLOT_H;
  const step = PLOT_W / Math.max(labels.length, 1);
  const every = Math.ceil(labels.length / 10);

  return (
    <g className="text-muted-foreground" fontSize="11">
      {ticks(min, max, 4).map((tick) => (
        <g key={tick}>
          <line stroke="currentColor" strokeOpacity="0.2" x1={PAD.left} x2={WIDTH - PAD.right} y1={scale(tick)} y2={scale(tick)} />
          <text fill="currentColor" textAnchor="end" x={PAD.left - 6} y={scale(tick) + 4}>
            {shortNumber(tick)}
          </text>
        </g>
      ))}
      {labels.map((label, index) =>
        index % every === 0 ? (
          <text fill="currentColor" key={`${label}-${index}`} textAnchor="middle" x={PAD.left + step * (index + 0.5)} y={HEIGHT - PAD.bottom + 16}>
            {label.length > 10 ? `${label.slice(0, 9)}…` : label}
          </text>
        ) : null
      )}
      {yLabel ? (
        <text fill="currentColor" textAnchor="middle" transform={`rotate(-90 12 ${HEIGHT / 2})`} x={12} y={HEIGHT / 2}>
          {yLabel}
        </text>
      ) : null}
    </g>
  );
}

function valuesOf(series: readonly Series[]) {
  return series.flatMap((item) => item.points.map((point) => point.y));
}

function CategoryChart({ block }: { block: ChartBlock }) {
  const labels = block.series[0]?.points.map((point) => String(point.x)) ?? [];
  const values = valuesOf(block.series);
  const min = Math.min(0, ...values);
  const max = niceMax(Math.max(0, ...values));
  const y = (value: number) => PAD.top + PLOT_H - ((value - min) / (max - min || 1)) * PLOT_H;
  const step = PLOT_W / Math.max(labels.length, 1);
  const barWidth = (step * 0.7) / block.series.length;
  const unit = block.unit ?? "";

  return (
    <>
      <Axes labels={labels} max={max} min={min} yLabel={block.yLabel} />
      {block.series.map((series, seriesIndex) => {
        const color = colorOf(seriesIndex);
        const xAt = (index: number) => PAD.left + step * (index + 0.5);

        if (block.kind === "bar") {
          return (
            <g fill={color} key={series.name}>
              {series.points.map((point, index) => (
                <rect height={Math.abs(y(point.y) - y(0))} key={`${point.x}-${index}`} rx="3" width={barWidth} x={PAD.left + step * index + step * 0.15 + barWidth * seriesIndex} y={Math.min(y(point.y), y(0))}>
                  <title>{`${series.name}, ${point.x}: ${point.y}${unit}`}</title>
                </rect>
              ))}
            </g>
          );
        }

        const line = series.points.map((point, index) => `${index === 0 ? "M" : "L"} ${xAt(index)} ${y(point.y)}`).join(" ");
        return (
          <g key={series.name}>
            {block.kind === "area" ? <path d={`${line} L ${xAt(series.points.length - 1)} ${y(0)} L ${xAt(0)} ${y(0)} Z`} fill={color} fillOpacity="0.15" /> : null}
            <path d={line} fill="none" stroke={color} strokeLinejoin="round" strokeWidth="2.5" />
            {series.points.map((point, index) => (
              <circle cx={xAt(index)} cy={y(point.y)} fill={color} key={`${point.x}-${index}`} r="3.5">
                <title>{`${series.name}, ${point.x}: ${point.y}${unit}`}</title>
              </circle>
            ))}
          </g>
        );
      })}
    </>
  );
}

function ScatterChart({ block }: { block: ChartBlock }) {
  const all = block.series.flatMap((series) => series.points.map((point, index) => ({ x: toNumber(point.x, index), y: point.y })));
  const xMin = Math.min(0, ...all.map((point) => point.x));
  const xMax = niceMax(Math.max(1, ...all.map((point) => point.x)));
  const yMin = Math.min(0, ...all.map((point) => point.y));
  const yMax = niceMax(Math.max(0, ...all.map((point) => point.y)));
  const xAt = (value: number) => PAD.left + ((value - xMin) / (xMax - xMin || 1)) * PLOT_W;
  const yAt = (value: number) => PAD.top + PLOT_H - ((value - yMin) / (yMax - yMin || 1)) * PLOT_H;

  return (
    <>
      <Axes labels={ticks(xMin, xMax, 4).map(shortNumber)} max={yMax} min={yMin} yLabel={block.yLabel} />
      {block.series.map((series, seriesIndex) =>
        series.points.map((point, index) => (
          <circle cx={xAt(toNumber(point.x, index))} cy={yAt(point.y)} fill={colorOf(seriesIndex)} fillOpacity="0.8" key={`${series.name}-${index}`} r="5">
            <title>{`${series.name}: ${point.x}, ${point.y}`}</title>
          </circle>
        ))
      )}
    </>
  );
}

function PieChart({ block }: { block: ChartBlock }) {
  const points = block.series[0]?.points ?? [];
  const total = points.reduce((sum, point) => sum + Math.max(point.y, 0), 0) || 1;
  let angle = 0;

  return (
    <g>
      {points.map((point, index) => {
        const from = angle;
        angle += (Math.max(point.y, 0) / total) * Math.PI * 2;
        return (
          <path d={slicePath(WIDTH / 2, HEIGHT / 2, HEIGHT / 2 - 16, from, angle)} fill={colorOf(index)} key={`${point.x}-${index}`} stroke="var(--background)" strokeWidth="2">
            <title>{`${point.x}: ${point.y}${block.unit ?? ""} (${Math.round((Math.max(point.y, 0) / total) * 100)}%)`}</title>
          </path>
        );
      })}
    </g>
  );
}

function ChartTable({ block }: { block: ChartBlock }) {
  const rows = block.series[0]?.points.map((point) => String(point.x)) ?? [];
  return (
    <div className="max-h-72 overflow-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-sm">
        <thead className="bg-muted">
          <tr>
            <th className="px-3 py-2 text-left font-semibold" scope="col">
              {block.xLabel ?? ""}
            </th>
            {block.series.map((series) => (
              <th className="px-3 py-2 text-right font-semibold" key={series.name} scope="col">
                {series.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((label, index) => (
            <tr className="border-border border-t" key={`${label}-${index}`}>
              <th className="px-3 py-2 text-left font-medium" scope="row">
                {label}
              </th>
              {block.series.map((series) => (
                <td className="px-3 py-2 text-right" key={series.name}>
                  {series.points[index]?.y ?? ""}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ChartBlockView({ block }: { block: ChartBlock }) {
  const [asTable, setAsTable] = useState(false);
  const legend = block.kind === "pie" ? (block.series[0]?.points.map((point) => String(point.x)) ?? []) : block.series.map((series) => series.name);

  return (
    <BlockFrame caption={block.caption} card title={block.title}>
      {asTable ? (
        <ChartTable block={block} />
      ) : (
        <svg aria-label={block.title ?? `${block.kind} chart`} className="h-auto w-full" role="img" viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
          {block.kind === "pie" ? <PieChart block={block} /> : null}
          {block.kind === "scatter" ? <ScatterChart block={block} /> : null}
          {block.kind !== "pie" && block.kind !== "scatter" ? <CategoryChart block={block} /> : null}
        </svg>
      )}
      <div className="flex items-start justify-between gap-2">
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {legend.map((name, index) => (
            <li className="flex items-center gap-1.5" key={`${name}-${index}`}>
              <span aria-hidden="true" className="size-2.5 rounded-sm" style={{ background: colorOf(index) }} />
              {name}
            </li>
          ))}
        </ul>
        <Button onClick={() => setAsTable(!asTable)} size="xs" variant="ghost">
          {asTable ? "Show chart" : "Show table"}
        </Button>
      </div>
      {block.xLabel && !asTable ? <p className="text-center text-muted-foreground text-xs">{block.xLabel}</p> : null}
    </BlockFrame>
  );
}

"use client";

import { Bar, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { money, nf } from "../lib/format";
import type { SeriesPoint } from "../lib/stats";

type Row = SeriesPoint & { spentNeg: number };

type TipProps = {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: Row }>;
};

function ChartTooltip({ active, payload }: TipProps) {
  const d = payload?.[0]?.payload;
  if (!active || !d) return null;
  return (
    <div
      style={{
        background: "var(--card)",
        border: "1px solid var(--line)",
        borderRadius: 8,
        padding: "8px 10px",
        fontSize: "0.85rem",
        color: "var(--ink)",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: 4 }}>{d.title}</div>
      <div>Gross: {money(d.gross)}</div>
      <div>Expenses: {money(d.spent)}</div>
      <div style={{ fontWeight: 700 }}>Net: {money(d.net)}</div>
    </div>
  );
}

const Swatch = ({ color, round, opacity = 1 }: { color: string; round?: boolean; opacity?: number }) => (
  <span
    aria-hidden="true"
    style={{
      display: "inline-block",
      width: 10,
      height: 10,
      borderRadius: round ? "50%" : 2,
      background: color,
      opacity,
      marginRight: 6,
    }}
  />
);

export default function ProfitChart({ data }: { data: SeriesPoint[] }) {
  if (!data.length || data.every((d) => d.gross === 0 && d.spent === 0)) {
    return <div className="empty">No data in this period yet. Add a shift or an expense.</div>;
  }

  const rows: Row[] = data.map((d) => ({ ...d, spentNeg: -d.spent }));
  const n = rows.length;
  const interval = n <= 12 ? 0 : n <= 31 ? 4 : Math.ceil(n / 8) - 1;

  return (
    <>
      <ResponsiveContainer width="100%" height={200}>
        <ComposedChart data={rows} stackOffset="sign" margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
          <XAxis
            dataKey="label"
            interval={interval}
            tick={{ fontSize: 11, fill: "var(--mut)" }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            width={40}
            tick={{ fontSize: 11, fill: "var(--mut)" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) => nf(v, 0)}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--line)", opacity: 0.4 }} />
          <ReferenceLine y={0} stroke="var(--line)" />
          <Bar dataKey="gross" stackId="day" fill="var(--bar)" radius={[3, 3, 0, 0]} />
          <Bar dataKey="spentNeg" stackId="day" fill="var(--neg)" fillOpacity={0.6} radius={[0, 0, 3, 3]} />
          <Line
            dataKey="net"
            stroke="none"
            dot={{ r: 3, fill: "var(--ink)", stroke: "var(--card)", strokeWidth: 1 }}
            activeDot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
      <div className="msg" style={{ display: "flex", flexWrap: "wrap", gap: "4px 14px", marginTop: 6 }}>
        <span>
          <Swatch color="var(--bar)" />
          Gross
        </span>
        <span>
          <Swatch color="var(--neg)" opacity={0.6} />
          Expenses
        </span>
        <span>
          <Swatch color="var(--ink)" round />
          Net
        </span>
      </div>
    </>
  );
}

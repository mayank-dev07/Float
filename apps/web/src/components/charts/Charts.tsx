'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const GOLD = 'var(--accent)';
const PAPER55 = 'rgba(var(--paper-rgb),.55)';
const GRID = 'rgba(var(--paper-rgb),.08)';
const tooltipStyle = {
  contentStyle: { background: 'var(--ink)', border: `1px solid ${GOLD}`, borderRadius: 16, fontSize: 12 },
  labelStyle: { color: GOLD },
  itemStyle: { color: 'var(--paper)' },
};
const axis = { stroke: PAPER55, fontSize: 11, tickLine: false, axisLine: false } as const;

export function TrendChart({ data, aKey, bKey, aLabel, bLabel }: { data: object[]; aKey: string; bKey: string; aLabel: string; bLabel: string }) {
  return (
    <div role="img" aria-label={`${aLabel} / ${bLabel}`} className="h-64 w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="week" {...axis} />
          <YAxis {...axis} />
          <Tooltip {...tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line type="monotone" dataKey={aKey} name={aLabel} stroke={GOLD} strokeWidth={2.2} dot={false} />
          <Line type="monotone" dataKey={bKey} name={bLabel} stroke={PAPER55} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StackedBars({ data, xKey, aKey, bKey, aLabel, bLabel }: { data: object[]; xKey: string; aKey: string; bKey: string; aLabel: string; bLabel: string }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey={xKey} {...axis} />
          <YAxis {...axis} />
          <Tooltip {...tooltipStyle} cursor={{ fill: 'rgba(var(--paper-rgb),.05)' }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey={aKey} name={aLabel} stackId="a" fill={GOLD} />
          <Bar dataKey={bKey} name={bLabel} stackId="a" fill={PAPER55} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SimpleBars({ data, xKey, yKey }: { data: object[]; xKey: string; yKey: string }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey={xKey} {...axis} />
          <YAxis {...axis} />
          <Tooltip {...tooltipStyle} cursor={{ fill: 'rgba(var(--paper-rgb),.05)' }} />
          <Bar dataKey={yKey} fill={GOLD} radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const SHADES = [GOLD, 'rgba(var(--accent-rgb),.65)', 'rgba(var(--paper-rgb),.55)', 'rgba(var(--paper-rgb),.28)'];

export function Donut({ data }: { data: { name: string; value: number }[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <PieChart>
          <Tooltip {...tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="82%" stroke="none" paddingAngle={2}>
            {data.map((_, i) => (
              <Cell key={i} fill={SHADES[i % SHADES.length]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

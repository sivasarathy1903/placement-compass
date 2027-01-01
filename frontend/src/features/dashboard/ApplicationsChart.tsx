import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { motion } from 'framer-motion';
import type { WeeklyStat } from './useDashboardStats';

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; name: string; color: string }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="surface-card px-4 py-3 text-sm">
      <p className="font-semibold text-ink mb-2">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full inline-block"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-ink-muted capitalize">{entry.name}:</span>
          <span className="font-semibold text-ink tabular-nums">{entry.value}</span>
        </p>
      ))}
    </div>
  );
};

interface ApplicationsChartProps {
  data: WeeklyStat[];
}

const ApplicationsChart: React.FC<ApplicationsChartProps> = ({ data }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.25, ease: 'easeOut' }}
      className="surface-card lg:col-span-2 overflow-hidden"
    >
      <div className="px-5 py-4 bg-primary-soft border-b border-border">
        <h3 className="text-sm font-bold text-ink">Application Activity</h3>
        <p className="text-xs text-ink-muted mt-0.5">
          Applications sent vs. interviews secured — last 8 weeks
        </p>
      </div>

      <div className="p-5">
        <ResponsiveContainer width="100%" height={230}>
          <AreaChart data={data} margin={{ top: 6, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="gradApplied" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.28} />
                <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="gradInterviews" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-status-oa-dot)" stopOpacity={0.26} />
                <stop offset="95%" stopColor="var(--color-status-oa-dot)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis
              dataKey="week"
              tick={{ fontSize: 11, fill: 'var(--color-ink-muted)' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: 'var(--color-ink-muted)' }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="applied"
              name="Applications Sent"
              stroke="var(--color-primary)"
              strokeWidth={2.5}
              fill="url(#gradApplied)"
              dot={false}
              activeDot={{ r: 5, strokeWidth: 2, stroke: 'var(--color-surface)' }}
            />
            <Area
              type="monotone"
              dataKey="interviews"
              name="Interviews"
              stroke="var(--color-status-oa-dot)"
              strokeWidth={2.5}
              fill="url(#gradInterviews)"
              dot={false}
              activeDot={{ r: 5, strokeWidth: 2, stroke: 'var(--color-surface)' }}
            />
          </AreaChart>
        </ResponsiveContainer>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-5 mt-3">
          <span className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <span className="w-3 h-1 bg-primary rounded-full inline-block" /> Applications Sent
          </span>
          <span className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <span className="w-3 h-1 bg-status-oa-dot rounded-full inline-block" /> Interviews
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default ApplicationsChart;

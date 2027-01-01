import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { motion } from 'framer-motion';
import type { ApplicationSummary } from '../applications/applicationService';
import { STATUS_COLORS } from '../applications/types';

interface StatusDonutProps {
  summary: ApplicationSummary;
}

const STATUS_SEGMENTS = [
  { key: 'applied'   as const, name: 'Applied',   color: STATUS_COLORS.APPLIED.dot },
  { key: 'oa'        as const, name: 'OA',        color: STATUS_COLORS.OA.dot },
  { key: 'interview' as const, name: 'Interview', color: STATUS_COLORS.INTERVIEW.dot },
  { key: 'offer'     as const, name: 'Offer',     color: STATUS_COLORS.OFFER.dot },
  { key: 'rejected'  as const, name: 'Rejected',  color: STATUS_COLORS.REJECTED.dot },
  { key: 'withdrawn' as const, name: 'Withdrawn', color: STATUS_COLORS.WITHDRAWN.dot },
] as const;

type SegmentKey = (typeof STATUS_SEGMENTS)[number]['key'];

const makeTooltip = (total: number) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const TooltipContent = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const { name, value, payload: data } = payload[0];
    const pct = total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
    return (
      <div className="surface-card px-4 py-2.5 text-sm">
        <span
          className="inline-block w-2.5 h-2.5 rounded-full mr-2"
          style={{ backgroundColor: data.color }}
        />
        <span className="font-semibold text-ink">{name}</span>
        <span className="ml-2 text-ink-muted tabular-nums">
          {value} ({pct}%)
        </span>
      </div>
    );
  };
  TooltipContent.displayName = 'StatusTooltip';
  return TooltipContent;
};

const StatusDonut: React.FC<StatusDonutProps> = ({ summary }) => {
  const chartData = STATUS_SEGMENTS.map((seg) => ({
    name: seg.name,
    value: summary[seg.key as SegmentKey] as number,
    color: seg.color,
  })).filter((d) => d.value > 0);

  const total = Number(summary.totalApplications);
  const TooltipContent = makeTooltip(total);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.32, ease: 'easeOut' }}
      className="surface-card overflow-hidden"
    >
      <div className="px-5 py-4 bg-primary-soft border-b border-border">
        <h3 className="text-sm font-bold text-ink">Status Breakdown</h3>
        <p className="text-xs text-ink-muted mt-0.5">
          {total} total application{total !== 1 ? 's' : ''}
        </p>
      </div>

      <div className="p-5">
        <div className="relative">
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={
                  chartData.length > 0
                    ? chartData
                    : [{ name: 'None', value: 1, color: 'var(--color-border)' }]
                }
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={78}
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              >
                {(chartData.length > 0
                  ? chartData
                  : [{ name: 'None', value: 1, color: 'var(--color-border)' }]
                ).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              {chartData.length > 0 && <Tooltip content={<TooltipContent />} />}
            </PieChart>
          </ResponsiveContainer>

          {/* Center label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-bold text-ink tabular-nums">{total}</span>
            <span className="text-xs text-ink-muted">Total</span>
          </div>
        </div>

        {/* Legend */}
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
          {STATUS_SEGMENTS.map((seg) => (
            <li key={seg.key} className="flex items-center gap-2 text-xs text-ink-muted">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: seg.color }}
              />
              <span>{seg.name}</span>
              <span className="ml-auto font-semibold text-ink tabular-nums">
                {Number(summary[seg.key as SegmentKey])}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
};

export default StatusDonut;

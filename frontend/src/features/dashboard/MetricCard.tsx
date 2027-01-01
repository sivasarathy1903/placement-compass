import React from 'react';
import { motion } from 'framer-motion';
import StickyCard from '../../components/ui/StickyCard';

interface MetricCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  /** CSS variable or color string for the icon accent */
  accentColor: string;
  /** Rotation index for sticky-note pastel color & tilt */
  index?: number;
  /** Optional: short celebratory sub-label */
  trend?: string;
  delay?: number;
}

const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  icon,
  accentColor,
  index = 0,
  trend,
  delay = 0,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: 'easeOut' }}
    >
      <StickyCard index={index} tape tilt className="p-4 sm:p-5 h-full">
        {/* Top row: icon + value */}
        <div className="flex items-start justify-between gap-2 pt-1">
          <div className="w-10 h-10 rounded-xl bg-surface/85 border border-border flex items-center justify-center shrink-0">
            <span style={{ color: accentColor }}>{icon}</span>
          </div>
          <motion.span
            className="text-3xl font-bold text-ink tabular-nums"
            initial={{ scale: 0.85 }}
            animate={{ scale: 1 }}
            transition={{ delay: delay + 0.1, type: 'spring', stiffness: 220 }}
          >
            {value}
          </motion.span>
        </div>

        {/* Label + trend */}
        <div className="mt-4">
          <p className="text-sm font-semibold text-ink">{label}</p>
          {trend && (
            <p className="text-xs mt-0.5 text-status-offer-text font-semibold">
              {trend}
            </p>
          )}
        </div>
      </StickyCard>
    </motion.div>
  );
};

export default MetricCard;

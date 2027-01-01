import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PencilIcon,
  TrashIcon,
  ChevronDownIcon,
  ClockIcon,
  UserIcon,
  ComputerDesktopIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';
import type { InterviewRound } from './types';
import {
  ROUND_TYPE_LABELS,
  ROUND_TYPE_COLORS,
  OUTCOME_CONFIG,
} from './types';
import StickyCard from '../../components/ui/StickyCard';
import StatusBadge from '../../components/ui/StatusBadge';

interface RoundCardProps {
  round: InterviewRound;
  index?: number;
  isLast: boolean;
  onEdit: (round: InterviewRound) => void;
  onDelete: (roundId: string) => void;
}

const formatDate = (iso?: string): string => {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('en-IN', {
    day:    '2-digit',
    month:  'short',
    year:   'numeric',
    hour:   '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const RoundCard: React.FC<RoundCardProps> = ({
  round,
  index = 0,
  isLast,
  onEdit,
  onDelete,
}) => {
  const [expanded, setExpanded] = useState(false);
  const outcome = OUTCOME_CONFIG[round.outcome];

  return (
    <div className="relative flex gap-3 sm:gap-5">
      {/* ── Timeline column ── */}
      <div className="flex flex-col items-center">
        <div
          className="flex items-center justify-center w-9 h-9 rounded-full border-2 bg-surface text-xs font-bold shrink-0 z-10 shadow-sm"
          style={{ borderColor: outcome.dot, color: outcome.dot }}
        >
          {round.roundNumber}
        </div>
        {!isLast && (
          <div className="w-0.5 flex-1 mt-1 mb-0 bg-border min-h-[24px]" />
        )}
      </div>

      {/* ── Sticky-Note Card ── */}
      <div className="flex-1 mb-6 pt-1 min-w-0">
        <StickyCard index={index} tape tilt className="overflow-visible">
          <div className="flex flex-wrap sm:flex-nowrap items-start justify-between px-4 py-3.5 pt-4 gap-3">
            <div className="flex flex-col gap-2 min-w-0">
              {/* Type + outcome badges */}
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  label={ROUND_TYPE_LABELS[round.type]}
                  badgeClassName={ROUND_TYPE_COLORS[round.type]}
                />
                <StatusBadge
                  label={outcome.label}
                  badgeClassName={outcome.badge}
                  dotColor={outcome.dot}
                />
              </div>

              {/* Meta row */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                {round.scheduledAt && (
                  <span className="flex items-center gap-1">
                    <ClockIcon className="w-3.5 h-3.5 shrink-0" />
                    {formatDate(round.scheduledAt)}
                    {round.durationMinutes && (
                      <span>· {round.durationMinutes} min</span>
                    )}
                  </span>
                )}
                {round.interviewer && (
                  <span className="flex items-center gap-1">
                    <UserIcon className="w-3.5 h-3.5 shrink-0" />
                    {round.interviewer}
                  </span>
                )}
                {round.platform && (
                  <span className="flex items-center gap-1">
                    <ComputerDesktopIcon className="w-3.5 h-3.5 shrink-0" />
                    {round.platform}
                  </span>
                )}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-1 shrink-0">
              {round.notes && (
                <button
                  type="button"
                  onClick={() => setExpanded((e) => !e)}
                  className="p-1.5 rounded-lg bg-surface/80 border border-border text-ink-muted hover:text-primary transition-colors cursor-pointer"
                  title="Toggle notes"
                  aria-label="Toggle round notes"
                >
                  <motion.div animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDownIcon className="w-4 h-4" />
                  </motion.div>
                </button>
              )}
              <button
                type="button"
                onClick={() => onEdit(round)}
                className="p-1.5 rounded-lg bg-surface/80 border border-border text-ink-muted hover:text-primary transition-colors cursor-pointer"
                title="Edit round"
                aria-label="Edit interview round"
              >
                <PencilIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(round.roundId)}
                className="p-1.5 rounded-lg bg-surface/80 border border-border text-ink-muted hover:text-status-rejected-text hover:bg-status-rejected-bg hover:border-status-rejected-border transition-colors cursor-pointer"
                title="Delete round"
                aria-label="Delete interview round"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Expandable notes */}
          <AnimatePresence initial={false}>
            {expanded && round.notes && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 pt-2.5 border-t border-border/70 bg-surface/60 rounded-b-xl">
                  <div className="flex items-start gap-2">
                    <DocumentTextIcon className="w-3.5 h-3.5 mt-0.5 shrink-0 text-primary" />
                    <p className="text-xs text-ink whitespace-pre-wrap leading-relaxed">
                      {round.notes}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </StickyCard>
      </div>
    </div>
  );
};

export default RoundCard;

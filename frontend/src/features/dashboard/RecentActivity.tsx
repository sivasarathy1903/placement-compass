import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import type { Application } from '../applications/applicationService';
import { STATUS_COLORS, STATUS_LABELS } from '../applications/types';
import type { ApplicationStatus } from '../applications/types';
import StatusBadge from '../../components/ui/StatusBadge';

interface RecentActivityProps {
  activities: Application[];
}

function relativeTime(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;

  const seconds = Math.floor(diffMs / 1000);
  if (seconds < 60) return 'just now';

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;

  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

const AVATAR_CLASSES = [
  'bg-note-pink text-ink border border-border',
  'bg-note-lilac text-ink border border-border',
  'bg-note-peach-rose text-ink border border-border',
  'bg-note-lavender-pink text-ink border border-border',
  'bg-note-blush text-ink border border-border',
  'bg-primary text-white',
];

const RecentActivity: React.FC<RecentActivityProps> = ({ activities }) => {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.4, ease: 'easeOut' }}
      className="surface-card overflow-hidden"
    >
      <div className="flex items-center justify-between gap-3 px-5 py-4 bg-primary-soft border-b border-border">
        <div>
          <h3 className="text-sm font-bold text-ink">Recent Activity</h3>
          <p className="text-xs text-ink-muted mt-0.5">Latest application updates</p>
        </div>
        <button
          type="button"
          className="text-xs font-semibold text-primary hover:text-primary-hover hover:underline cursor-pointer shrink-0"
          onClick={() => navigate('/applications')}
        >
          View all →
        </button>
      </div>

      <div className="px-5 py-2">
        {activities.length === 0 ? (
          <div className="py-10 text-center text-sm text-ink-muted">
            No applications yet. Start tracking your journey!
          </div>
        ) : (
          <div className="divide-y divide-border">
            {activities.map((item, i) => {
              const initials = item.companyName
                .split(' ')
                .map((w) => w[0])
                .join('')
                .toUpperCase()
                .slice(0, 2);

              const statusKey = item.status as ApplicationStatus;
              const statusLabel = STATUS_LABELS[statusKey] ?? item.status;
              const statusConfig = STATUS_COLORS[statusKey];
              const avatarCls = AVATAR_CLASSES[i % AVATAR_CLASSES.length];
              const timeAgo = relativeTime(item.updatedAt);

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: 0.35 + i * 0.04 }}
                  className="flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 py-3"
                >
                  {/* Company Monogram */}
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${avatarCls}`}
                  >
                    {initials}
                  </div>

                  {/* Role & Company */}
                  <div className="flex-1 min-w-[140px]">
                    <p className="text-sm font-semibold text-ink truncate">{item.role}</p>
                    <p className="text-xs text-ink-muted truncate">{item.companyName}</p>
                  </div>

                  {/* Status Badge */}
                  <StatusBadge
                    label={statusLabel}
                    badgeClassName={
                      statusConfig?.badge ??
                      'bg-status-withdrawn-bg text-status-withdrawn-text border-status-withdrawn-border'
                    }
                    dotColor={statusConfig?.dot}
                  />

                  {/* Time */}
                  <span className="text-xs text-ink-muted shrink-0 w-14 text-right tabular-nums">
                    {timeAgo}
                  </span>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default RecentActivity;

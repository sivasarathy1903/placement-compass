// Shared application status type — used by service, hooks, and components.
export type ApplicationStatus =
  | 'APPLIED'
  | 'OA'
  | 'INTERVIEW'
  | 'OFFER'
  | 'REJECTED'
  | 'WITHDRAWN';

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  APPLIED:   'Applied',
  OA:        'Online Assessment',
  INTERVIEW: 'Interview',
  OFFER:     'Offer',
  REJECTED:  'Rejected',
  WITHDRAWN: 'Withdrawn',
};

export const STATUS_COLORS: Record<ApplicationStatus, { badge: string; dot: string }> = {
  APPLIED: {
    badge: 'bg-status-applied-bg text-status-applied-text border-status-applied-border',
    dot: 'var(--color-status-applied-dot)',
  },
  OA: {
    badge: 'bg-status-oa-bg text-status-oa-text border-status-oa-border',
    dot: 'var(--color-status-oa-dot)',
  },
  INTERVIEW: {
    badge: 'bg-status-interview-bg text-status-interview-text border-status-interview-border',
    dot: 'var(--color-status-interview-dot)',
  },
  OFFER: {
    badge: 'bg-status-offer-bg text-status-offer-text border-status-offer-border',
    dot: 'var(--color-status-offer-dot)',
  },
  REJECTED: {
    badge: 'bg-status-rejected-bg text-status-rejected-text border-status-rejected-border',
    dot: 'var(--color-status-rejected-dot)',
  },
  WITHDRAWN: {
    badge: 'bg-status-withdrawn-bg text-status-withdrawn-text border-status-withdrawn-border',
    dot: 'var(--color-status-withdrawn-dot)',
  },
};

export const ALL_STATUSES: ApplicationStatus[] = [
  'APPLIED', 'OA', 'INTERVIEW', 'OFFER', 'REJECTED', 'WITHDRAWN',
];

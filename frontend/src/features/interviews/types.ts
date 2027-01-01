// ─── Interview Round TypeScript types ───────────────────────────────────────

export type InterviewRoundType =
  | 'RESUME_SHORTLIST'
  | 'ONLINE_ASSESSMENT'
  | 'APTITUDE_TEST'
  | 'GROUP_DISCUSSION'
  | 'TECHNICAL'
  | 'SYSTEM_DESIGN'
  | 'MANAGERIAL'
  | 'HR'
  | 'OTHER';

export type InterviewRoundOutcome =
  | 'PENDING'
  | 'PASSED'
  | 'FAILED'
  | 'ON_HOLD';

export interface InterviewRound {
  roundId: string;
  roundNumber: number;
  type: InterviewRoundType;
  outcome: InterviewRoundOutcome;
  scheduledAt?: string;
  durationMinutes?: number;
  interviewer?: string;
  platform?: string;
  notes?: string;
}

export interface CreateRoundPayload {
  roundNumber: number;
  type: InterviewRoundType;
  outcome?: InterviewRoundOutcome;
  scheduledAt?: string;
  durationMinutes?: number;
  interviewer?: string;
  platform?: string;
  notes?: string;
}

export type UpdateRoundPayload = Partial<CreateRoundPayload>;

// ─── Display helpers ─────────────────────────────────────────────────────────

export const ROUND_TYPE_LABELS: Record<InterviewRoundType, string> = {
  RESUME_SHORTLIST:  'Resume Shortlist',
  ONLINE_ASSESSMENT: 'Online Assessment',
  APTITUDE_TEST:     'Aptitude Test',
  GROUP_DISCUSSION:  'Group Discussion',
  TECHNICAL:         'Technical Interview',
  SYSTEM_DESIGN:     'System Design',
  MANAGERIAL:        'Managerial Round',
  HR:                'HR Interview',
  OTHER:             'Other',
};

export const ROUND_TYPE_COLORS: Record<InterviewRoundType, string> = {
  RESUME_SHORTLIST:  'bg-status-withdrawn-bg text-status-withdrawn-text border-status-withdrawn-border',
  ONLINE_ASSESSMENT: 'bg-status-oa-bg text-status-oa-text border-status-oa-border',
  APTITUDE_TEST:     'bg-status-applied-bg text-status-applied-text border-status-applied-border',
  GROUP_DISCUSSION:  'bg-round-gd-bg text-round-gd-text border-border',
  TECHNICAL:         'bg-note-pink text-primary border-border',
  SYSTEM_DESIGN:     'bg-round-sd-bg text-round-sd-text border-border',
  MANAGERIAL:        'bg-round-mgr-bg text-round-mgr-text border-border',
  HR:                'bg-status-offer-bg text-status-offer-text border-status-offer-border',
  OTHER:             'bg-status-withdrawn-bg text-status-withdrawn-text border-status-withdrawn-border',
};

export const OUTCOME_CONFIG: Record<
  InterviewRoundOutcome,
  { label: string; badge: string; dot: string }
> = {
  PENDING: {
    label: 'Pending',
    badge: 'bg-status-interview-bg text-status-interview-text border-status-interview-border',
    dot:   'var(--color-status-interview-dot)',
  },
  PASSED: {
    label: 'Passed',
    badge: 'bg-status-offer-bg text-status-offer-text border-status-offer-border',
    dot:   'var(--color-status-offer-dot)',
  },
  FAILED: {
    label: 'Failed',
    badge: 'bg-status-rejected-bg text-status-rejected-text border-status-rejected-border',
    dot:   'var(--color-status-rejected-dot)',
  },
  ON_HOLD: {
    label: 'On Hold',
    badge: 'bg-status-oa-bg text-status-oa-text border-status-oa-border',
    dot:   'var(--color-status-oa-dot)',
  },
};

export const ALL_ROUND_TYPES: InterviewRoundType[] = [
  'RESUME_SHORTLIST', 'ONLINE_ASSESSMENT', 'APTITUDE_TEST', 'GROUP_DISCUSSION',
  'TECHNICAL', 'SYSTEM_DESIGN', 'MANAGERIAL', 'HR', 'OTHER',
];

export const ALL_OUTCOMES: InterviewRoundOutcome[] = [
  'PENDING', 'PASSED', 'FAILED', 'ON_HOLD',
];

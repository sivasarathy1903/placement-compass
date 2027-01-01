import React from 'react';
import MetricCard from './MetricCard';
import ApplicationsChart from './ApplicationsChart';
import StatusDonut from './StatusDonut';
import RecentActivity from './RecentActivity';
import { useDashboardStats } from './useDashboardStats';
import {
  BriefcaseIcon,
  CheckCircleIcon,
  ClockIcon,
  TrophyIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';

const Dashboard: React.FC = () => {
  const { data, loading } = useDashboardStats();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="animate-shimmer h-6 w-36 rounded-lg" />
          <div className="animate-shimmer h-4 w-56 rounded-lg" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="animate-shimmer h-32 rounded-xl border border-border" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="animate-shimmer h-72 rounded-2xl border border-border lg:col-span-2" />
          <div className="animate-shimmer h-72 rounded-2xl border border-border" />
        </div>
      </div>
    );
  }

  const summary = data?.summary ?? {
    totalApplications: 0,
    applied: 0,
    oa: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
    withdrawn: 0,
  };

  const metrics = [
    {
      label: 'Applied',
      value: Number(summary.applied),
      accentColor: 'var(--color-status-applied-dot)',
      icon: <BriefcaseIcon className="w-5 h-5" />,
      delay: 0,
    },
    {
      label: 'Online Assessments',
      value: Number(summary.oa),
      accentColor: 'var(--color-status-oa-dot)',
      icon: <ClockIcon className="w-5 h-5" />,
      delay: 0.05,
    },
    {
      label: 'Interviews',
      value: Number(summary.interview),
      accentColor: 'var(--color-status-interview-dot)',
      icon: <CheckCircleIcon className="w-5 h-5" />,
      delay: 0.1,
    },
    {
      label: 'Offers',
      value: Number(summary.offer),
      accentColor: 'var(--color-status-offer-dot)',
      icon: <TrophyIcon className="w-5 h-5" />,
      trend: summary.offer > 0 ? '🎉 Keep going!' : undefined,
      delay: 0.15,
    },
    {
      label: 'Rejected',
      value: Number(summary.rejected),
      accentColor: 'var(--color-status-rejected-dot)',
      icon: <XCircleIcon className="w-5 h-5" />,
      delay: 0.2,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div>
        <span className="font-hand text-xl text-primary leading-none">pinboard snapshot</span>
        <h2 className="text-xl font-bold text-ink">Overview</h2>
        <p className="text-sm text-ink-muted mt-0.5">
          Your placement journey at a glance.
        </p>
      </div>

      {/* ── Row 1: Sticky-Note Metric Cards ── */}
      <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5 pt-2">
        {metrics.map((m, idx) => (
          <MetricCard
            key={m.label}
            index={idx}
            label={m.label}
            value={m.value}
            icon={m.icon}
            accentColor={m.accentColor}
            trend={m.trend}
            delay={m.delay}
          />
        ))}
      </div>

      {/* ── Row 2: Area Chart + Donut ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <ApplicationsChart data={data?.weeklyStats ?? []} />
        <StatusDonut summary={summary} />
      </div>

      {/* ── Row 3: Recent Activity (full width) ── */}
      <div className="grid grid-cols-1 gap-5">
        <RecentActivity activities={data?.recentActivity ?? []} />
      </div>
    </div>
  );
};

export default Dashboard;

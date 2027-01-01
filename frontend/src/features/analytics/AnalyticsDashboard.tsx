import React, { useEffect, useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { applicationService } from '../applications/applicationService';
import type { Application } from '../applications/applicationService';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="surface-card p-3 text-sm">
        <p className="font-semibold text-ink mb-1">{label || payload[0].name}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-ink-muted">
            {entry.name === 'value' ? '' : `${entry.name}: `}
            <span className="font-bold text-ink tabular-nums">{entry.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const AnalyticsDashboard: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const pages = await applicationService.getAll({ size: 1000 });
        setApplications(pages.content);
      } catch (error) {
        console.error('Failed to load applications for analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchApps();
  }, []);

  const funnelData = useMemo(() => {
    let applied = 0;
    let oa = 0;
    let interview = 0;
    let offer = 0;

    applications.forEach((app) => {
      const s = app.status;
      applied++;
      if (s === 'OFFER') offer++;
      if (s === 'INTERVIEW' || s === 'OFFER' || (app.rounds && app.rounds.length > 0)) interview++;
      if (s === 'OA' || s === 'INTERVIEW' || s === 'OFFER' || (app.rounds && app.rounds.length > 0)) oa++;
    });

    return [
      { name: 'Applied',     value: applied,   fill: 'var(--color-status-applied-dot)' },
      { name: 'Assessments', value: oa,        fill: 'var(--color-status-oa-dot)' },
      { name: 'Interviews',  value: interview, fill: 'var(--color-primary)' },
      { name: 'Offers',      value: offer,     fill: 'var(--color-status-offer-dot)' },
    ];
  }, [applications]);

  const timelineData = useMemo(() => {
    const months: Record<string, number> = {};

    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
      months[key] = 0;
    }

    applications.forEach((app) => {
      if (app.applicationDate) {
        const d = new Date(app.applicationDate);
        const key = d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
        if (months[key] !== undefined) {
          months[key]++;
        } else {
          months[key] = 1;
        }
      }
    });

    return Object.entries(months).map(([name, Apps]) => ({ name, Apps }));
  }, [applications]);

  const outcomesData = useMemo(() => {
    let offer = 0;
    let rejected = 0;
    let withdrawn = 0;

    applications.forEach((app) => {
      if (app.status === 'OFFER') offer++;
      if (app.status === 'REJECTED') rejected++;
      if (app.status === 'WITHDRAWN') withdrawn++;
    });

    return [
      { name: 'Offers',    value: offer,     color: 'var(--color-status-offer-dot)' },
      { name: 'Rejected',  value: rejected,  color: 'var(--color-status-rejected-dot)' },
      { name: 'Withdrawn', value: withdrawn, color: 'var(--color-status-withdrawn-dot)' },
    ].filter((d) => d.value > 0);
  }, [applications]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="animate-shimmer h-6 w-36 rounded-lg" />
          <div className="animate-shimmer h-4 w-64 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="animate-shimmer h-80 rounded-2xl border border-border" />
          <div className="animate-shimmer h-80 rounded-2xl border border-border" />
        </div>
        <div className="animate-shimmer h-80 rounded-2xl border border-border" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <span className="font-hand text-xl text-primary leading-none">progress & trends</span>
        <h1 className="text-xl sm:text-2xl font-bold text-ink">Analytics</h1>
        <p className="text-sm text-ink-muted mt-0.5">
          Visualize your job search progress and conversion rates.
        </p>
      </div>

      {/* Top Row: Funnel & Outcomes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Funnel Chart */}
        <div className="surface-card overflow-hidden">
          <div className="px-5 py-4 bg-primary-soft border-b border-border">
            <h2 className="text-sm font-bold text-ink">Application Funnel</h2>
          </div>
          <div className="p-5">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={funnelData}
                  layout="vertical"
                  margin={{ top: 4, right: 24, left: 16, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--color-border)" />
                  <XAxis type="number" hide />
                  <YAxis
                    dataKey="name"
                    type="category"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: 'var(--color-ink-muted)', fontWeight: 500 }}
                  />
                  <Tooltip cursor={{ fill: 'var(--color-primary-soft)' }} content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={30}>
                    {funnelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Outcomes Donut Chart */}
        <div className="surface-card overflow-hidden">
          <div className="px-5 py-4 bg-primary-soft border-b border-border">
            <h2 className="text-sm font-bold text-ink">Resolution Outcomes</h2>
          </div>
          <div className="p-5">
            <div className="h-72">
              {outcomesData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-ink-muted">
                  No resolved applications yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={outcomesData}
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={4}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {outcomesData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="flex flex-wrap justify-center gap-5 mt-3">
              {outcomesData.map((entry, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-xs font-medium text-ink-muted">
                    {entry.name} ({entry.value})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Timeline Chart */}
      <div className="surface-card overflow-hidden">
        <div className="px-5 py-4 bg-primary-soft border-b border-border">
          <h2 className="text-sm font-bold text-ink">Application Volume Over Time</h2>
        </div>
        <div className="p-5">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: 'var(--color-ink-muted)' }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: 'var(--color-ink-muted)' }}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="Apps"
                  stroke="var(--color-primary)"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorApps)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;

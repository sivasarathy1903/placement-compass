import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  CalendarDaysIcon,
} from '@heroicons/react/24/outline';
import { applicationService } from '../applications/applicationService';
import type { Application } from '../applications/applicationService';
import { STATUS_COLORS, STATUS_LABELS } from '../applications/types';
import { useInterviews } from './useInterviews';
import type { InterviewRound, CreateRoundPayload } from './types';
import RoundCard from './RoundCard';
import RoundModal from './RoundModal';
import Button from '../../components/ui/Button';

const countByOutcome = (rounds: InterviewRound[], outcome: string) =>
  rounds.filter((r) => r.outcome === outcome).length;

const InterviewTimeline: React.FC = () => {
  const [apps, setApps] = useState<Application[]>([]);
  const [appsLoading, setAppsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);

  const { rounds, loading: roundsLoading, fetchRounds, addRound, updateRound, deleteRound } =
    useInterviews();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRound, setEditingRound] = useState<InterviewRound | null>(null);

  useEffect(() => {
    const loadApps = async () => {
      try {
        const pages = await applicationService.getAll({
          size: 200,
          sortBy: 'companyName',
          direction: 'asc',
        });
        setApps(pages.content);
      } catch {
        // empty list shown
      } finally {
        setAppsLoading(false);
      }
    };
    loadApps();
  }, []);

  useEffect(() => {
    if (selectedApp) fetchRounds(selectedApp.id);
  }, [selectedApp, fetchRounds]);

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return apps;
    return apps.filter(
      (a) =>
        a.companyName.toLowerCase().includes(q) ||
        a.role.toLowerCase().includes(q)
    );
  }, [apps, search]);

  const summary = useMemo(
    () => ({
      total:   rounds.length,
      passed:  countByOutcome(rounds, 'PASSED'),
      failed:  countByOutcome(rounds, 'FAILED'),
      onHold:  countByOutcome(rounds, 'ON_HOLD'),
      pending: countByOutcome(rounds, 'PENDING'),
    }),
    [rounds]
  );

  const openAdd = () => {
    setEditingRound(null);
    setModalOpen(true);
  };

  const openEdit = (round: InterviewRound) => {
    setEditingRound(round);
    setModalOpen(true);
  };

  const handleModalSubmit = async (payload: CreateRoundPayload): Promise<boolean> => {
    if (!selectedApp) return false;
    if (editingRound) {
      return updateRound(selectedApp.id, editingRound.roundId, payload);
    }
    return addRound(selectedApp.id, payload);
  };

  const handleDelete = async (roundId: string) => {
    if (!selectedApp) return;
    if (!window.confirm('Delete this interview round?')) return;
    await deleteRound(selectedApp.id, roundId);
  };

  return (
    <div className="flex flex-col lg:flex-row h-full min-h-[70vh] surface-card overflow-hidden">
      {/* ════════════════════ LEFT: Application Picker ════════════════════ */}
      <aside className="w-full lg:w-72 shrink-0 flex flex-col border-b lg:border-b-0 lg:border-r border-border bg-surface max-h-64 lg:max-h-none overflow-hidden">
        <div className="px-4 pt-4 pb-3 bg-primary-soft border-b border-border">
          <h2 className="text-sm font-bold text-ink mb-2.5">Select Application</h2>
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
            <input
              type="text"
              placeholder="Search company or role…"
              aria-label="Search applications"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-surface border border-border text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-primary-ring focus:border-primary transition-colors"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {appsLoading ? (
            <div className="flex flex-col gap-2 px-3 pt-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-14 rounded-xl animate-shimmer border border-border" />
              ))}
            </div>
          ) : filteredApps.length === 0 ? (
            <p className="text-xs text-ink-muted text-center mt-8 px-4 pb-4">
              {search ? 'No matches found.' : 'No applications yet.'}
            </p>
          ) : (
            filteredApps.map((app) => {
              const isActive = selectedApp?.id === app.id;
              const statusDot = STATUS_COLORS[app.status]?.dot ?? 'var(--color-status-withdrawn-dot)';
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => setSelectedApp(app)}
                  className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-note-pink/60 border-r-2 border-primary'
                      : 'hover:bg-primary-soft/60'
                  }`}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5"
                    style={{ background: statusDot }}
                  >
                    {app.companyName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className={`text-xs font-semibold truncate ${isActive ? 'text-primary' : 'text-ink'}`}>
                      {app.companyName}
                    </p>
                    <p className="text-xs text-ink-muted truncate">{app.role}</p>
                    <span className="inline-flex items-center gap-1 mt-0.5">
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ background: statusDot }}
                      />
                      <span className="text-[10px] font-medium text-ink-muted">
                        {STATUS_LABELS[app.status] ?? app.status}
                      </span>
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* ════════════════════ RIGHT: Timeline Panel ════════════════════ */}
      <section className="flex-1 flex flex-col overflow-hidden bg-canvas">
        {!selectedApp ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center px-6 py-16">
            <div className="w-16 h-16 rounded-2xl bg-note-pink border border-border flex items-center justify-center">
              <CalendarDaysIcon className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h3 className="text-base font-bold text-ink">Select an Application</h3>
              <p className="text-sm text-ink-muted mt-1 max-w-xs">
                Pick a job application from the list to view and manage its interview rounds.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Panel header */}
            <div className="px-4 sm:px-6 py-4 border-b border-border bg-surface flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shrink-0"
                  style={{ background: STATUS_COLORS[selectedApp.status]?.dot }}
                >
                  {selectedApp.companyName.charAt(0)}
                </div>
                <div className="min-w-0">
                  <h1 className="text-base font-bold text-ink truncate">
                    {selectedApp.companyName}
                  </h1>
                  <p className="text-xs text-ink-muted truncate">{selectedApp.role}</p>
                </div>
              </div>

              <Button onClick={openAdd} size="sm">
                <PlusIcon className="w-4 h-4" />
                Add Round
              </Button>
            </div>

            {/* Progress summary bar */}
            {rounds.length > 0 && (
              <div className="px-4 sm:px-6 py-3 border-b border-border bg-primary-soft/60 flex flex-wrap items-center gap-4">
                <div className="flex-1 min-w-[120px] h-2 rounded-full bg-surface border border-border overflow-hidden flex">
                  {summary.passed > 0 && (
                    <div
                      className="h-full"
                      style={{
                        width: `${(summary.passed / summary.total) * 100}%`,
                        backgroundColor: 'var(--color-status-offer-dot)',
                      }}
                    />
                  )}
                  {summary.pending > 0 && (
                    <div
                      className="h-full"
                      style={{
                        width: `${(summary.pending / summary.total) * 100}%`,
                        backgroundColor: 'var(--color-status-interview-dot)',
                      }}
                    />
                  )}
                  {summary.onHold > 0 && (
                    <div
                      className="h-full"
                      style={{
                        width: `${(summary.onHold / summary.total) * 100}%`,
                        backgroundColor: 'var(--color-status-oa-dot)',
                      }}
                    />
                  )}
                  {summary.failed > 0 && (
                    <div
                      className="h-full"
                      style={{
                        width: `${(summary.failed / summary.total) * 100}%`,
                        backgroundColor: 'var(--color-status-rejected-dot)',
                      }}
                    />
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                  {(
                    [
                      { label: 'Passed',  count: summary.passed,  color: 'var(--color-status-offer-dot)' },
                      { label: 'Pending', count: summary.pending, color: 'var(--color-status-interview-dot)' },
                      { label: 'On Hold', count: summary.onHold,  color: 'var(--color-status-oa-dot)' },
                      { label: 'Failed',  count: summary.failed,  color: 'var(--color-status-rejected-dot)' },
                    ] as const
                  ).map((item) =>
                    item.count > 0 ? (
                      <span key={item.label} className="flex items-center gap-1 font-medium">
                        <span className="w-2 h-2 rounded-full" style={{ background: item.color }} />
                        {item.count} {item.label}
                      </span>
                    ) : null
                  )}
                  <span className="font-semibold text-ink">{summary.total} total</span>
                </div>
              </div>
            )}

            {/* Timeline body */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
              {roundsLoading ? (
                <div className="flex flex-col gap-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="w-9 h-9 rounded-full animate-shimmer shrink-0" />
                      <div className="flex-1 h-24 rounded-xl animate-shimmer border border-border" />
                    </div>
                  ))}
                </div>
              ) : rounds.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-note-lilac border border-border flex items-center justify-center">
                    <CalendarDaysIcon className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink">No interview rounds yet</p>
                    <p className="text-xs text-ink-muted mt-1">
                      Click <strong>Add Round</strong> to track your first interview.
                    </p>
                  </div>
                </div>
              ) : (
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={{
                    visible: { transition: { staggerChildren: 0.06 } },
                  }}
                >
                  {rounds.map((round, idx) => (
                    <motion.div
                      key={round.roundId}
                      variants={{
                        hidden:  { opacity: 0, x: -12 },
                        visible: { opacity: 1, x: 0, transition: { duration: 0.25 } },
                      }}
                    >
                      <RoundCard
                        round={round}
                        index={idx}
                        isLast={idx === rounds.length - 1}
                        onEdit={openEdit}
                        onDelete={handleDelete}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>
          </div>
        )}
      </section>

      <RoundModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
        initial={editingRound}
        defaultRoundNumber={rounds.length + 1}
      />
    </div>
  );
};

export default InterviewTimeline;

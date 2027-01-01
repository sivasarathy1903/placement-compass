import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ChevronUpDownIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  TrashIcon,
  PencilSquareIcon,
  ArrowTopRightOnSquareIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/outline';
import { useApplications } from './useApplications';
import ApplicationModal from './ApplicationModal';
import type { Application } from './applicationService';
import { STATUS_COLORS, STATUS_LABELS, ALL_STATUSES, type ApplicationStatus } from './types';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import StickyCard from '../../components/ui/StickyCard';

const Applications: React.FC = () => {
  const {
    applications,
    loading,
    totalElements,
    totalPages,
    page,
    statusFilter,
    sortBy,
    sortDir,
    createApplication,
    updateApplication,
    deleteApplication,
    setPage,
    setStatusFilter,
    handleSort,
  } = useApplications();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<Application | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = applications.filter((app) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      app.companyName.toLowerCase().includes(q) ||
      app.role.toLowerCase().includes(q)
    );
  });

  const openCreate = () => {
    setEditingApp(null);
    setIsModalOpen(true);
  };

  const openEdit = (app: Application) => {
    setEditingApp(app);
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (payload: Parameters<typeof createApplication>[0]) => {
    if (editingApp) {
      await updateApplication(editingApp.id, payload);
    } else {
      await createApplication(payload);
    }
  };

  const handleDelete = async (id: string) => {
    if (deletingId === id) {
      await deleteApplication(id);
      setDeletingId(null);
    } else {
      setDeletingId(id);
      setTimeout(() => setDeletingId(null), 3000);
    }
  };

  const SortIcon = ({ field }: { field: string }) => {
    if (sortBy !== field) return <ChevronUpDownIcon className="w-3.5 h-3.5 text-ink-muted" />;
    return sortDir === 'asc'
      ? <ChevronUpIcon className="w-3.5 h-3.5 text-primary" />
      : <ChevronDownIcon className="w-3.5 h-3.5 text-primary" />;
  };

  return (
    <div className="space-y-5">
      {/* ── Page header ── */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="font-hand text-xl text-primary leading-none">every opportunity</span>
          <h2 className="text-xl font-bold text-ink">Applications</h2>
          <p className="text-sm text-ink-muted mt-0.5">
            {totalElements} application{totalElements !== 1 ? 's' : ''} tracked
          </p>
        </div>
        <Button onClick={openCreate}>
          <PlusIcon className="w-4 h-4" />
          Add Application
        </Button>
      </div>

      {/* ── Filters + Search ── */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search company or role…"
            aria-label="Search company or role"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-border bg-surface text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-primary-ring focus:border-primary transition-colors"
          />
        </div>

        {/* Status filter chips */}
        <div className="flex items-center gap-2 flex-wrap">
          <FunnelIcon className="w-4 h-4 text-ink-muted shrink-0" />
          <button
            type="button"
            onClick={() => { setStatusFilter(undefined); setPage(0); }}
            className={`px-3 py-1 text-xs font-semibold rounded-full border transition-colors cursor-pointer ${
              statusFilter === undefined
                ? 'bg-primary text-white border-primary'
                : 'bg-surface border-border text-ink-muted hover:border-primary hover:text-primary'
            }`}
          >
            All
          </button>
          {ALL_STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => { setStatusFilter(s as ApplicationStatus); setPage(0); }}
              className={`px-3 py-1 text-xs font-semibold rounded-full border transition-colors cursor-pointer ${
                statusFilter === s
                  ? STATUS_COLORS[s].badge
                  : 'bg-surface border-border text-ink-muted hover:bg-primary-soft hover:text-ink'
              }`}
            >
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      {/* ── Mobile Sticky-Note Cards (< md) ── */}
      <div className="grid grid-cols-1 gap-4 md:hidden pt-1">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-shimmer h-36 rounded-xl border border-border" />
          ))
        ) : filtered.length === 0 ? (
          <div className="surface-card text-center py-12 px-4 text-ink-muted text-sm">
            {searchQuery || statusFilter
              ? 'No applications match your filters.'
              : 'No applications yet. Click "Add Application" to get started!'}
          </div>
        ) : (
          filtered.map((app, idx) => (
            <StickyCard key={app.id} index={idx} tape tilt={false} className="p-4 pt-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink truncate">{app.companyName}</p>
                  <p className="text-xs text-ink-muted truncate mt-0.5">{app.role}</p>
                </div>
                <StatusBadge
                  label={STATUS_LABELS[app.status]}
                  badgeClassName={STATUS_COLORS[app.status].badge}
                  dotColor={STATUS_COLORS[app.status].dot}
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-ink-muted pt-1 border-t border-border/70">
                <div>
                  <span className="block text-[11px] font-medium opacity-80">Applied</span>
                  <span className="text-ink font-medium">{app.applicationDate}</span>
                </div>
                <div>
                  <span className="block text-[11px] font-medium opacity-80">Next Action</span>
                  <span className={app.nextActionDate ? 'text-status-interview-text font-semibold' : 'text-ink-muted'}>
                    {app.nextActionDate ?? '—'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-ink-muted">{app.source ?? 'Direct'}</span>
                <div className="flex items-center gap-1">
                  {app.jobUrl && (
                    <a
                      href={app.jobUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg bg-surface/80 text-ink-muted hover:text-primary border border-border transition-colors"
                      title="Open job posting"
                      aria-label={`Open job posting for ${app.companyName}`}
                    >
                      <ArrowTopRightOnSquareIcon className="w-4 h-4" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => openEdit(app)}
                    className="p-1.5 rounded-lg bg-surface/80 text-ink-muted hover:text-primary border border-border transition-colors cursor-pointer"
                    title="Edit"
                    aria-label={`Edit ${app.companyName}`}
                  >
                    <PencilSquareIcon className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(app.id)}
                    className={`p-1.5 rounded-lg border transition-colors text-xs font-semibold cursor-pointer ${
                      deletingId === app.id
                        ? 'bg-status-rejected-bg text-status-rejected-text border-status-rejected-border px-2'
                        : 'bg-surface/80 text-ink-muted border-border hover:text-status-rejected-text hover:bg-status-rejected-bg'
                    }`}
                    title={deletingId === app.id ? 'Click again to confirm' : 'Delete'}
                    aria-label={`Delete ${app.companyName}`}
                  >
                    {deletingId === app.id ? 'Confirm?' : <TrashIcon className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </StickyCard>
          ))
        )}
      </div>

      {/* ── Desktop Table (md+) — Straight & easy to read with pastel header ── */}
      <div className="hidden md:block surface-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-primary-soft border-b border-border">
              <tr>
                {[
                  { label: 'Company',  field: 'companyName' },
                  { label: 'Role',     field: 'role' },
                  { label: 'Status',   field: 'status' },
                  { label: 'Source',   field: 'source' },
                  { label: 'Applied',  field: 'applicationDate' },
                  { label: 'Next',     field: 'nextActionDate' },
                ].map((col) => (
                  <th
                    key={col.field}
                    onClick={() => handleSort(col.field)}
                    className="text-left px-4 py-3 text-xs font-semibold text-ink cursor-pointer hover:text-primary select-none whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {col.label}
                      <SortIcon field={col.field} />
                    </span>
                  </th>
                ))}
                <th className="text-right px-4 py-3 text-xs font-semibold text-ink">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-border/60">
                    {Array.from({ length: 7 }).map((__, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="animate-shimmer h-4 rounded-md w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-16 text-ink-muted text-sm">
                    {searchQuery || statusFilter
                      ? 'No applications match your filters.'
                      : 'No applications yet. Click "Add Application" to get started!'}
                  </td>
                </tr>
              ) : (
                <AnimatePresence mode="popLayout">
                  {filtered.map((app, i) => (
                    <motion.tr
                      key={app.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: i * 0.02 }}
                      className="border-b border-border/60 last:border-b-0 hover:bg-primary-soft/50 transition-colors group"
                    >
                      <td className="px-4 py-3">
                        <span className="font-semibold text-ink">{app.companyName}</span>
                      </td>

                      <td className="px-4 py-3 text-ink-muted max-w-48 truncate">
                        {app.role}
                      </td>

                      <td className="px-4 py-3">
                        <StatusBadge
                          label={STATUS_LABELS[app.status]}
                          badgeClassName={STATUS_COLORS[app.status].badge}
                          dotColor={STATUS_COLORS[app.status].dot}
                        />
                      </td>

                      <td className="px-4 py-3 text-ink-muted text-xs">
                        {app.source ?? '—'}
                      </td>

                      <td className="px-4 py-3 text-ink-muted text-xs whitespace-nowrap tabular-nums">
                        {app.applicationDate}
                      </td>

                      <td className="px-4 py-3 text-xs whitespace-nowrap tabular-nums">
                        {app.nextActionDate ? (
                          <span className="text-status-interview-text bg-status-interview-bg border border-status-interview-border px-2 py-0.5 rounded-full font-semibold">
                            {app.nextActionDate}
                          </span>
                        ) : (
                          <span className="text-ink-muted">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                          {app.jobUrl && (
                            <a
                              href={app.jobUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg text-ink-muted hover:bg-primary-soft hover:text-primary transition-colors"
                              title="Open job posting"
                              aria-label={`Open job posting for ${app.companyName}`}
                            >
                              <ArrowTopRightOnSquareIcon className="w-4 h-4" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => openEdit(app)}
                            className="p-1.5 rounded-lg text-ink-muted hover:bg-primary-soft hover:text-primary transition-colors cursor-pointer"
                            title="Edit"
                            aria-label={`Edit ${app.companyName}`}
                          >
                            <PencilSquareIcon className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(app.id)}
                            className={`p-1.5 rounded-lg transition-colors text-xs font-semibold cursor-pointer ${
                              deletingId === app.id
                                ? 'bg-status-rejected-bg text-status-rejected-text border border-status-rejected-border px-2'
                                : 'text-ink-muted hover:bg-status-rejected-bg hover:text-status-rejected-text'
                            }`}
                            title={deletingId === app.id ? 'Click again to confirm' : 'Delete'}
                            aria-label={`Delete ${app.companyName}`}
                          >
                            {deletingId === app.id ? 'Confirm?' : <TrashIcon className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <div className="surface-card flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <p className="text-xs text-ink-muted">
            Page {page + 1} of {totalPages} · {totalElements} total
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              aria-label="Previous page"
              className="p-1.5 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed text-ink-muted hover:bg-primary-soft hover:text-primary transition-colors cursor-pointer"
            >
              <ChevronLeftIcon className="w-4 h-4" />
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPage(i)}
                className={`w-7 h-7 text-xs rounded-lg transition-colors font-semibold cursor-pointer ${
                  page === i
                    ? 'bg-primary text-white'
                    : 'text-ink-muted hover:bg-primary-soft hover:text-primary'
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page === totalPages - 1}
              aria-label="Next page"
              className="p-1.5 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed text-ink-muted hover:bg-primary-soft hover:text-primary transition-colors cursor-pointer"
            >
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── Create/Edit Modal ── */}
      <ApplicationModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingApp(null); }}
        onSubmit={handleModalSubmit}
        editingApplication={editingApp}
      />
    </div>
  );
};

export default Applications;

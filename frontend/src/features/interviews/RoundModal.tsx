import React, { useEffect, useState } from 'react';
import type { InterviewRound, CreateRoundPayload } from './types';
import {
  ALL_ROUND_TYPES,
  ALL_OUTCOMES,
  ROUND_TYPE_LABELS,
  OUTCOME_CONFIG,
} from './types';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';

interface RoundModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateRoundPayload) => Promise<boolean>;
  initial?: InterviewRound | null;
  defaultRoundNumber?: number;
}

const emptyForm = (): CreateRoundPayload => ({
  roundNumber: 1,
  type: 'TECHNICAL',
  outcome: 'PENDING',
  scheduledAt: '',
  durationMinutes: undefined,
  interviewer: '',
  platform: '',
  notes: '',
});

const RoundModal: React.FC<RoundModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initial,
  defaultRoundNumber = 1,
}) => {
  const [form, setForm] = useState<CreateRoundPayload>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof CreateRoundPayload, string>>>({});

  useEffect(() => {
    if (!isOpen) return;
    if (initial) {
      setForm({
        roundNumber:     initial.roundNumber,
        type:            initial.type,
        outcome:         initial.outcome,
        scheduledAt:     initial.scheduledAt ? initial.scheduledAt.slice(0, 16) : '',
        durationMinutes: initial.durationMinutes,
        interviewer:     initial.interviewer ?? '',
        platform:        initial.platform ?? '',
        notes:           initial.notes ?? '',
      });
    } else {
      setForm({ ...emptyForm(), roundNumber: defaultRoundNumber });
    }
    setErrors({});
  }, [isOpen, initial, defaultRoundNumber]);

  const set = <K extends keyof CreateRoundPayload>(key: K, val: CreateRoundPayload[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  const validate = (): boolean => {
    const e: Partial<Record<keyof CreateRoundPayload, string>> = {};
    if (!form.roundNumber || form.roundNumber < 1) e.roundNumber = 'Must be ≥ 1';
    if (!form.type) e.type = 'Required';
    if (form.durationMinutes !== undefined && form.durationMinutes < 1)
      e.durationMinutes = 'Must be ≥ 1';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);

    const payload: CreateRoundPayload = {
      roundNumber:     form.roundNumber,
      type:            form.type,
      outcome:         form.outcome || 'PENDING',
      scheduledAt:     form.scheduledAt || undefined,
      durationMinutes: form.durationMinutes || undefined,
      interviewer:     form.interviewer || undefined,
      platform:        form.platform || undefined,
      notes:           form.notes || undefined,
    };

    const ok = await onSubmit(payload);
    setSaving(false);
    if (ok) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initial ? 'Edit Interview Round' : 'Add Interview Round'}
      subtitle="Keep track of your schedule, interviewer, and prep notes."
      size="md"
    >
      <form onSubmit={handleSubmit}>
        <div className="px-6 py-5 space-y-4 max-h-[68vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              type="number"
              min={1}
              label="Round Number *"
              value={form.roundNumber}
              onChange={(e) => set('roundNumber', parseInt(e.target.value) || 1)}
              error={errors.roundNumber}
            />
            <Select
              label="Round Type *"
              value={form.type}
              onChange={(e) => set('type', e.target.value as CreateRoundPayload['type'])}
              error={errors.type}
            >
              {ALL_ROUND_TYPES.map((t) => (
                <option key={t} value={t}>{ROUND_TYPE_LABELS[t]}</option>
              ))}
            </Select>
          </div>

          <Select
            label="Outcome"
            value={form.outcome}
            onChange={(e) => set('outcome', e.target.value as CreateRoundPayload['outcome'])}
          >
            {ALL_OUTCOMES.map((o) => (
              <option key={o} value={o}>{OUTCOME_CONFIG[o].label}</option>
            ))}
          </Select>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              type="datetime-local"
              label="Scheduled At"
              value={form.scheduledAt ?? ''}
              onChange={(e) => set('scheduledAt', e.target.value)}
            />
            <Input
              type="number"
              min={1}
              label="Duration (min)"
              placeholder="e.g. 60"
              value={form.durationMinutes ?? ''}
              onChange={(e) =>
                set('durationMinutes', e.target.value ? parseInt(e.target.value) : undefined)
              }
              error={errors.durationMinutes}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              type="text"
              label="Interviewer"
              placeholder="Priya Sharma"
              value={form.interviewer ?? ''}
              onChange={(e) => set('interviewer', e.target.value)}
            />
            <Input
              type="text"
              label="Platform"
              placeholder="Zoom, Google Meet…"
              value={form.platform ?? ''}
              onChange={(e) => set('platform', e.target.value)}
            />
          </div>

          <div>
            <Textarea
              rows={3}
              label="Notes / Prep Topics"
              placeholder="Topics covered, feedback received, prep reminders…"
              value={form.notes ?? ''}
              onChange={(e) => set('notes', e.target.value)}
              maxLength={2000}
            />
            <p className="text-xs text-ink-muted mt-1 text-right tabular-nums">
              {(form.notes ?? '').length}/2000
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border bg-primary-soft/50">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {initial ? 'Save Changes' : 'Add Round'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default RoundModal;

import { supabase } from '../../lib/supabase';
import type { InterviewRound, CreateRoundPayload, UpdateRoundPayload } from './types';

function mapRound(row: any): InterviewRound {
  return {
    roundId: row.round_id,
    roundNumber: row.round_number,
    type: row.type,
    outcome: row.outcome,
    scheduledAt: row.scheduled_at ?? undefined,
    durationMinutes: row.duration_minutes ?? undefined,
    interviewer: row.interviewer ?? undefined,
    platform: row.platform ?? undefined,
    notes: row.notes ?? undefined,
  };
}

function toIsoOrNull(val?: string): string | null {
  if (!val) return null;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export const interviewService = {
  getRounds: async (appId: string): Promise<InterviewRound[]> => {
    const { data, error } = await supabase
      .from('interview_rounds')
      .select('*')
      .eq('application_id', appId)
      .order('round_number', { ascending: true });

    if (error) throw error;
    return (data ?? []).map(mapRound);
  },

  addRound: async (appId: string, payload: CreateRoundPayload): Promise<InterviewRound> => {
    const { data, error } = await supabase
      .from('interview_rounds')
      .insert({
        application_id: appId,
        round_number: payload.roundNumber,
        type: payload.type,
        outcome: payload.outcome ?? 'PENDING',
        scheduled_at: toIsoOrNull(payload.scheduledAt),
        duration_minutes: payload.durationMinutes ?? null,
        interviewer: payload.interviewer ?? null,
        platform: payload.platform ?? null,
        notes: payload.notes ?? null,
      })
      .select('*')
      .single();

    if (error) throw error;
    return mapRound(data);
  },

  updateRound: async (
    appId: string,
    roundId: string,
    payload: UpdateRoundPayload
  ): Promise<InterviewRound> => {
    const patch: Record<string, unknown> = {};
    if (payload.roundNumber !== undefined)     patch.round_number = payload.roundNumber;
    if (payload.type !== undefined)            patch.type = payload.type;
    if (payload.outcome !== undefined)         patch.outcome = payload.outcome;
    if (payload.scheduledAt !== undefined)     patch.scheduled_at = toIsoOrNull(payload.scheduledAt);
    if (payload.durationMinutes !== undefined) patch.duration_minutes = payload.durationMinutes ?? null;
    if (payload.interviewer !== undefined)     patch.interviewer = payload.interviewer || null;
    if (payload.platform !== undefined)        patch.platform = payload.platform || null;
    if (payload.notes !== undefined)           patch.notes = payload.notes || null;

    const { data, error } = await supabase
      .from('interview_rounds')
      .update(patch)
      .eq('application_id', appId)
      .eq('round_id', roundId)
      .select('*')
      .single();

    if (error) throw error;
    return mapRound(data);
  },

  deleteRound: async (appId: string, roundId: string): Promise<void> => {
    const { error } = await supabase
      .from('interview_rounds')
      .delete()
      .eq('application_id', appId)
      .eq('round_id', roundId);

    if (error) throw error;
  },
};

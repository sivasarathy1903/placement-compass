import type { ApplicationStatus } from './types';
import { supabase } from '../../lib/supabase';

export interface Application {
  id: string;
  companyName: string;
  role: string;
  jobUrl?: string;
  status: ApplicationStatus;
  source?: string;
  applicationDate: string;
  nextActionDate?: string;
  notes?: string;
  ctcOffered?: string;
  createdAt: string;
  updatedAt: string;
  rounds?: any[];
}

export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface ApplicationSummary {
  totalApplications: number;
  applied: number;
  oa: number;
  interview: number;
  offer: number;
  rejected: number;
  withdrawn: number;
}

export interface CreateApplicationPayload {
  companyName: string;
  role: string;
  jobUrl?: string;
  status: ApplicationStatus;
  source?: string;
  applicationDate: string;
  nextActionDate?: string;
  notes?: string;
  ctcOffered?: string;
}

export type UpdateApplicationPayload = Partial<CreateApplicationPayload>;

const SORT_COLUMN_MAP: Record<string, string> = {
  companyName: 'company_name',
  role: 'role',
  status: 'status',
  source: 'source',
  applicationDate: 'application_date',
  nextActionDate: 'next_action_date',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

function mapRound(row: any) {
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

function mapApplication(row: any): Application {
  return {
    id: row.id,
    companyName: row.company_name,
    role: row.role,
    jobUrl: row.job_url ?? undefined,
    status: row.status as ApplicationStatus,
    source: row.source ?? undefined,
    applicationDate: row.application_date,
    nextActionDate: row.next_action_date ?? undefined,
    notes: row.notes ?? undefined,
    ctcOffered: row.ctc_offered ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    rounds: Array.isArray(row.interview_rounds)
      ? row.interview_rounds.map(mapRound).sort((a: any, b: any) => a.roundNumber - b.roundNumber)
      : [],
  };
}

export const applicationService = {
  getSummary: async (): Promise<ApplicationSummary> => {
    const { data, error } = await supabase
      .from('applications')
      .select('status');

    if (error) throw error;

    const summary: ApplicationSummary = {
      totalApplications: data.length,
      applied: 0,
      oa: 0,
      interview: 0,
      offer: 0,
      rejected: 0,
      withdrawn: 0,
    };

    data.forEach((row) => {
      switch (row.status as ApplicationStatus) {
        case 'APPLIED':   summary.applied++; break;
        case 'OA':        summary.oa++; break;
        case 'INTERVIEW': summary.interview++; break;
        case 'OFFER':     summary.offer++; break;
        case 'REJECTED':  summary.rejected++; break;
        case 'WITHDRAWN': summary.withdrawn++; break;
      }
    });

    return summary;
  },

  getAll: async (params?: {
    page?: number;
    size?: number;
    sortBy?: string;
    direction?: 'asc' | 'desc';
    status?: ApplicationStatus;
  }): Promise<PagedResponse<Application>> => {
    const page = params?.page ?? 0;
    const size = params?.size ?? 10;
    const sortColumn = SORT_COLUMN_MAP[params?.sortBy ?? 'createdAt'] ?? 'created_at';
    const ascending = params?.direction === 'asc';
    const from = page * size;
    const to = from + size - 1;

    let query = supabase
      .from('applications')
      .select('*, interview_rounds(*)', { count: 'exact' })
      .order(sortColumn, { ascending })
      .range(from, to);

    if (params?.status) {
      query = query.eq('status', params.status);
    }

    const { data, error, count } = await query;
    if (error) throw error;

    const totalElements = count ?? 0;
    return {
      content: (data ?? []).map(mapApplication),
      totalElements,
      totalPages: Math.ceil(totalElements / size),
      number: page,
      size,
    };
  },

  getById: async (id: string): Promise<Application> => {
    const { data, error } = await supabase
      .from('applications')
      .select('*, interview_rounds(*)')
      .eq('id', id)
      .single();

    if (error) throw error;
    return mapApplication(data);
  },

  create: async (payload: CreateApplicationPayload): Promise<Application> => {
    const { data, error } = await supabase
      .from('applications')
      .insert({
        company_name: payload.companyName,
        role: payload.role,
        job_url: payload.jobUrl ?? null,
        status: payload.status,
        source: payload.source ?? null,
        application_date: payload.applicationDate,
        next_action_date: payload.nextActionDate ?? null,
        notes: payload.notes ?? null,
        ctc_offered: payload.ctcOffered ?? null,
      })
      .select('*, interview_rounds(*)')
      .single();

    if (error) throw error;
    return mapApplication(data);
  },

  update: async (id: string, payload: UpdateApplicationPayload): Promise<Application> => {
    const patch: Record<string, unknown> = {};
    if (payload.companyName !== undefined)     patch.company_name = payload.companyName;
    if (payload.role !== undefined)            patch.role = payload.role;
    if (payload.jobUrl !== undefined)          patch.job_url = payload.jobUrl || null;
    if (payload.status !== undefined)          patch.status = payload.status;
    if (payload.source !== undefined)          patch.source = payload.source || null;
    if (payload.applicationDate !== undefined) patch.application_date = payload.applicationDate;
    if (payload.nextActionDate !== undefined)  patch.next_action_date = payload.nextActionDate || null;
    if (payload.notes !== undefined)           patch.notes = payload.notes || null;
    if (payload.ctcOffered !== undefined)      patch.ctc_offered = payload.ctcOffered || null;

    const { data, error } = await supabase
      .from('applications')
      .update(patch)
      .eq('id', id)
      .select('*, interview_rounds(*)')
      .single();

    if (error) throw error;
    return mapApplication(data);
  },

  delete: async (id: string): Promise<void> => {
    const { error } = await supabase
      .from('applications')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },
};

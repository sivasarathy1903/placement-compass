import { supabase } from '../../lib/supabase';
import type { Resume, UploadPayload } from './types';

const BUCKET = 'resumes';

function mapResume(row: any): Resume {
  return {
    id: row.id,
    originalFilename: row.original_filename,
    label: row.label,
    contentType: row.content_type,
    sizeBytes: Number(row.size_bytes),
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
  };
}

export const resumeService = {
  upload: async (
    payload: UploadPayload,
    onUploadProgress?: (progressEvent: { loaded: number; total: number }) => void
  ): Promise<Resume> => {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      throw new Error('You must be signed in to upload a resume.');
    }

    if (payload.file.size > 10 * 1024 * 1024) {
      throw Object.assign(new Error('File size exceeds 10 MB limit.'), {
        response: { status: 413 },
      });
    }

    const safeName = payload.file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${user.id}/${Date.now()}-${safeName}`;

    onUploadProgress?.({ loaded: Math.round(payload.file.size * 0.2), total: payload.file.size });

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, payload.file, {
        contentType: payload.file.type,
        upsert: false,
      });

    if (uploadError) throw uploadError;

    onUploadProgress?.({ loaded: Math.round(payload.file.size * 0.8), total: payload.file.size });

    const { count } = await supabase
      .from('resumes')
      .select('id', { count: 'exact', head: true });

    const isFirstResume = (count ?? 0) === 0;
    const label = payload.label?.trim() || payload.file.name.replace(/\.[^/.]+$/, '');

    const { data, error: insertError } = await supabase
      .from('resumes')
      .insert({
        label,
        original_filename: payload.file.name,
        storage_path: storagePath,
        content_type: payload.file.type,
        size_bytes: payload.file.size,
        is_active: isFirstResume,
      })
      .select('*')
      .single();

    if (insertError) {
      // Clean up orphaned file if metadata insert fails
      await supabase.storage.from(BUCKET).remove([storagePath]);
      throw insertError;
    }

    onUploadProgress?.({ loaded: payload.file.size, total: payload.file.size });
    return mapResume(data);
  },

  list: async (): Promise<Resume[]> => {
    const { data, error } = await supabase
      .from('resumes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data ?? []).map(mapResume);
  },

  download: async (id: string, filename: string): Promise<void> => {
    const { data: row, error: metaError } = await supabase
      .from('resumes')
      .select('storage_path')
      .eq('id', id)
      .single();

    if (metaError) throw metaError;

    const { data: blob, error: downloadError } = await supabase.storage
      .from(BUCKET)
      .download(row.storage_path);

    if (downloadError) throw downloadError;

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  setActive: async (id: string): Promise<Resume> => {
    const { data, error } = await supabase.rpc('set_active_resume', { target_id: id });
    if (error) throw error;
    return mapResume(data);
  },

  delete: async (id: string): Promise<void> => {
    const { data: row, error: metaError } = await supabase
      .from('resumes')
      .select('storage_path')
      .eq('id', id)
      .single();

    if (metaError) throw metaError;

    const { error: deleteError } = await supabase
      .from('resumes')
      .delete()
      .eq('id', id);

    if (deleteError) throw deleteError;

    await supabase.storage.from(BUCKET).remove([row.storage_path]);
  },
};

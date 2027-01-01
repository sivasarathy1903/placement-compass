import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CloudArrowUpIcon,
  DocumentIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ArrowDownTrayIcon,
  TrashIcon,
  DocumentDuplicateIcon,
} from '@heroicons/react/24/outline';
import { useResumes } from './useResumes';
import StickyCard from '../../components/ui/StickyCard';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import StatusBadge from '../../components/ui/StatusBadge';

const ResumeManager: React.FC = () => {
  const {
    resumes,
    loading,
    uploading,
    uploadProgress,
    fetchResumes,
    uploadResume,
    setActive,
    deleteResume,
    downloadResume,
  } = useResumes();

  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [label, setLabel] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    const validTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!validTypes.includes(file.type)) {
      alert('Only PDF and Word documents are allowed.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('File size exceeds 10 MB limit.');
      return;
    }
    setSelectedFile(file);
    if (!label) {
      setLabel(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    const success = await uploadResume({ file: selectedFile, label });
    if (success) {
      setSelectedFile(null);
      setLabel('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const cancelSelection = () => {
    setSelectedFile(null);
    setLabel('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this resume?')) {
      deleteResume(id);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <span className="font-hand text-xl text-primary leading-none">version stack</span>
        <h1 className="text-xl sm:text-2xl font-bold text-ink">Resume Manager</h1>
        <p className="text-sm text-ink-muted mt-0.5">
          Upload, manage, and select your active resumes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Left Column: Upload Zone (straight clean form card) */}
        <div className="lg:col-span-1">
          <div className="surface-card overflow-hidden">
            <div className="px-5 py-4 bg-primary-soft border-b border-border">
              <h2 className="text-sm font-bold text-ink">Upload New Version</h2>
            </div>

            <div className="p-5">
              {!selectedFile ? (
                <div
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
                    dragActive
                      ? 'border-primary bg-note-pink/50'
                      : 'border-border hover:border-primary hover:bg-primary-soft/50'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleChange}
                  />
                  <CloudArrowUpIcon className="w-10 h-10 mx-auto text-primary mb-3" />
                  <p className="text-sm font-semibold text-ink">Click or drag file here</p>
                  <p className="text-xs text-ink-muted mt-1">PDF or DOCX (max 10MB)</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3.5 bg-primary-soft rounded-xl border border-border">
                    <DocumentIcon className="w-8 h-8 text-primary shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink truncate">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-ink-muted">{formatSize(selectedFile.size)}</p>
                    </div>
                  </div>

                  <Input
                    type="text"
                    label="Version Label (Optional)"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="e.g. SDE Intern - 2025"
                  />

                  {uploading ? (
                    <div className="space-y-2">
                      <div className="h-2.5 w-full bg-primary-soft rounded-full overflow-hidden border border-border">
                        <motion.div
                          className="h-full bg-primary"
                          initial={{ width: 0 }}
                          animate={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                      <p className="text-xs text-center font-medium text-ink-muted">
                        Uploading {uploadProgress}%...
                      </p>
                    </div>
                  ) : (
                    <div className="flex gap-3">
                      <Button variant="secondary" onClick={cancelSelection} className="flex-1">
                        Cancel
                      </Button>
                      <Button onClick={handleUpload} className="flex-1">
                        Upload
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Sticky-Note Version History */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-ink">Version History</h2>
            <span className="text-xs font-semibold text-ink-muted bg-surface border border-border px-2.5 py-1 rounded-full">
              {resumes.length} total
            </span>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-24 rounded-xl animate-shimmer border border-border" />
              ))}
            </div>
          ) : resumes.length === 0 ? (
            <div className="surface-card text-center py-16 px-4 border-dashed">
              <DocumentDuplicateIcon className="w-12 h-12 text-primary/60 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-ink">No resumes uploaded</h3>
              <p className="text-xs text-ink-muted mt-1">
                Upload your first resume version on the left.
              </p>
            </div>
          ) : (
            <motion.div
              className="space-y-5 pt-2"
              initial="hidden"
              animate="visible"
              variants={{
                visible: { transition: { staggerChildren: 0.05 } },
              }}
            >
              <AnimatePresence>
                {resumes.map((resume, idx) => (
                  <motion.div
                    key={resume.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                  >
                    <StickyCard
                      index={idx}
                      tone={resume.isActive ? 'white' : undefined}
                      tape
                      tilt
                      className="p-5 pt-6"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className="flex-1 flex items-start gap-3.5 min-w-0">
                          <div
                            className={`p-3 rounded-xl shrink-0 border ${
                              resume.isActive
                                ? 'bg-note-pink text-primary border-primary/30'
                                : 'bg-surface/85 text-ink-muted border-border'
                            }`}
                          >
                            <DocumentTextIcon className="w-6 h-6" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <h3 className="text-sm font-bold text-ink truncate">
                                {resume.label}
                              </h3>
                              {resume.isActive && (
                                <StatusBadge
                                  label="Active"
                                  badgeClassName="bg-status-offer-bg text-status-offer-text border-status-offer-border"
                                  icon={<CheckCircleIcon className="w-3.5 h-3.5" />}
                                />
                              )}
                            </div>
                            <p
                              className="text-xs text-ink-muted truncate mb-1.5"
                              title={resume.originalFilename}
                            >
                              {resume.originalFilename}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-muted font-medium uppercase tracking-wide">
                              <span>{formatDate(resume.createdAt)}</span>
                              <span aria-hidden="true">•</span>
                              <span>{formatSize(resume.sizeBytes)}</span>
                              <span aria-hidden="true">•</span>
                              <span>{resume.contentType.includes('pdf') ? 'PDF' : 'Word'}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 sm:ml-2">
                          <button
                            type="button"
                            onClick={() => downloadResume(resume.id, resume.originalFilename)}
                            className="p-2 rounded-xl bg-surface/85 border border-border text-ink-muted hover:text-primary hover:border-primary transition-colors cursor-pointer"
                            title="Download"
                            aria-label={`Download ${resume.label}`}
                          >
                            <ArrowDownTrayIcon className="w-4 h-4" />
                          </button>

                          {!resume.isActive && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => setActive(resume.id)}
                            >
                              Set Active
                            </Button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDelete(resume.id)}
                            disabled={resume.isActive}
                            className={`p-2 rounded-xl border transition-colors ${
                              resume.isActive
                                ? 'bg-surface/60 border-border text-ink-muted/40 cursor-not-allowed'
                                : 'bg-surface/85 border-border text-ink-muted hover:text-status-rejected-text hover:bg-status-rejected-bg hover:border-status-rejected-border cursor-pointer'
                            }`}
                            title={resume.isActive ? 'Cannot delete active resume' : 'Delete'}
                            aria-label={`Delete ${resume.label}`}
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </StickyCard>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeManager;

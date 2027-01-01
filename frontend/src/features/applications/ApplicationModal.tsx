import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod/v4';
import type { Application, CreateApplicationPayload } from './applicationService';
import { ALL_STATUSES, STATUS_LABELS } from './types';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';

const applicationSchema = z.object({
  companyName:     z.string().min(1, 'Company name is required').max(150),
  role:            z.string().min(1, 'Role is required').max(200),
  jobUrl:          z.string().max(500).optional().or(z.literal('')),
  status:          z.enum(['APPLIED', 'OA', 'INTERVIEW', 'OFFER', 'REJECTED', 'WITHDRAWN']),
  source:          z.string().max(100).optional().or(z.literal('')),
  applicationDate: z.string().min(1, 'Application date is required'),
  nextActionDate:  z.string().optional().or(z.literal('')),
  notes:           z.string().max(2000).optional().or(z.literal('')),
  ctcOffered:      z.string().max(100).optional().or(z.literal('')),
});

type FormValues = z.infer<typeof applicationSchema>;

interface ApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateApplicationPayload) => Promise<unknown>;
  editingApplication?: Application | null;
}

const ApplicationModal: React.FC<ApplicationModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingApplication,
}) => {
  const isEditing = !!editingApplication;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      companyName: '',
      role: '',
      jobUrl: '',
      status: 'APPLIED',
      source: '',
      applicationDate: new Date().toISOString().split('T')[0],
      nextActionDate: '',
      notes: '',
      ctcOffered: '',
    },
  });

  useEffect(() => {
    if (editingApplication) {
      reset({
        companyName:     editingApplication.companyName,
        role:            editingApplication.role,
        jobUrl:          editingApplication.jobUrl ?? '',
        status:          editingApplication.status,
        source:          editingApplication.source ?? '',
        applicationDate: editingApplication.applicationDate,
        nextActionDate:  editingApplication.nextActionDate ?? '',
        notes:           editingApplication.notes ?? '',
        ctcOffered:      editingApplication.ctcOffered ?? '',
      });
    } else {
      reset({
        companyName: '',
        role: '',
        jobUrl: '',
        status: 'APPLIED',
        source: '',
        applicationDate: new Date().toISOString().split('T')[0],
        nextActionDate: '',
        notes: '',
        ctcOffered: '',
      });
    }
  }, [editingApplication, reset]);

  const handleFormSubmit = async (values: FormValues) => {
    const payload: CreateApplicationPayload = {
      companyName:     values.companyName,
      role:            values.role,
      status:          values.status,
      applicationDate: values.applicationDate,
      jobUrl:          values.jobUrl || undefined,
      source:          values.source || undefined,
      nextActionDate:  values.nextActionDate || undefined,
      notes:           values.notes || undefined,
      ctcOffered:      values.ctcOffered || undefined,
    };
    await onSubmit(payload);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Application' : 'Add Application'}
      subtitle={isEditing ? 'Update the application details below.' : 'Track a new placement opportunity.'}
      size="lg"
    >
      <form
        onSubmit={handleSubmit(handleFormSubmit)}
        className="px-6 py-5 space-y-4 max-h-[75vh] overflow-y-auto"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Company Name *"
            placeholder="e.g. Google"
            error={errors.companyName?.message}
            {...register('companyName')}
          />
          <Input
            label="Role / Job Title *"
            placeholder="e.g. Software Engineer Intern"
            error={errors.role?.message}
            {...register('role')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select label="Status *" error={errors.status?.message} {...register('status')}>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </Select>
          <Input
            label="Source"
            placeholder="LinkedIn, Campus, Referral…"
            error={errors.source?.message}
            {...register('source')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            type="date"
            label="Application Date *"
            error={errors.applicationDate?.message}
            {...register('applicationDate')}
          />
          <Input
            type="date"
            label="Next Action Date"
            error={errors.nextActionDate?.message}
            {...register('nextActionDate')}
          />
        </div>

        <Input
          type="url"
          label="Job URL"
          placeholder="https://careers.google.com/..."
          error={errors.jobUrl?.message}
          {...register('jobUrl')}
        />

        <Input
          label="CTC / Package (if offer)"
          placeholder="e.g. ₹12 LPA or $90,000/yr"
          error={errors.ctcOffered?.message}
          {...register('ctcOffered')}
        />

        <Textarea
          rows={3}
          label="Notes"
          placeholder="Recruiter contact, prep notes, interview rounds…"
          error={errors.notes?.message}
          {...register('notes')}
        />

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Add Application'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ApplicationModal;

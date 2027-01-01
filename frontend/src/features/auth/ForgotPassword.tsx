import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { EnvelopeIcon } from '@heroicons/react/24/outline';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { supabase } from '../../lib/supabase';

const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
});

type ForgotFormValues = z.infer<typeof forgotPasswordSchema>;

const ForgotPassword: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data: ForgotFormValues) => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setSubmitted(true);
      toast.success('Recovery link sent if email exists!');
    } catch {
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
    >
      <div className="text-center mb-6">
        <h2 className="text-lg font-bold text-ink">Recover Password</h2>
        <p className="text-xs text-ink-muted mt-1">
          Receive a link to reset your account credentials
        </p>
      </div>

      {!submitted ? (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            id="email"
            type="email"
            label="Email Address"
            placeholder="alex@university.edu"
            error={errors.email?.message}
            {...register('email')}
          />

          <Button type="submit" loading={isSubmitting} fullWidth>
            Send Recovery Link
          </Button>
        </form>
      ) : (
        <div className="text-center py-4 space-y-3">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-note-pink border border-border flex items-center justify-center text-primary">
            <EnvelopeIcon className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-ink">Check your inbox</p>
          <p className="text-xs text-ink-muted">
            We have sent you a recovery link to reset your password if an account exists for that email.
          </p>
        </div>
      )}

      <div className="mt-6 text-center text-xs text-ink-muted">
        Remember your details?{' '}
        <Link
          to="/login"
          className="font-semibold text-primary hover:text-primary-hover transition-colors"
        >
          Sign in
        </Link>
      </div>
    </motion.div>
  );
};

export default ForgotPassword;

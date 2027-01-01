import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsSubmitting(true);
    try {
      await login(data.email, data.password);
      toast.success('Successfully logged in!', {
        id: 'login-success',
      });
      navigate('/dashboard');
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || 'Authentication failed. Please check your credentials.';
      toast.error(errorMessage);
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
        <h2 className="text-lg font-bold text-ink">Welcome back</h2>
        <p className="text-xs text-ink-muted mt-1">
          Enter your credentials to access your placement board
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          id="email"
          type="email"
          label="Email Address"
          placeholder="name@university.edu"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          id="password"
          type="password"
          label="Password"
          labelRight={
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-primary hover:text-primary-hover transition-colors"
            >
              Forgot password?
            </Link>
          }
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />

        {/* Remember Me Checkbox */}
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              {...register('rememberMe')}
              className="h-4 w-4 rounded border-border accent-primary focus:ring-primary-ring"
            />
            <span className="text-xs text-ink-muted">Remember me</span>
          </label>
        </div>

        <Button type="submit" loading={isSubmitting} fullWidth>
          Sign In
        </Button>
      </form>

      <div className="mt-6 text-center text-xs text-ink-muted">
        New to Placement Compass?{' '}
        <Link
          to="/register"
          className="font-semibold text-primary hover:text-primary-hover transition-colors"
        >
          Create account
        </Link>
      </div>
    </motion.div>
  );
};

export default Login;

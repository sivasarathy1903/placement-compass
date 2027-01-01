import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AuthLayout: React.FC = () => {
  const { isAuthenticated } = useAuth();

  // If already authenticated, skip authentication views and redirect directly to dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-hidden paper-canvas px-4 sm:px-6 py-10 sm:py-12">
      {/* Decorative pastel sticky-note corners (hidden on very small screens) */}
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute -top-6 -left-6 w-36 h-36 rounded-2xl bg-note-pink border border-border rotate-[-8deg] opacity-70"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute -bottom-8 -right-4 w-44 h-44 rounded-2xl bg-note-lilac border border-border rotate-[7deg] opacity-70"
      />
      <div
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute top-24 right-16 w-24 h-24 rounded-xl bg-note-peach-rose border border-border rotate-[4deg] opacity-80"
      />

      <div className="relative mx-auto w-full max-w-[430px]">
        {/* Branding header */}
        <div className="flex flex-col items-center mb-7">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white shadow-sm">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
            </svg>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink">
            Placement Compass
          </h1>
          <p className="mt-0.5 font-hand text-xl text-primary text-center">
            Track every application. Never miss a note.
          </p>
        </div>

        {/* Straight, readable form card */}
        <div className="surface-card px-6 sm:px-8 py-8 sm:py-9 relative">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;

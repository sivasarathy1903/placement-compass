import React, { useState, useEffect, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { BellIcon, Bars3Icon } from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import { applicationService } from '../features/applications/applicationService';
import toast from 'react-hot-toast';

/**
 * DashboardLayout — the persistent shell wrapping all protected feature pages.
 */
const DashboardLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const hasNotified = useRef(false);

  useEffect(() => {
    if (!hasNotified.current) {
      hasNotified.current = true;
      applicationService
        .getAll({ size: 100 })
        .then((pages) => {
          const now = new Date();
          const threeDaysFromNow = new Date();
          threeDaysFromNow.setDate(now.getDate() + 3);

          let upcomingCount = 0;
          pages.content.forEach((app) => {
            if (app.nextActionDate) {
              const deadline = new Date(app.nextActionDate);
              if (deadline >= now && deadline <= threeDaysFromNow) {
                upcomingCount++;
                setTimeout(() => {
                  toast(`Upcoming Deadline: ${app.companyName} - ${app.role}`, {
                    icon: '📅',
                    duration: 5000,
                  });
                }, upcomingCount * 1000);
              }
            }
          });
        })
        .catch(console.error);
    }
  }, []);

  const initials = user?.email?.slice(0, 2).toUpperCase() ?? 'PC';

  return (
    <div className="flex h-screen paper-canvas overflow-hidden">
      {/* ── Sidebar (desktop + mobile drawer) ── */}
      <Sidebar mobileOpen={mobileMenuOpen} onMobileClose={() => setMobileMenuOpen(false)} />

      {/* ── Main Column ── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top Header Bar */}
        <header className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-surface border-b border-border shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-2 rounded-xl text-ink-muted hover:text-primary hover:bg-primary-soft transition-colors cursor-pointer shrink-0"
            >
              <Bars3Icon className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="font-hand text-lg text-primary leading-none">welcome back!</p>
              <h1 className="text-sm sm:text-base font-semibold text-ink truncate">
                {user?.email ?? 'Student'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Notification bell */}
            <button
              type="button"
              aria-label="Notifications"
              className="relative p-2 rounded-xl text-ink-muted hover:text-primary hover:bg-primary-soft transition-colors cursor-pointer"
            >
              <BellIcon className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full" />
            </button>

            {/* User avatar */}
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold shadow-sm">
              {initials}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

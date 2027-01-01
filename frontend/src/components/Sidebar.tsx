import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Squares2X2Icon,
  BriefcaseIcon,
  CalendarDaysIcon,
  ChartBarIcon,
  DocumentTextIcon,
  ArrowRightStartOnRectangleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CalendarIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { label: 'Dashboard',    to: '/dashboard',    icon: <Squares2X2Icon className="w-5 h-5" /> },
  { label: 'Applications', to: '/applications', icon: <BriefcaseIcon className="w-5 h-5" /> },
  { label: 'Interviews',   to: '/interviews',   icon: <CalendarDaysIcon className="w-5 h-5" /> },
  { label: 'Resumes',      to: '/resumes',      icon: <DocumentTextIcon className="w-5 h-5" /> },
  { label: 'Calendar',     to: '/calendar',     icon: <CalendarIcon className="w-5 h-5" /> },
  { label: 'Analytics',    to: '/analytics',    icon: <ChartBarIcon className="w-5 h-5" /> },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ mobileOpen = false, onMobileClose }) => {
  const [collapsed, setCollapsed] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    onMobileClose?.();
    navigate('/login');
  };

  const renderBrand = (showLabel: boolean) => (
    <div className="flex items-center justify-between gap-3 px-4 py-5 border-b border-border">
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-primary text-white shrink-0 shadow-sm">
          <svg
            width="18"
            height="18"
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
        {showLabel && (
          <div className="min-w-0">
            <span className="block text-sm font-bold text-ink tracking-tight leading-tight">
              Placement Compass
            </span>
            <span className="block font-hand text-base text-primary leading-none mt-0.5">
              your sticky board
            </span>
          </div>
        )}
      </div>
      {onMobileClose && (
        <button
          type="button"
          onClick={onMobileClose}
          aria-label="Close navigation menu"
          className="md:hidden p-1.5 rounded-lg text-ink-muted hover:text-primary hover:bg-primary-soft transition-colors cursor-pointer"
        >
          <XMarkIcon className="w-5 h-5" />
        </button>
      )}
    </div>
  );

  const renderNav = (isCollapsed: boolean, closeOnClick = false) => (
    <>
      <nav className="flex-1 flex flex-col gap-1 p-3 overflow-y-auto" aria-label="Main navigation">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/dashboard'}
            onClick={closeOnClick ? onMobileClose : undefined}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            title={isCollapsed ? item.label : undefined}
          >
            <span className="shrink-0">{item.icon}</span>
            {!isCollapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-border">
        <button
          type="button"
          onClick={handleLogout}
          title={isCollapsed ? 'Logout' : undefined}
          className="sidebar-link w-full hover:bg-status-rejected-bg hover:text-status-rejected-text transition-colors cursor-pointer"
        >
          <span className="shrink-0">
            <ArrowRightStartOnRectangleIcon className="w-5 h-5" />
          </span>
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 76 : 244 }}
        transition={{ duration: 0.22, ease: 'easeInOut' }}
        className="relative hidden md:flex flex-col h-screen bg-surface border-r border-border shrink-0 overflow-visible"
      >
        <div className="flex flex-col h-full overflow-hidden">
          {renderBrand(!collapsed)}
          {renderNav(collapsed)}
        </div>

        {/* Collapse Toggle Button */}
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="absolute top-[74px] -right-3 z-10 w-6 h-6 flex items-center justify-center rounded-full bg-surface border border-border shadow-sm text-ink-muted hover:text-primary hover:bg-primary-soft transition-colors cursor-pointer"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRightIcon className="w-3.5 h-3.5" /> : <ChevronLeftIcon className="w-3.5 h-3.5" />}
        </button>
      </motion.aside>

      {/* Mobile drawer sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onMobileClose}
              className="fixed inset-0 bg-ink/35 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="relative z-10 flex flex-col w-64 max-w-[82vw] h-full bg-surface border-r border-border shadow-xl"
            >
              {renderBrand(true)}
              {renderNav(false, true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;

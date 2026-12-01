import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  FileWarning,
  Home,
  LayoutDashboard,
  Map,
  Navigation,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from './BrandLogo';

export function Sidebar({ isMobileOpen, onCloseMobile }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { isAdmin, isAuthenticated } = useAuth();

  const navItems = [
    { label: 'Overview', to: '/', icon: Home, end: true },
    { label: 'Explore Map', to: '/map', icon: Map, end: true },
    { label: 'Find Accessible Route', to: '/route', icon: Navigation, end: true },
    { label: 'Report a Barrier', to: '/report', icon: FileWarning, end: true },
    { label: 'My Reports', to: '/reports', icon: Compass, end: true },
    { label: 'My Profile', to: '/profile', icon: User, end: true },
  ];

  if (isAdmin) {
    navItems.push({
      label: 'Admin Dashboard',
      to: '/admin',
      icon: LayoutDashboard,
      end: true,
    });
  }

  const renderLinks = (collapsed) => (
    <nav aria-label="Main navigation" className="flex-1 space-y-1 px-3 py-4">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onCloseMobile}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              `flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-navy-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-navy-900'
              } ${collapsed ? 'justify-center px-2' : ''}`
            }
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:shrink-0 border-r border-slate-200 bg-white transition-all duration-200 ${
          isCollapsed ? 'lg:w-20' : 'lg:w-64'
        }`}
      >
        <div
          className={`flex h-16 items-center border-b border-slate-200 px-4 ${
            isCollapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <BrandLogo compact={isCollapsed} />
          {!isCollapsed && (
            <button
              type="button"
              onClick={() => setIsCollapsed(true)}
              aria-label="Collapse sidebar"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {isCollapsed && (
          <div className="flex justify-center border-b border-slate-100 py-2">
            <button
              type="button"
              onClick={() => setIsCollapsed(false)}
              aria-label="Expand sidebar"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}

        {renderLinks(isCollapsed)}

        {!isCollapsed && (
          <div className="border-t border-slate-200 p-4">
            <div className="rounded-xl bg-navy-50 p-3.5 border border-sky-100">
              <div className="flex items-center gap-2 text-xs font-semibold text-navy-900">
                <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                <span>MNNIT Allahabad Pilot</span>
              </div>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                {isAuthenticated
                  ? 'Your saved mobility profile automatically pre-fills route options.'
                  : 'Sign in to save accessibility preferences and submit barrier reports.'}
              </p>
              {!isAuthenticated && (
                <Link
                  to="/login"
                  className="mt-2.5 inline-flex min-h-[36px] items-center text-xs font-semibold text-navy-800 hover:underline"
                >
                  Sign in to account &rarr;
                </Link>
              )}
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
              <BrandLogo />
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {renderLinks(false)}
          </div>
        </div>
      )}
    </>
  );
}

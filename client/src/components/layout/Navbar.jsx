import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Shield,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { USE_MOCKS } from '../../api/config';
import { useReports } from '../../hooks/useReports';
import { formatDate, getCategoryLabel } from '../../utils/formatters';

export function Navbar({ onOpenMobileMenu }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const menuRef = useRef(null);
  const notifRef = useRef(null);
  const navigate = useNavigate();

  const { data: recentReports = [] } = useReports({ status: 'verified' });

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden cursor-pointer"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2">
          <span className="hidden text-sm font-medium text-slate-600 sm:inline">
            MNNIT Allahabad Pilot
          </span>
          {USE_MOCKS && (
            <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-navy-800">
              Demo Mock Mode
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Notifications dropdown for active verified barriers */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Campus barrier notifications"
            aria-expanded={notifOpen}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            {recentReports.length > 0 && (
              <span
                className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-red-600 ring-2 ring-white"
                aria-hidden="true"
              />
            )}
          </button>

          {notifOpen && (
            <div
              role="region"
              aria-label="Active verified barriers"
              className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl border border-slate-200 bg-white p-3 shadow-lg"
            >
              <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Verified Campus Barriers
                </span>
                <span className="text-xs font-medium text-navy-700">
                  {recentReports.length} active
                </span>
              </div>
              {recentReports.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-500">
                  No active verified barriers reported.
                </p>
              ) : (
                <ul className="max-h-60 space-y-2 overflow-y-auto">
                  {recentReports.slice(0, 4).map((rep) => (
                    <li key={rep._id}>
                      <Link
                        to={`/reports/${rep._id}`}
                        onClick={() => setNotifOpen(false)}
                        className="block rounded-lg p-2 hover:bg-slate-50"
                      >
                        <p className="text-xs font-semibold text-slate-900">
                          {getCategoryLabel(rep.category)}
                        </p>
                        <p className="line-clamp-1 text-xs text-slate-600">
                          {rep.pathwayName || rep.description}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {formatDate(rep.createdAt)}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-2 border-t border-slate-100 pt-2">
                <Link
                  to="/reports"
                  onClick={() => setNotifOpen(false)}
                  className="block text-center text-xs font-semibold text-navy-800 hover:underline"
                >
                  View all community reports
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* User profile menu or Sign In */}
        {isAuthenticated ? (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </span>
              <span className="hidden max-w-[130px] truncate sm:inline">{user?.name}</span>
              <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
              >
                <div className="border-b border-slate-100 px-3 py-2">
                  <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
                  <p className="truncate text-xs text-slate-500">{user?.email}</p>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-navy-50 px-2 py-0.5 text-[11px] font-semibold capitalize text-navy-800">
                    {isAdmin && <Shield className="h-3 w-3" aria-hidden="true" />}
                    {user?.role || 'user'}
                  </span>
                </div>
                <Link
                  to="/profile"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="mt-1 flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                >
                  <UserIcon className="h-4 w-4" aria-hidden="true" />
                  My Profile
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    <Shield className="h-4 w-4" aria-hidden="true" />
                    Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="mt-1 flex min-h-[40px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="inline-flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-navy-900 px-4 text-sm font-medium text-white hover:bg-navy-800"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

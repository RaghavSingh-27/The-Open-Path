import { Link } from 'react-router-dom';

export function BrandLogo({ compact = false, light = false, to = '/' }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2"
      aria-label="PathAble home"
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          light ? 'bg-white text-navy-900' : 'bg-navy-900 text-white'
        } shadow-xs`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 19c2-6 5-10 14-14" />
          <circle cx="5" cy="19" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="19" cy="5" r="2.2" fill="#14b8a6" stroke="none" />
          <path d="M10 14l4-1" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span
            className={`text-base font-bold tracking-tight ${
              light ? 'text-white' : 'text-navy-900'
            }`}
          >
            PathAble
          </span>
          <span
            className={`text-[11px] font-medium ${
              light ? 'text-sky-200' : 'text-teal-700'
            }`}
          >
            Campus Accessibility
          </span>
        </span>
      )}
    </Link>
  );
}

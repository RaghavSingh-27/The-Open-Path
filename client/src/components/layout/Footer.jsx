import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <BrandLogo />
            <p className="mt-3 max-w-xs text-sm text-slate-600 leading-relaxed">
              Accessible campus navigation designed for wheelchair users and individuals with
              mobility requirements. Pilot initiative for MNNIT Allahabad.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-900">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/map" className="hover:text-navy-900 hover:underline">
                  Explore Campus Map
                </Link>
              </li>
              <li>
                <Link to="/route" className="hover:text-navy-900 hover:underline">
                  Find Accessible Route
                </Link>
              </li>
              <li>
                <Link to="/report" className="hover:text-navy-900 hover:underline">
                  Report a Barrier
                </Link>
              </li>
              <li>
                <Link to="/reports" className="hover:text-navy-900 hover:underline">
                  Community Reports
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-900">
              Project &amp; Contact
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>Pilot Campus: MNNIT Allahabad (Prayagraj)</li>
              <li>Team: PathAble Accessibility Initiative</li>
              <li>Contact: accessibility-pilot@example.edu (Placeholder)</li>
              <li className="text-xs text-slate-500">
                Map tiles &copy; OpenStreetMap contributors.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p>&copy; {new Date().getFullYear()} PathAble. Built for inclusive campus mobility.</p>
          <p>Accessibility-first navigation · WCAG AA focused interface</p>
        </div>
      </div>
    </footer>
  );
}

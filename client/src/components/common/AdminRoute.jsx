import { Link } from 'react-router-dom';
import { ShieldOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Loader } from './Loader';
import { ProtectedRoute } from './ProtectedRoute';

export function AdminRoute({ children }) {
  const { isAdmin, isInitializing } = useAuth();

  if (isInitializing) {
    return <Loader label="Verifying administrator session..." fullHeight />;
  }

  return (
    <ProtectedRoute>
      {isAdmin ? (
        children
      ) : (
        <div className="mx-auto max-w-lg py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-700">
            <ShieldOff className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Administrator Access Required</h1>
          <p className="mt-2 text-sm text-slate-600">
            This dashboard is restricted to campus administrators. If you believe this is an error,
            contact the system administrator.
          </p>
          <Link
            to="/map"
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-navy-800"
          >
            Return to Campus Map
          </Link>
        </div>
      )}
    </ProtectedRoute>
  );
}

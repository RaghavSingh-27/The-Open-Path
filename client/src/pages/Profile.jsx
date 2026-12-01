import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Shield, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../components/layout/PageHeader';
import { ProfileForm } from '../components/profile/ProfileForm';
import { useAuth } from '../context/AuthContext';
import { updateMyProfile } from '../api/users';

export default function Profile() {
  const { user, updateUserState } = useAuth();
  const [saveError, setSaveError] = useState('');

  const mutation = useMutation({
    mutationFn: updateMyProfile,
    onSuccess: (updatedUser) => {
      setSaveError('');
      updateUserState(updatedUser);
      toast.success('Your accessibility preferences have been saved.');
    },
    onError: (err) => {
      const msg = err.message || 'Could not update your profile. Please try again.';
      setSaveError(msg);
      toast.error(msg);
    },
  });

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="My Profile & Accessibility Preferences"
        description="Manage your default mobility profile used automatically when searching for accessible routes."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Account summary */}
        <section
          aria-label="Account details"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-4 h-fit"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-lg font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || <UserIcon className="h-5 w-5" />}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold text-navy-900">{user?.name}</h2>
              <p className="truncate text-xs text-slate-600">{user?.email}</p>
            </div>
          </div>

          <dl className="mt-6 space-y-3 border-t border-slate-100 pt-4 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Account role</dt>
              <dd className="inline-flex items-center gap-1 rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-navy-900">
                <Shield className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                {user?.role || 'user'}
              </dd>
            </div>
          </dl>
        </section>

        {/* Preferences form */}
        <section
          aria-label="Accessibility preferences form"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-8"
        >
          <h2 className="text-lg font-bold text-navy-900">Mobility Profile</h2>
          <p className="mt-1 mb-5 text-sm text-slate-600">
            These settings are sent to the backend routing engine when you request a route.
          </p>

          {saveError && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {saveError}
            </div>
          )}

          <ProfileForm
            initialProfile={user?.profile}
            isSaving={mutation.isPending}
            onSubmit={(values) => mutation.mutate(values)}
          />
        </section>
      </div>
    </div>
  );
}

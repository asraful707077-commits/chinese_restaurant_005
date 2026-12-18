import React, { useEffect, useState } from 'react';
import { ArrowLeft, KeyRound, ShieldCheck, Users } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import type { AdminPermission, AdminUserProfile } from '../../types';

interface AdminAuthGateProps {
  restaurantName: string;
  onAuthenticated: (token: string, user: AdminUserProfile, permissions: AdminPermission[]) => void;
  onBackToSite: () => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  restaurantName,
  onAuthenticated,
  onBackToSite,
}) => {
  const [status, setStatus] = useState<{ setupRequired: boolean; envManaged: boolean } | null>(null);
  const [mode, setMode] = useState<'passcode' | 'staff'>('passcode');
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiRequest<{ setupRequired: boolean; envManaged: boolean }>('/api/admin/status')
      .then(setStatus)
      .catch(() => setStatus({ setupRequired: false, envManaged: false }));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (status?.setupRequired) {
        if (passcode.length < 8) {
          setError('Choose a passcode of at least 8 characters.');
          setBusy(false);
          return;
        }
        if (passcode !== confirmPasscode) {
          setError('Passcodes do not match.');
          setBusy(false);
          return;
        }
        const res = await apiRequest<{
          token: string;
          adminUser: AdminUserProfile;
          permissions: AdminPermission[];
        }>('/api/admin/setup', {
          method: 'POST',
          body: JSON.stringify({ passcode }),
        });
        onAuthenticated(res.token, res.adminUser, res.permissions);
      } else if (mode === 'staff') {
        const res = await apiRequest<{
          token: string;
          adminUser: AdminUserProfile;
          permissions: AdminPermission[];
        }>('/api/admin/login', {
          method: 'POST',
          body: JSON.stringify({ email: staffEmail, password: staffPassword }),
        });
        onAuthenticated(res.token, res.adminUser, res.permissions);
      } else {
        const res = await apiRequest<{
          token: string;
          adminUser: AdminUserProfile;
          permissions: AdminPermission[];
        }>('/api/admin/login', {
          method: 'POST',
          body: JSON.stringify({ passcode }),
        });
        onAuthenticated(res.token, res.adminUser, res.permissions);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to authenticate.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#f4f5f6] px-5 py-12 text-[#14171a] dark:bg-[#0d1113] dark:text-[#eef1f2]">
      <div className="mx-auto w-full max-w-md rounded-[30px] border border-neutral-200 bg-white p-8 sm:p-10 shadow-sm dark:border-neutral-800 dark:bg-[#14191c]">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <h1 className="mt-5 font-sans text-2xl font-semibold tracking-tight">
          {restaurantName} Operations Studio
        </h1>
        <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
          {status?.setupRequired
            ? 'First-time setup: create a master passcode (min 8 characters) to lock this management console.'
            : 'Sign in with the Super Admin passcode or a staff member account with role-based permissions.'}
        </p>

        {!status?.setupRequired && (
          <div className="mt-6 grid grid-cols-2 gap-1 rounded-full bg-neutral-100 p-1 dark:bg-neutral-900">
            <button
              type="button"
              onClick={() => {
                setMode('passcode');
                setError('');
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-medium cursor-pointer ${
                mode === 'passcode'
                  ? 'bg-white text-neutral-900 shadow-xs dark:bg-neutral-800 dark:text-white'
                  : 'text-neutral-500'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              Master Passcode
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('staff');
                setError('');
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-medium cursor-pointer ${
                mode === 'staff'
                  ? 'bg-white text-neutral-900 shadow-xs dark:bg-neutral-800 dark:text-white'
                  : 'text-neutral-500'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Staff Login
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {!status?.setupRequired && mode === 'staff' ? (
            <>
              <div>
                <label className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                  Staff Email
                </label>
                <input
                  type="email"
                  required
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-full border border-neutral-300 bg-transparent px-4 py-2.5 text-sm focus:border-neutral-900 focus:outline-none dark:border-neutral-700 dark:focus:border-neutral-200"
                  placeholder="manager@suyandining.com"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-full border border-neutral-300 bg-transparent px-4 py-2.5 text-sm focus:border-neutral-900 focus:outline-none dark:border-neutral-700 dark:focus:border-neutral-200"
                  placeholder="••••••••"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                  {status?.setupRequired ? 'Create Master Passcode' : 'Admin Passcode'}
                </label>
                <input
                  type="password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="mt-1.5 w-full rounded-full border border-neutral-300 bg-transparent px-4 py-2.5 text-sm focus:border-neutral-900 focus:outline-none dark:border-neutral-700 dark:focus:border-neutral-200"
                  placeholder="Minimum 8 characters"
                />
              </div>

              {status?.setupRequired && (
                <div>
                  <label className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                    Confirm Passcode
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    className="mt-1.5 w-full rounded-full border border-neutral-300 bg-transparent px-4 py-2.5 text-sm focus:border-neutral-900 focus:outline-none dark:border-neutral-700 dark:focus:border-neutral-200"
                    placeholder="Re-enter passcode"
                  />
                </div>
              )}
            </>
          )}

          {error && <p className="text-xs text-rose-600">{error}</p>}

          <button
            type="submit"
            disabled={busy || !status}
            className="w-full rounded-full bg-neutral-900 py-3 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60 transition-colors cursor-pointer dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white"
          >
            {busy
              ? 'Verifying...'
              : status?.setupRequired
              ? 'Initialize & Enter Studio'
              : mode === 'staff'
              ? 'Sign In as Staff'
              : 'Unlock Operations Studio'}
          </button>
        </form>

        <button
          type="button"
          onClick={onBackToSite}
          className="mt-6 inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Return to storefront
        </button>
      </div>
    </div>
  );
};

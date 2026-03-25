'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import { FormEvent, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = useMemo(() => searchParams.get('token') || '', [searchParams]);
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/account/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });

      const payload = await response.json();
      setMessage(payload.message || (response.ok ? 'Password reset successful.' : 'Password reset failed.'));
    } catch {
      setMessage('Unable to reset password right now.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-secondary flex items-center justify-center p-4 pt-20">
      <div className="w-full max-w-md rounded-lg border border-secondary bg-primary p-8">
        <h1 className="mb-2 text-center text-3xl font-bold text-white">Reset Password</h1>
        <p className="mb-6 text-center text-sm text-gray-400">Set a new password for your account.</p>

        <form onSubmit={onSubmit} className="space-y-4">
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className="w-full rounded border border-secondary bg-secondary px-4 py-2 text-white"
            placeholder="New password"
          />
          <button
            type="submit"
            disabled={isLoading || !token}
            className="w-full rounded bg-accent py-2 font-semibold text-white hover:bg-blue-600 disabled:opacity-60"
          >
            {isLoading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>

        {!token && <p className="mt-4 text-sm text-red-300">Missing reset token in URL.</p>}
        {message && <p className="mt-4 text-sm text-gray-200">{message}</p>}

        <p className="mt-5 text-center text-sm text-gray-300">
          Go to <Link href="/account/login" className="text-cyan-300">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-primary to-secondary flex items-center justify-center p-4 pt-20">
          <div className="w-full max-w-md rounded-lg border border-secondary bg-primary p-8 text-center text-gray-200">
            Loading reset page...
          </div>
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}

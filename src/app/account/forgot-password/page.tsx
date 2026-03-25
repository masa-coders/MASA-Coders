'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/account/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const payload = await response.json();
      const extra = payload?.data?.resetPath ? ` ${payload.data.resetPath}` : '';
      setMessage((payload.message || 'Request processed.') + extra);
    } catch {
      setMessage('Unable to process request right now.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-secondary flex items-center justify-center p-4 pt-20">
      <div className="w-full max-w-md rounded-lg border border-secondary bg-primary p-8">
        <h1 className="mb-2 text-center text-3xl font-bold text-white">Forgot Password</h1>
        <p className="mb-6 text-center text-sm text-gray-400">We will generate a reset link for your account.</p>

        <form onSubmit={onSubmit} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded border border-secondary bg-secondary px-4 py-2 text-white"
            placeholder="you@example.com"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded bg-accent py-2 font-semibold text-white hover:bg-blue-600 disabled:opacity-60"
          >
            {isLoading ? 'Submitting...' : 'Send Reset Link'}
          </button>
        </form>

        {message && <p className="mt-4 text-sm text-gray-200 break-all">{message}</p>}

        <p className="mt-5 text-center text-sm text-gray-300">
          Back to <Link href="/account/login" className="text-cyan-300">Login</Link>
        </p>
      </div>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AccountLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/account/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setError(payload.message || 'Login failed');
        return;
      }

      router.push('/account');
      router.refresh();
    } catch {
      setError('Unable to login right now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-primary via-slate-950 to-secondary p-4 pt-24">
      <div className="pointer-events-none absolute -left-24 -top-20 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -right-24 h-72 w-72 rounded-full bg-blue-500/15 blur-3xl" />

      <div className="section-shell relative w-full max-w-md p-8 sm:p-9">
        <div className="mb-7 text-center">
          <span className="mb-4 inline-flex items-center rounded-full border border-cyan-300/35 bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-100">
            Secure Client Portal
          </span>
          <h1 className="mb-2 text-3xl font-bold text-white">Welcome Back</h1>
          <p className="text-sm text-slate-300">Log in to track projects, files, and updates.</p>
        </div>

        {error && <div className="mb-4 rounded border border-red-500 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-2 block text-sm font-medium text-white">Email</label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-slate-600/50 bg-slate-900/60 px-4 py-3 text-white placeholder:text-slate-400"
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="mb-2 block text-sm font-medium text-white">Password</label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-xl border border-slate-600/50 bg-slate-900/60 px-4 py-3 pr-24 text-white placeholder:text-slate-400"
                placeholder="Enter your password"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/15"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary w-full rounded-xl py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? 'Logging in...' : 'Login to Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-300">
          Do not have an account?{' '}
          <Link href="/account/register" className="font-semibold text-cyan-300 hover:text-cyan-200">
            Create one
          </Link>
        </p>

        <p className="mt-2 text-center text-sm text-slate-300">
          Forgot password?{' '}
          <Link href="/account/forgot-password" className="font-semibold text-cyan-300 hover:text-cyan-200">
            Reset it
          </Link>
        </p>
      </div>
    </div>
  );
}

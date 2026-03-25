'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

const getPasswordChecks = (password: string) => ({
  minLength: password.length >= 8,
  upper: /[A-Z]/.test(password),
  lower: /[a-z]/.test(password),
  number: /\d/.test(password),
  symbol: /[^A-Za-z0-9]/.test(password),
});

const getPasswordStrength = (password: string) => {
  const checks = getPasswordChecks(password);
  const score = Object.values(checks).filter(Boolean).length;

  if (score <= 2) return { score, label: 'Weak', color: 'bg-red-500' };
  if (score <= 4) return { score, label: 'Medium', color: 'bg-amber-400' };
  return { score, label: 'Strong', color: 'bg-emerald-500' };
};

export default function AccountRegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const checks = getPasswordChecks(password);
  const strength = getPasswordStrength(password);
  const isStrongPassword = strength.score >= 5;
  const passwordsMatch = password.length > 0 && password === confirmPassword;

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!isStrongPassword) {
      setError('Please choose a stronger password before creating your account.');
      return;
    }

    if (!passwordsMatch) {
      setError('Password and confirm password do not match.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/account/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setError(payload.message || 'Registration failed');
        return;
      }

      router.push('/account');
      router.refresh();
    } catch {
      setError('Unable to create account right now. Please try again.');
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
            Client Onboarding
          </span>
          <h1 className="mb-2 text-3xl font-bold text-white">Create Your Account</h1>
          <p className="text-sm text-slate-300">Set up secure access to your MASA Coders workspace.</p>
        </div>

        {error && <div className="mb-4 rounded border border-red-500 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="register-name" className="mb-2 block text-sm font-medium text-white">Full Name</label>
            <input
              id="register-name"
              type="text"
              required
              minLength={2}
              maxLength={50}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="w-full rounded-xl border border-slate-600/50 bg-slate-900/60 px-4 py-3 text-white placeholder:text-slate-400"
              placeholder="Your full name"
              autoComplete="name"
            />
          </div>

          <div>
            <label htmlFor="register-email" className="mb-2 block text-sm font-medium text-white">Email</label>
            <input
              id="register-email"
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
            <label htmlFor="register-password" className="mb-2 block text-sm font-medium text-white">Password</label>
            <div className="relative">
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-xl border border-slate-600/50 bg-slate-900/60 px-4 py-3 pr-24 text-white placeholder:text-slate-400"
                placeholder="Choose a strong password"
                autoComplete="new-password"
                aria-describedby="password-strength"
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

            <div id="password-strength" className="mt-3">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-slate-300">Password strength</span>
                <span className={`font-semibold ${
                  strength.label === 'Strong' ? 'text-emerald-300' : strength.label === 'Medium' ? 'text-amber-200' : 'text-red-300'
                }`}>
                  {strength.label}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-700/60">
                <div
                  className={`h-full ${strength.color} transition-all duration-200`}
                  style={{ width: `${(strength.score / 5) * 100}%` }}
                />
              </div>
              <ul className="mt-3 space-y-1 text-xs text-slate-300">
                <li className={checks.minLength ? 'text-emerald-300' : 'text-slate-300'}>At least 8 characters</li>
                <li className={checks.upper ? 'text-emerald-300' : 'text-slate-300'}>At least 1 uppercase letter</li>
                <li className={checks.lower ? 'text-emerald-300' : 'text-slate-300'}>At least 1 lowercase letter</li>
                <li className={checks.number ? 'text-emerald-300' : 'text-slate-300'}>At least 1 number</li>
                <li className={checks.symbol ? 'text-emerald-300' : 'text-slate-300'}>At least 1 symbol</li>
              </ul>
            </div>
          </div>

          <div>
            <label htmlFor="register-confirm-password" className="mb-2 block text-sm font-medium text-white">Confirm Password</label>
            <div className="relative">
              <input
                id="register-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="w-full rounded-xl border border-slate-600/50 bg-slate-900/60 px-4 py-3 pr-24 text-white placeholder:text-slate-400"
                placeholder="Re-enter your password"
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/15"
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirmPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {confirmPassword.length > 0 && (
              <p className={`mt-2 text-xs ${passwordsMatch ? 'text-emerald-300' : 'text-red-300'}`}>
                {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary w-full rounded-xl py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-300">
          Already have an account?{' '}
          <Link href="/account/login" className="font-semibold text-cyan-300 hover:text-cyan-200">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

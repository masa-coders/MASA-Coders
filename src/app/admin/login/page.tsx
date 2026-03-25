'use client';

import { useState, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

export default function LoginPage() {
  const router = useRouter();
  const [credentials, setCredentials] = useState({ username: '', password: '', otp: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredentials(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      if (response.ok) {
        router.push('/admin');
      } else {
        const data = await response.json();
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-primary to-secondary p-4 pt-20">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[-5rem] top-24 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute right-[-5rem] top-64 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="section-shell w-full max-w-md p-8"
      >
        <h1 className="mb-3 text-center text-3xl font-bold text-white">Admin Login</h1>
        <p className="mb-8 text-center text-sm text-gray-300">Secure access to leads, analytics, and pipeline operations.</p>

        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500 text-red-400 rounded text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Username
            </label>
            <input
              type="text"
              name="username"
              value={credentials.username}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-secondary border border-secondary rounded focus:outline-none focus:border-accent text-white"
              placeholder="Enter username"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={credentials.password}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-secondary border border-secondary rounded focus:outline-none focus:border-accent text-white"
              placeholder="Enter password"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-2">
              OTP (Optional if 2FA enabled)
            </label>
            <input
              type="text"
              name="otp"
              value={credentials.otp}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-secondary border border-secondary rounded focus:outline-none focus:border-accent text-white"
              placeholder="Enter OTP code"
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary w-full rounded py-2 font-medium text-white disabled:opacity-50"
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 rounded border border-secondary bg-secondary/40 p-4 text-xs text-gray-400">
          <p className="font-bold mb-2">Demo Credentials (RBAC):</p>
          <p>Username: <span className="text-white">admin</span></p>
          <p>Password: <span className="text-white">password</span></p>
          <p className="mt-2">Username: <span className="text-white">sales</span></p>
          <p>Password: <span className="text-white">sales123</span></p>
          <p className="mt-2">Username: <span className="text-white">viewer</span></p>
          <p>Password: <span className="text-white">viewer123</span></p>
        </div>
      </motion.div>
    </div>
  );
}

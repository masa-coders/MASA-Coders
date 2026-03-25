'use client';

import Link from 'next/link';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';

function VerifyAccountContent() {
  const searchParams = useSearchParams();
  const token = useMemo(() => searchParams.get('token') || '', [searchParams]);
  const [message, setMessage] = useState('Verifying your email...');

  useEffect(() => {
    const run = async () => {
      if (!token) {
        setMessage('Missing verification token.');
        return;
      }

      try {
        const response = await fetch(`/api/account/verify?token=${encodeURIComponent(token)}`, {
          method: 'GET',
        });
        const payload = await response.json();
        setMessage(payload.message || (response.ok ? 'Email verified.' : 'Verification failed.'));
      } catch {
        setMessage('Unable to verify email right now.');
      }
    };

    void run();
  }, [token]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-secondary flex items-center justify-center p-4 pt-20">
      <div className="w-full max-w-md rounded-lg border border-secondary bg-primary p-8 text-center">
        <h1 className="mb-2 text-3xl font-bold text-white">Email Verification</h1>
        <p className="text-gray-200">{message}</p>
        <p className="mt-5 text-sm text-gray-300">
          Continue to <Link href="/account" className="text-cyan-300">My Account</Link>
        </p>
      </div>
    </div>
  );
}

export default function VerifyAccountPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-primary to-secondary flex items-center justify-center p-4 pt-20">
          <div className="w-full max-w-md rounded-lg border border-secondary bg-primary p-8 text-center text-gray-200">
            Verifying your email...
          </div>
        </div>
      }
    >
      <VerifyAccountContent />
    </Suspense>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AccountLogoutButton() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await fetch('/api/account/logout', { method: 'POST' });
      router.push('/account/login');
      router.refresh();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoading}
      className="rounded-lg border border-secondary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary disabled:opacity-60"
    >
      {isLoading ? 'Logging out...' : 'Logout'}
    </button>
  );
}

import { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { verifyClientAuth } from '@/lib/client-auth';
import AccountLogoutButton from '@/components/AccountLogoutButton';
import AccountSettingsPanel from '@/components/AccountSettingsPanel';
import { supabaseAdmin } from '@/lib/supabase';

export const metadata: Metadata = {
  title: 'My Account - MASA Coders',
  description: 'Manage your MASA Coders client account',
};

export default async function AccountPage() {
  const auth = await verifyClientAuth();

  if (!auth) {
    redirect('/account/login');
  }

  const admin = supabaseAdmin();
  const { data: user } = await admin
    .from('client_users')
    .select('full_name, email, email_verified')
    .eq('id', auth.userId)
    .maybeSingle();

  const isDemoUser = process.env.NODE_ENV !== 'production' && auth.userId.startsWith('demo-');

  if (!user && !isDemoUser) {
    redirect('/account/login');
  }

  const accountUser = user || {
    full_name: auth.fullName,
    email: auth.email,
    email_verified: false,
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary to-secondary px-4 pb-12 pt-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-white">My Account</h1>
          <AccountLogoutButton />
        </div>

        <div className="section-shell p-6">
          <p className="text-sm uppercase tracking-wide text-gray-400">Full Name</p>
          <p className="mt-1 text-xl font-semibold text-white">{accountUser.full_name}</p>

          <p className="mt-6 text-sm uppercase tracking-wide text-gray-400">Email</p>
          <p className="mt-1 text-lg text-cyan-200">{accountUser.email}</p>

          <div className="mt-8 rounded-lg border border-secondary bg-primary/50 p-4 text-sm text-gray-300">
            Your account is active. You can now use your credentials for future client-only features.
          </div>

          <div className="mt-6">
            <AccountSettingsPanel
              fullName={accountUser.full_name}
              email={accountUser.email}
              emailVerified={Boolean(accountUser.email_verified)}
            />
          </div>
        </div>

        <div className="mt-6">
          <Link href="/contact" className="btn-primary inline-block rounded-lg px-5 py-2.5 text-sm font-semibold text-white">
            Start a New Project
          </Link>
        </div>
      </div>
    </div>
  );
}

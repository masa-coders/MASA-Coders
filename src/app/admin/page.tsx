import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { verifyAuth } from '@/lib/auth';
import AdminDashboard from '@/components/AdminDashboard';

export const metadata: Metadata = {
  title: 'Admin Dashboard - MASA Coders',
  description: 'Admin dashboard for managing leads',
};

export default async function AdminPage() {
  // Verify authentication
  const auth = await verifyAuth();

  if (!auth) {
    redirect('/admin/login');
  }

  return <AdminDashboard />;
}

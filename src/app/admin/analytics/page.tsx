import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { hasRoleAccess, verifyAuth } from '@/lib/auth';
import AdminAnalyticsDashboard from '@/components/AdminAnalyticsDashboard';

export const metadata: Metadata = {
  title: 'Admin Analytics | MASA Coders',
  description: 'Conversion analytics and web vitals dashboard',
};

export default async function AdminAnalyticsPage() {
  const auth = await verifyAuth();

  if (!auth || !hasRoleAccess(auth.role, 'sales')) {
    redirect('/admin/login');
  }

  return <AdminAnalyticsDashboard />;
}

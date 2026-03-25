import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'SaaS Development Partner | MASA Coders',
  description: 'Build, launch, and scale SaaS MVPs with product-minded engineering support.',
  alternates: { canonical: '/services/saas-development' },
  openGraph: {
    title: 'SaaS Development Partner | MASA Coders',
    description: 'From MVP to scalable platform, we build SaaS that ships and sells.',
    url: '/services/saas-development',
  },
};

export default function SaaSDevelopmentServicePage() {
  return (
    <div className="min-h-screen px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl rounded-xl border border-secondary bg-primary/70 p-8">
        <h1 className="font-[var(--font-heading)] text-4xl font-bold text-white">SaaS Development</h1>
        <p className="mt-4 text-gray-300">We help founders validate quickly with MVPs and evolve them into scalable, revenue-ready SaaS platforms.</p>
        <ul className="mt-6 space-y-2 text-sm text-gray-200">
          <li>• Auth, billing, subscriptions, and usage metering</li>
          <li>• Multi-tenant architecture and analytics</li>
          <li>• CI/CD, observability, and scaling support</li>
        </ul>
      </div>
    </div>
  );
}

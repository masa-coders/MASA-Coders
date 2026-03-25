import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Web Development for Startups | MASA Coders',
  description: 'Build fast, secure, and conversion-focused web applications with MASA Coders.',
  alternates: { canonical: '/services/web-development' },
  openGraph: {
    title: 'Web Development for Startups | MASA Coders',
    description: 'From landing pages to robust web apps, engineered for growth.',
    url: '/services/web-development',
  },
};

export default function WebDevelopmentServicePage() {
  return (
    <div className="min-h-screen px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl rounded-xl border border-secondary bg-primary/70 p-8">
        <h1 className="font-[var(--font-heading)] text-4xl font-bold text-white">Web Development</h1>
        <p className="mt-4 text-gray-300">We design and build high-performance websites and web apps focused on conversion, speed, and maintainability.</p>
        <ul className="mt-6 space-y-2 text-sm text-gray-200">
          <li>• Startup landing pages and product websites</li>
          <li>• Custom web apps with APIs and dashboards</li>
          <li>• Performance and SEO optimization</li>
        </ul>
      </div>
    </div>
  );
}

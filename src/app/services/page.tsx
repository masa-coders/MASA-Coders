import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Services | MASA Coders',
  description: 'Web development, AI solutions, and SaaS development services for startups and growing businesses.',
  alternates: { canonical: '/services' },
};

const services = [
  { title: 'Web Development', href: '/services/web-development', desc: 'Fast, conversion-focused web products.' },
  { title: 'AI Solutions', href: '/services/ai-solutions', desc: 'Automation, assistants, and AI workflows.' },
  { title: 'SaaS Development', href: '/services/saas-development', desc: 'From MVP to scalable product platform.' },
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="font-[var(--font-heading)] text-4xl font-bold text-white md:text-5xl">Services Built for Growth</h1>
        <p className="mt-4 max-w-3xl text-gray-300">We combine startup strategy and engineering execution so your product ships fast and scales with confidence.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {services.map((service) => (
            <article key={service.title} className="rounded-xl border border-secondary bg-primary/70 p-6">
              <h2 className="text-xl font-semibold text-white">{service.title}</h2>
              <p className="mt-2 text-sm text-gray-400">{service.desc}</p>
              <Link href={service.href} className="mt-5 inline-block text-sm font-semibold text-cyan-300">Explore Service →</Link>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

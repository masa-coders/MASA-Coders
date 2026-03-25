import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Solutions for Businesses | MASA Coders',
  description: 'Deploy practical AI solutions that reduce manual work and improve customer experience.',
  alternates: { canonical: '/services/ai-solutions' },
  openGraph: {
    title: 'AI Solutions for Businesses | MASA Coders',
    description: 'Automation, assistants, and AI-powered customer workflows.',
    url: '/services/ai-solutions',
  },
};

export default function AISolutionsServicePage() {
  return (
    <div className="min-h-screen px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl rounded-xl border border-secondary bg-primary/70 p-8">
        <h1 className="font-[var(--font-heading)] text-4xl font-bold text-white">AI Solutions</h1>
        <p className="mt-4 text-gray-300">Turn repetitive tasks and support overhead into automated workflows with practical AI systems.</p>
        <ul className="mt-6 space-y-2 text-sm text-gray-200">
          <li>• AI chat assistants with lead capture</li>
          <li>• Internal automation workflows</li>
          <li>• Smart search and recommendation features</li>
        </ul>
      </div>
    </div>
  );
}

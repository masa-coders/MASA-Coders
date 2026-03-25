import { Metadata } from 'next';
import PortfolioGrid from '@/components/PortfolioGrid';

export const metadata: Metadata = {
  title: 'Portfolio - MASA Coders',
  description: 'View our portfolio of successful projects and case studies',
};

export default function PortfolioPage() {
  return (
    <div className="relative overflow-hidden px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[-7rem] top-24 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute right-[-6rem] top-64 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-16 text-center">
          <span className="mb-5 inline-flex items-center rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-100 sm:text-sm">
            Work That Performs
          </span>
          <h1 className="mb-4 text-4xl font-bold text-white md:text-6xl">Portfolio and Case Studies</h1>
          <p className="mx-auto max-w-3xl text-lg text-gray-300 md:text-xl">
            Explore recent products we shipped across SaaS, AI automation, and custom web platforms.
          </p>
        </div>

        {/* Portfolio Grid */}
        <PortfolioGrid />

        {/* CTA */}
        <div className="mt-20 text-center">
          <p className="mb-4 text-lg text-gray-300">
            Want similar outcomes for your product roadmap?
          </p>
          <a
            href="/contact"
            className="btn-primary inline-block rounded-lg px-8 py-3 font-semibold text-white"
          >
            Start Your Project
          </a>
        </div>
      </div>
    </div>
  );
}

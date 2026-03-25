import { Metadata } from 'next';
import ProposalBuilder from '@/components/ProposalBuilder';

export const metadata: Metadata = {
  title: 'Proposal Generator | MASA Coders',
  description: 'Create client-ready proposal text, email copy, WhatsApp message, and PDF output.',
};

export default function ProposalPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary to-secondary px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-10 text-center">
          <h1 className="font-[var(--font-heading)] text-4xl font-bold text-white md:text-5xl">Proposal Builder</h1>
          <p className="mt-3 text-gray-400">Generate polished client proposals in minutes.</p>
        </div>
        <ProposalBuilder />
      </div>
    </div>
  );
}

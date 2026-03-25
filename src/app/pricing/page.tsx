import { Metadata } from 'next';
import PricingCards from '@/components/PricingCards';

export const metadata: Metadata = {
  title: 'Pricing - MASA Coders',
  description: 'View our pricing packages for web development, AI solutions, and SaaS products',
};

export default function PricingPage() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-primary to-secondary px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[-8rem] top-40 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute right-[-7rem] top-80 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-16 text-center">
          <span className="mb-5 inline-flex items-center rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-100 sm:text-sm">
            Pricing That Scales With Scope
          </span>
          <h1 className="mb-4 text-4xl font-bold text-white md:text-6xl">Simple, Transparent Pricing</h1>
          <p className="mx-auto max-w-2xl text-lg text-gray-300 md:text-xl">
            Flexible plans in NPR for startups and growing teams. Final scope is customized with clear milestones.
          </p>
        </div>

        {/* Pricing Cards */}
        <PricingCards />

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="section-shell p-6">
            <h3 className="mb-2 text-xl font-bold text-white">Recurring Growth Plans</h3>
            <p className="mb-3 text-sm text-gray-300">After launch, keep improving instead of letting product momentum die.</p>
            <ul className="space-y-2 text-sm text-gray-200">
              <li>• Care Plan: Rs 18,000/month (security, backups, bug fixes)</li>
              <li>• Growth Plan: Rs 40,000/month (A/B tests, CRO, feature iterations)</li>
              <li>• Product Partner: Rs 85,000/month (dedicated sprint team)</li>
            </ul>
          </div>
          <div className="section-shell border-cyan-500/30 bg-cyan-500/10 p-6">
            <h3 className="mb-2 text-xl font-bold text-white">Referral Program</h3>
            <p className="mb-3 text-sm text-gray-300">Refer a founder and earn cash or build credits.</p>
            <ul className="space-y-2 text-sm text-gray-200">
              <li>• 10% commission for every successful referral</li>
              <li>• Stackable build credits for your own projects</li>
              <li>• Priority support for referral partners</li>
            </ul>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-20 max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8 text-center">Frequently Asked Questions</h2>
          
          <div className="space-y-6">
            <div className="section-shell p-6">
              <h3 className="text-lg font-bold text-white mb-2">What's included in the pricing?</h3>
              <p className="text-gray-300">
                All packages include design, development, testing, and deployment. Additional features and customizations are priced separately.
              </p>
            </div>

            <div className="section-shell p-6">
              <h3 className="text-lg font-bold text-white mb-2">Do you offer custom pricing?</h3>
              <p className="text-gray-300">
                Yes! These are starting prices. We can customize packages based on your unique requirements. Contact us for a detailed quote.
              </p>
            </div>

            <div className="section-shell p-6">
              <h3 className="text-lg font-bold text-white mb-2">What about maintenance and support?</h3>
              <p className="text-gray-300">
                We offer post-launch support and maintenance packages. Prices vary based on the type and frequency of support required.
              </p>
            </div>

            <div className="section-shell p-6">
              <h3 className="text-lg font-bold text-white mb-2">Can I pay in installments?</h3>
              <p className="text-gray-300">
                Yes! We offer flexible payment plans. Typically 30% upfront, 40% at midpoint, and 30% on delivery.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-20 text-center">
          <p className="text-lg text-gray-300 mb-4">
            Don't see your project type? Let's discuss your requirements.
          </p>
          <a
            href="/contact?intent=strategy-call"
            className="inline-block bg-accent hover:bg-blue-600 text-white px-8 py-3 rounded-lg font-medium transition-colors"
          >
            Book Free Strategy Call
          </a>
        </div>
      </div>
    </div>
  );
}

import { Metadata } from 'next';
import CostEstimatorForm from '@/components/CostEstimatorForm';

export const metadata: Metadata = {
  title: 'Project Cost Estimator - MASA Coders',
  description: 'Get an instant estimate for your project costs',
};

export default function EstimatorPage() {
  return (
    <div className="pt-20 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-primary to-secondary">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">Project Cost Estimator</h1>
          <p className="text-xl text-gray-400">
            Get an instant cost estimate for your project based on your requirements
          </p>
        </div>

        {/* Estimator */}
        <div className="bg-primary border border-secondary rounded-lg p-8">
          <CostEstimatorForm />
        </div>

        {/* Info */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-primary border border-secondary rounded-lg p-6">
            <h3 className="text-xl font-bold text-white mb-3">How it works</h3>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li>✓ Select your project type</li>
              <li>✓ Choose required features</li>
              <li>✓ Get instant cost estimate</li>
              <li>✓ Get detailed proposal</li>
              <li>✓ Schedule consultation</li>
            </ul>
          </div>

          <div className="bg-primary border border-secondary rounded-lg p-6">
            <h3 className="text-xl font-bold text-white mb-3">What's included</h3>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li>✓ Design & Development</li>
              <li>✓ Testing & QA</li>
              <li>✓ Deployment</li>
              <li>✓ Documentation</li>
              <li>✓ Post-launch support</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

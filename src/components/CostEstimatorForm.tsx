'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { PROJECT_TYPES, FEATURES } from '@/lib/constants';
import { formatCurrency } from '@/lib/utils';

interface EstimateResult {
  projectType: string;
  features: string[];
  estimate: { min: number; max: number };
}

export default function CostEstimatorForm() {
  const [projectType, setProjectType] = useState('');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [estimate, setEstimate] = useState<EstimateResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [complexity, setComplexity] = useState<'low' | 'medium' | 'high'>('medium');
  const [timeline, setTimeline] = useState<'flexible' | 'normal' | 'rush'>('normal');
  const [maintenance, setMaintenance] = useState(false);

  const currentFeatures = projectType
    ? FEATURES[projectType as keyof typeof FEATURES] || []
    : [];

  const handleFeatureChange = (feature: string) => {
    setSelectedFeatures(prev =>
      prev.includes(feature)
        ? prev.filter(f => f !== feature)
        : [...prev, feature]
    );
  };

  const handleCalculate = async () => {
    if (!projectType || selectedFeatures.length === 0) {
      alert('Please select a project type and at least one feature');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/tools/estimator', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectType,
          features: selectedFeatures,
          complexity,
          timeline,
          maintenance,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setEstimate(data.data);
      }
    } catch (error) {
      console.error('Estimation failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const downloadSummary = () => {
    if (!estimate) return;
    const content = [
      'MASA Coders - Project Estimate',
      `Project Type: ${estimate.projectType}`,
      `Features: ${estimate.features.join(', ')}`,
      `Estimated Cost: ${formatCurrency(estimate.estimate.min)} - ${formatCurrency(estimate.estimate.max)}`,
      `Complexity: ${complexity}`,
      `Timeline: ${timeline}`,
      `Maintenance Add-on: ${maintenance ? 'Yes' : 'No'}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'masa-estimate-summary.txt';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Project Type */}
      <div>
        <label className="block text-white font-bold mb-3">Project Type</label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {PROJECT_TYPES.map(type => (
            <button
              key={type}
              onClick={() => {
                setProjectType(type);
                setSelectedFeatures([]);
                setEstimate(null);
              }}
              className={`p-3 rounded border transition-all text-sm font-medium ${
                projectType === type
                  ? 'bg-accent border-accent text-white'
                  : 'bg-secondary border-secondary text-gray-300 hover:border-accent'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Features */}
      {currentFeatures.length > 0 && (
        <div>
          <label className="block text-white font-bold mb-3">Features</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {currentFeatures.map(feature => (
              <label
                key={feature.name}
                className="flex items-center p-4 bg-secondary border border-secondary rounded cursor-pointer hover:border-accent transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selectedFeatures.includes(feature.name)}
                  onChange={() => handleFeatureChange(feature.name)}
                  className="w-4 h-4 accent-accent"
                />
                <span className="ml-3 text-gray-300">{feature.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label className="mb-2 block text-white font-bold">Complexity</label>
          <select
            value={complexity}
            onChange={(e) => setComplexity(e.target.value as 'low' | 'medium' | 'high')}
            className="w-full rounded border border-secondary bg-secondary px-3 py-2 text-white"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div>
          <label className="mb-2 block text-white font-bold">Timeline</label>
          <select
            value={timeline}
            onChange={(e) => setTimeline(e.target.value as 'flexible' | 'normal' | 'rush')}
            className="w-full rounded border border-secondary bg-secondary px-3 py-2 text-white"
          >
            <option value="flexible">Flexible</option>
            <option value="normal">Normal</option>
            <option value="rush">Rush</option>
          </select>
        </div>
        <label className="flex items-center gap-2 rounded border border-secondary bg-secondary px-3 py-2 text-gray-300 md:mt-8">
          <input type="checkbox" checked={maintenance} onChange={(e) => setMaintenance(e.target.checked)} className="accent-accent" />
          Include maintenance plan
        </label>
      </div>

      {/* Calculate Button */}
      <button
        onClick={handleCalculate}
        disabled={!projectType || selectedFeatures.length === 0 || isLoading}
        className="w-full bg-accent hover:bg-blue-600 disabled:opacity-50 text-white font-bold py-3 rounded transition-colors"
      >
        {isLoading ? 'Calculating...' : 'Calculate Estimate'}
      </button>

      {/* Result */}
      {estimate && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-accent/20 border border-accent rounded-lg p-6"
        >
          <h3 className="text-white font-bold mb-4">Estimated Cost</h3>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <p className="text-gray-400 text-sm mb-1">Minimum</p>
              <p className="text-3xl font-bold text-accent">
                {formatCurrency(estimate.estimate.min)}
              </p>
            </div>
            <div>
              <p className="text-gray-400 text-sm mb-1">Maximum</p>
              <p className="text-3xl font-bold text-accent">
                {formatCurrency(estimate.estimate.max)}
              </p>
            </div>
          </div>
          <p className="text-gray-400 text-sm mb-4">
            Final cost may vary based on specific requirements and complexity.
          </p>
          <a
            href="/contact"
            className="inline-block w-full text-center bg-white text-accent hover:bg-gray-100 font-bold py-2 rounded transition-colors"
          >
            Get Detailed Proposal
          </a>
          <button
            type="button"
            onClick={downloadSummary}
            className="mt-3 inline-block w-full rounded border border-accent px-4 py-2 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-white"
          >
            Download Estimate Summary
          </button>
        </motion.div>
      )}
    </div>
  );
}

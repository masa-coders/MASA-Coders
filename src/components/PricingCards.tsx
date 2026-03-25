'use client';

import { motion } from 'framer-motion';
import { PRICING } from '@/lib/constants';
import Link from 'next/link';
import { revealIn } from '@/lib/motion';

export default function PricingCards() {
  return (
    <div className="grid grid-cols-1 gap-8 py-12 md:grid-cols-3">
      {Object.entries(PRICING).map(([key, plan], index) => (
          <motion.div
            key={key}
            initial={revealIn.initial}
            whileInView={revealIn.whileInView}
            viewport={revealIn.viewport}
            transition={{ delay: index * 0.1 }}
            className={`section-shell relative p-8 transition-all ${
              index === 1
                ? 'border-accent bg-accent/10 md:ring-2 md:ring-accent'
                : 'hover:border-accent'
            }`}
        >
          <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/65 to-transparent" />

          {/* Popular Badge */}
          {index === 1 && (
            <div className="inline-block bg-accent text-white px-3 py-1 rounded-full text-sm font-medium mb-4">
              Most Popular
            </div>
          )}

          {/* Plan Name */}
          <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
          <p className="mb-6 text-gray-300">{plan.description}</p>
          <p className="mb-6 text-xs uppercase tracking-wider text-gray-400">
            Typical delivery: {index === 0 ? '7-14 days' : index === 1 ? '3-6 weeks' : '6-12 weeks'}
          </p>

          {/* Price */}
          <div className="mb-6">
            <div className="text-4xl font-bold text-white">
              Rs {plan.min.toLocaleString()}
            </div>
            {plan.max && (
              <p className="text-sm text-gray-300">
                to Rs {plan.max.toLocaleString()}
              </p>
            )}
          </div>

          {/* Features */}
          <ul className="space-y-3 mb-8">
            {plan.features.map((feature, idx) => (
              <li key={idx} className="flex items-center text-gray-200">
                <span className="w-4 h-4 bg-accent rounded-full mr-3 flex items-center justify-center text-xs">
                  ✓
                </span>
                {feature}
              </li>
            ))}
          </ul>

          {/* CTA Button */}
          <Link
            href="/contact?intent=strategy-call"
            className={`w-full py-3 rounded-lg font-medium transition-colors text-center block ${
              index === 1
                ? 'bg-accent hover:bg-blue-600 text-white'
                : 'border border-accent text-accent hover:bg-accent hover:text-white'
            }`}
          >
            Book Free Strategy Call
          </Link>
        </motion.div>
      ))}
    </div>
  );
}

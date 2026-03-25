'use client';

import { motion } from 'framer-motion';
import { PROCESS_STEPS } from '@/lib/constants';
import { revealIn } from '@/lib/motion';

export default function ProcessSection() {
  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          {...revealIn}
          className="mb-14 text-center"
        >
          <span className="inline-flex items-center rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 text-xs sm:text-sm text-cyan-100 mb-5">
            Delivery Framework
          </span>
          <h2 className="mb-4 text-4xl font-bold text-white md:text-5xl">
            Our Process
          </h2>
          <p className="text-lg text-slate-300">
            From idea to launch in four strategic and measurable steps.
          </p>
        </motion.div>

        {/* Process Steps */}
        <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Connecting Lines (Desktop) */}
          <div className="absolute left-0 right-0 top-14 hidden h-px bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent lg:block" />

          {PROCESS_STEPS.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.12, duration: 0.45 }}
              className="relative"
            >
              {/* Step Circle */}
              <div className="section-shell flex h-full flex-col items-center p-6 text-center sm:p-7">
                <div className="relative z-10 mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 shadow-[0_16px_30px_rgba(14,165,233,0.35)]">
                  <span className="text-4xl font-bold text-white">{step.number}</span>
                </div>

                {/* Content */}
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">{step.title}</h3>
                  <p className="text-slate-300">{step.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

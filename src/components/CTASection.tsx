'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { revealIn, staggerContainer, staggerItem } from '@/lib/motion';

export default function CTASection() {
  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8">
      <div className="section-shell relative mx-auto max-w-5xl overflow-hidden px-6 py-14 text-center sm:px-10">
        <div className="absolute -left-16 -top-20 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute -bottom-20 -right-16 h-56 w-56 rounded-full bg-blue-500/10 blur-3xl" />
        <motion.div
          {...revealIn}
          className="relative"
        >
          <h2 className="mb-6 text-4xl font-bold text-white md:text-5xl">
            Ready to ship your next product <span className="gradient-text">without delays</span>?
          </h2>
          <p className="mx-auto mb-8 max-w-3xl text-xl text-slate-300">
            Share your goals and we will return a clear delivery plan, timeline, and cost range tailored to your scope.
          </p>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Link
              href="/contact"
              className="btn-primary inline-block rounded-lg px-10 py-4 text-lg font-semibold"
            >
              <motion.span variants={staggerItem} className="inline-block">
                Book Free Consultation Call
              </motion.span>
            </Link>
            <Link
              href="/tools/estimator"
              className="btn-outline inline-block rounded-lg px-10 py-4 text-lg font-semibold"
            >
              <motion.span variants={staggerItem} className="inline-block">
                Estimate My Project
              </motion.span>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { heroReveal } from '@/lib/motion';

export default function HeroSection() {
  return (
    <section className="flex min-h-screen items-center px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pt-32">
      <div className="max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          {/* Left Side */}
          <motion.div
            initial={heroReveal.initial}
            animate={heroReveal.animate}
            transition={heroReveal.transition}
          >
            <span className="mb-5 inline-flex items-center rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-100 sm:text-sm">
              Nepal-based Product Engineering Partner
            </span>
            <h1 className="mb-6 text-4xl font-bold leading-tight text-white md:text-5xl lg:text-6xl">
              Build Digital Products That Actually <span className="gradient-text">Scale</span> and Convert
            </h1>
            <p className="mb-8 max-w-2xl text-lg text-slate-300 md:text-xl">
              We design and ship high-performance web apps, AI tools, and SaaS platforms with clear milestones, faster delivery, and business-ready quality.
            </p>

            <div className="mb-8 flex flex-wrap gap-2">
              <span className="rounded-full border border-slate-600/50 bg-slate-900/40 px-3 py-1 text-xs text-slate-200">MVP in 2-6 weeks</span>
              <span className="rounded-full border border-slate-600/50 bg-slate-900/40 px-3 py-1 text-xs text-slate-200">Dedicated support</span>
              <span className="rounded-full border border-slate-600/50 bg-slate-900/40 px-3 py-1 text-xs text-slate-200">Startup-friendly pricing</span>
            </div>

            {/* Social Proof */}
            <div className="mb-8 grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="section-shell px-5 py-4">
                <p className="gradient-text text-3xl font-bold">50+</p>
                <p className="text-slate-300">Projects Delivered</p>
              </div>
              <div className="section-shell px-5 py-4">
                <p className="gradient-text text-3xl font-bold">25+</p>
                <p className="text-slate-300">Active Partners</p>
              </div>
              <div className="section-shell px-5 py-4">
                <p className="gradient-text text-3xl font-bold">98%</p>
                <p className="text-slate-300">Delivery Reliability</p>
              </div>
            </div>

            <div className="mb-8 grid max-w-2xl grid-cols-2 gap-3 text-xs text-slate-300 sm:grid-cols-4 sm:text-sm">
              <div className="rounded-lg border border-slate-700/50 bg-slate-900/35 px-3 py-2 text-center">NDA Friendly</div>
              <div className="rounded-lg border border-slate-700/50 bg-slate-900/35 px-3 py-2 text-center">Weekly Demos</div>
              <div className="rounded-lg border border-slate-700/50 bg-slate-900/35 px-3 py-2 text-center">Post-Launch Support</div>
              <div className="rounded-lg border border-slate-700/50 bg-slate-900/35 px-3 py-2 text-center">Transparent Billing</div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col gap-4 sm:flex-row">
              <Link
                href="/contact"
                className="btn-primary rounded-lg px-8 py-3 text-center font-semibold"
              >
                Book Free Strategy Call
              </Link>
              <Link
                href="/portfolio"
                className="btn-outline rounded-lg px-8 py-3 text-center font-semibold"
              >
                See Case Studies
              </Link>
            </div>
          </motion.div>

          {/* Right Side - Operating Snapshot */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            className="hidden lg:block"
          >
            <div className="section-shell floating-glow p-8">
              <div className="mb-5 flex items-center justify-between">
                <p className="text-sm uppercase tracking-widest text-cyan-200/80">Delivery Pulse</p>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-xs text-emerald-200">Live</span>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl border border-slate-700/50 bg-slate-900/40 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-400">Sprint Velocity</p>
                  <p className="mt-2 text-2xl font-bold text-white">+32% QoQ</p>
                  <p className="mt-1 text-sm text-slate-300">Feature throughput improved with parallel delivery pods.</p>
                </div>

                <div className="rounded-xl border border-slate-700/50 bg-slate-900/40 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-400">Avg First Response</p>
                  <p className="mt-2 text-2xl font-bold text-white">&lt; 2 hours</p>
                  <p className="mt-1 text-sm text-slate-300">Engineering and product support throughout execution.</p>
                </div>

                <div className="rounded-xl border border-slate-700/50 bg-slate-900/40 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-400">Current Focus</p>
                  <p className="mt-2 text-base font-semibold text-cyan-100">AI copilots, SaaS migration, CRO optimization</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

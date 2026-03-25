'use client';

import { motion } from 'framer-motion';
import { SERVICES } from '@/lib/constants';
import { revealIn, staggerContainer, staggerItem } from '@/lib/motion';

export default function ServicesSection() {
  return (
    <section id="services" className="px-4 py-24 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          {...revealIn}
          transition={{ duration: 0.5 }}
          className="mb-14 text-center"
        >
          <span className="inline-flex items-center rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 text-xs sm:text-sm text-cyan-100 mb-5">
            What We Build
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Services That Drive Results
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-slate-300">
            Product-focused engineering services tailored for fast growth and stable scaling.
          </p>
        </motion.div>

        {/* Services Grid */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 gap-6 md:grid-cols-3"
        >
          {SERVICES.map((service) => (
            <motion.div
              key={service.id}
              variants={staggerItem}
              className="group section-shell relative p-7 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-300/40 hover:shadow-[0_20px_45px_rgba(6,182,212,0.2)] sm:p-8"
            >
              <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/65 to-transparent" />
              <div className="absolute -right-10 -top-10 h-24 w-24 rounded-full bg-cyan-400/10 blur-2xl transition-opacity duration-300 group-hover:opacity-100 opacity-0" />

              {/* Icon */}
              <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-xl border border-cyan-300/30 bg-cyan-500/10 text-3xl">
                {service.icon}
              </div>

              {/* Title */}
              <h3 className="text-2xl font-bold text-white mb-3">{service.title}</h3>

              {/* Description */}
              <p className="text-slate-300 mb-6">{service.description}</p>

              {/* Features */}
              <ul className="space-y-2 text-sm sm:text-base">
                {service.features.map((feature, idx) => (
                  <li key={idx} className="text-slate-200 flex items-center">
                    <span className="w-1.5 h-1.5 bg-cyan-300 rounded-full mr-3"></span>
                    {feature}
                  </li>
                ))}
              </ul>

              {/* Arrow */}
              <div className="mt-6 inline-block text-cyan-300 transform group-hover:translate-x-2 transition-transform">
                →
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

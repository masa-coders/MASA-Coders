'use client';

import { motion } from 'framer-motion';
import { DEFAULT_PROJECTS } from '@/lib/constants';

export default function PortfolioGrid() {
  return (
    <div className="grid grid-cols-1 gap-8 py-12 md:grid-cols-2 lg:grid-cols-3">
      {DEFAULT_PROJECTS.map((project, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          whileHover={{ y: -6 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.1 }}
          className="group section-shell overflow-hidden"
        >
          {/* Image/Icon Area */}
          <div className="flex h-48 items-center justify-center bg-gradient-to-br from-accent/20 to-blue-600/20 transition-all group-hover:from-accent/30 group-hover:to-blue-600/30">
            <span className="inline-flex h-20 w-20 items-center justify-center rounded-2xl border border-cyan-300/30 bg-cyan-500/10 text-5xl transition-transform duration-300 group-hover:scale-105">{project.image}</span>
          </div>

          {/* Content */}
          <div className="p-6">
            <h3 className="mb-2 text-xl font-bold text-white">{project.title}</h3>
            <p className="mb-4 line-clamp-2 text-gray-300">{project.description}</p>

            {/* Tech Stack */}
            <div className="flex flex-wrap gap-2">
              {project.tech.map((tech, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-100"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

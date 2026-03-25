'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { label: 'Services', href: '/services' },
    { label: 'Portfolio', href: '/portfolio' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Proposal Tool', href: '/tools/proposal' },
    { label: 'Account', href: '/account' },
    { label: 'Contact', href: '/#contact' },
  ];

  return (
    <nav className="fixed top-0 z-50 w-full border-b border-slate-700/40 bg-primary/70 backdrop-blur-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between md:h-[4.5rem]">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="MASA Coders logo"
              width={36}
              height={36}
              className="h-9 w-9 rounded-md object-cover ring-1 ring-cyan-300/35"
              priority
            />
            <span className="gradient-text text-xl font-bold sm:text-2xl">
              MASA Coders
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center rounded-full border border-slate-600/40 bg-slate-900/30 p-1 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-2 text-sm text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:bg-white/10 focus-visible:text-white lg:px-4"
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* CTA Button */}
          <div className="hidden items-center gap-3 md:flex">
            <Link
              href="/tools/estimator"
              className="rounded-full border border-slate-500/50 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-200 transition-colors hover:bg-white/10 focus-visible:bg-white/10"
            >
              Quick Estimate
            </Link>
            <Link
              href="/contact"
              className="btn-primary rounded-full px-6 py-2 text-sm font-semibold text-white"
            >
              Get Quote
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden rounded-md p-2 text-white hover:bg-white/10 focus-visible:bg-white/10"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="section-shell mb-4 space-y-2 p-3 md:hidden"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded-md px-2 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white focus-visible:bg-white/10 focus-visible:text-white"
                onClick={() => setIsOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                href="/tools/estimator"
                className="btn-outline block rounded-lg px-3 py-2 text-center text-sm font-semibold"
                onClick={() => setIsOpen(false)}
              >
                Estimate
              </Link>
              <Link
                href="/contact"
                className="btn-primary block rounded-lg px-3 py-2 text-center text-sm font-semibold text-white"
                onClick={() => setIsOpen(false)}
              >
                Get Quote
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </nav>
  );
}

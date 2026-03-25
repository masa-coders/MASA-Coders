'use client';

import Link from 'next/link';

export default function StickyCTA() {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-secondary bg-primary/95 px-4 py-3 backdrop-blur md:bottom-5 md:left-auto md:right-5 md:w-auto md:rounded-xl md:border">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 md:mx-0">
        <div className="hidden md:block">
          <p className="text-xs uppercase tracking-wide text-gray-400">Free 30-min session</p>
          <p className="text-sm font-semibold text-white">Get your build roadmap and quote</p>
        </div>
        <Link
          href="/contact?intent=strategy-call"
          className="w-full rounded-lg bg-accent px-5 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-blue-600 md:w-auto"
        >
          Book Free Strategy Call
        </Link>
      </div>
    </div>
  );
}

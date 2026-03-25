'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="section-shell p-8 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
            <div>
            <h3 className="text-xl font-bold gradient-text mb-2">
              MASA Coders
            </h3>
            <p className="text-slate-300 text-sm">Your dreams Our codes</p>
            </div>

          {/* Services */}
            <div>
            <h4 className="font-semibold text-white mb-4">Services</h4>
            <ul className="space-y-2 text-slate-300 text-sm">
              <li><Link href="/services/web-development" className="hover:text-white transition-colors">Web Development</Link></li>
              <li><Link href="/services/ai-solutions" className="hover:text-white transition-colors">AI Solutions</Link></li>
              <li><Link href="/services/saas-development" className="hover:text-white transition-colors">SaaS Development</Link></li>
            </ul>
            </div>

          {/* Company */}
            <div>
            <h4 className="font-semibold text-white mb-4">Company</h4>
            <ul className="space-y-2 text-slate-300 text-sm">
              <li><a href="/#services" className="hover:text-white transition-colors">Services</a></li>
              <li><Link href="/portfolio" className="hover:text-white transition-colors">Portfolio</Link></li>
              <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
              <li><Link href="/tools/proposal" className="hover:text-white transition-colors">Proposal Tool</Link></li>
            </ul>
            </div>

          {/* Contact */}
            <div>
            <h4 className="font-semibold text-white mb-4">Contact</h4>
            <ul className="space-y-2 text-slate-300 text-sm">
              <li><a href="mailto:masacoders@gmail.com" className="hover:text-white transition-colors">masacoders@gmail.com</a></li>
              <li><a href="tel:+9779705478032" className="hover:text-white transition-colors">+977 9705478032</a></li>
              <li><a href="https://wa.me/9779705478032" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">WhatsApp Chat</a></li>
            </ul>
            </div>
        </div>

        {/* Divider */}
          <div className="border-t border-slate-700/60 pt-8 mt-8 flex flex-col md:flex-row justify-between items-center text-slate-300 text-sm">
          <p>&copy; 2024 MASA Coders. All rights reserved.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Sitemap</a>
          </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

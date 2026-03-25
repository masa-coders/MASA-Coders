import Link from 'next/link';

export default function LeadMagnetSection() {
  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-cyan-500/10 to-emerald-500/10 p-8 md:p-12">
        <p className="mb-2 text-xs uppercase tracking-[0.2em] text-cyan-300">Free Resource</p>
        <h3 className="mb-3 font-[var(--font-heading)] text-3xl font-bold text-white md:text-4xl">
          Get the Startup MVP Planning Template
        </h3>
        <p className="mb-6 text-gray-300">
          Steal the exact checklist we use to scope web apps, AI workflows, and SaaS MVPs before code starts.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/contact?intent=template"
            className="rounded-lg bg-accent px-6 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-green-600"
          >
            Send Me the Template
          </Link>
          <Link
            href="/pricing"
            className="rounded-lg border border-cyan-400 px-6 py-3 text-center text-sm font-semibold text-cyan-300 transition-colors hover:bg-cyan-500/10"
          >
            Compare Build Packages
          </Link>
        </div>
      </div>
    </section>
  );
}

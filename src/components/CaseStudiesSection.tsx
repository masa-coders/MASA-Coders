import Link from 'next/link';

const studies = [
  {
    title: 'D2C Store Rebuild',
    problem: 'Checkout drop-offs were hurting monthly revenue.',
    solution: 'We rebuilt UX flow, optimized performance, and added analytics funnels.',
    result: '+32% conversion in 8 weeks',
  },
  {
    title: 'AI Support Assistant',
    problem: 'Support tickets were piling up and response times were slow.',
    solution: 'We shipped a knowledge-grounded assistant with lead capture intents.',
    result: '41% fewer repetitive tickets',
  },
  {
    title: 'B2B SaaS MVP',
    problem: 'Founders needed to validate fast with limited budget.',
    solution: 'We delivered a scoped MVP with auth, billing, and usage analytics.',
    result: 'First paying users in 6 weeks',
  },
];

export default function CaseStudiesSection() {
  return (
    <section className="px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <p className="mb-3 text-xs uppercase tracking-[0.24em] text-accent">Case Studies</p>
          <h2 className="font-[var(--font-heading)] text-4xl font-bold text-white md:text-5xl">
            Proof That We Build for Real Outcomes
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {studies.map((study) => (
            <article key={study.title} className="rounded-xl border border-secondary bg-primary/70 p-6">
              <h3 className="mb-3 text-xl font-semibold text-white">{study.title}</h3>
              <p className="mb-2 text-sm text-gray-400"><span className="text-white">Problem:</span> {study.problem}</p>
              <p className="mb-2 text-sm text-gray-400"><span className="text-white">Solution:</span> {study.solution}</p>
              <p className="mb-5 text-sm font-semibold text-accent">Result: {study.result}</p>
              <Link href="/portfolio" className="text-sm font-semibold text-cyan-300 hover:text-cyan-200">
                Read Similar Projects →
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

import HeroSection from '@/components/HeroSection';
import ServicesSection from '@/components/ServicesSection';
import ProcessSection from '@/components/ProcessSection';
import CTASection from '@/components/CTASection';
import ContactForm from '@/components/ContactForm';
import StickyCTA from '@/components/StickyCTA';
import dynamic from 'next/dynamic';

const ChatBot = dynamic(() => import('@/components/ChatBot'), {
  ssr: false,
  loading: () => null,
});

export default function Home() {
  return (
    <div className="relative overflow-x-clip">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[-8rem] top-[10rem] h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute right-[-8rem] top-[42rem] h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute left-1/2 top-[76rem] h-72 w-72 -translate-x-1/2 rounded-full bg-emerald-400/10 blur-3xl" />
      </div>

      <HeroSection />

      <div className="mx-auto h-px w-[92%] max-w-6xl bg-gradient-to-r from-transparent via-cyan-300/35 to-transparent" />
      <ServicesSection />

      <div className="mx-auto h-px w-[92%] max-w-6xl bg-gradient-to-r from-transparent via-slate-500/40 to-transparent" />
      <ProcessSection />
      
      {/* Contact Section */}
      <section id="contact" className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <span className="inline-flex items-center rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 text-xs sm:text-sm text-cyan-100 mb-5">
              Start Your Project
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Get In Touch
            </h2>
            <p className="text-slate-300 text-lg">
              Ready to start your next project? Send us a message and we'll respond within 24 hours.
            </p>
          </div>
          <ContactForm />
        </div>
      </section>

      <CTASection />
      <ChatBot />
      <StickyCTA />
    </div>
  );
}

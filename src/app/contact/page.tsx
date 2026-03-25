import { Metadata } from 'next';
import ContactForm from '@/components/ContactForm';

export const metadata: Metadata = {
  title: 'Contact Us - MASA Coders',
  description: 'Get in touch with MASA Coders to discuss your project',
};

export default function ContactPage() {
  return (
    <div className="pt-20 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-primary to-secondary">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-white mb-4">Let's Work Together</h1>
          <p className="text-xl text-gray-400">
            Have a project in mind? We'd love to hear about it. Fill out the form below and we'll get back to you within 24 hours.
          </p>
        </div>

        {/* Contact Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-primary border border-secondary rounded-lg p-6 text-center">
            <div className="text-3xl mb-2">📧</div>
            <h3 className="text-white font-bold mb-2">Email</h3>
            <a
              href="mailto:masacoders@gmail.com"
              className="text-accent hover:text-blue-400 transition-colors"
            >
              masacoders@gmail.com
            </a>
          </div>

          <div className="bg-primary border border-secondary rounded-lg p-6 text-center">
            <div className="text-3xl mb-2">📱</div>
            <h3 className="text-white font-bold mb-2">Phone</h3>
            <a
              href="tel:+9779705478032"
              className="text-accent hover:text-blue-400 transition-colors"
            >
              +977 9705478032
            </a>
          </div>

          <div className="bg-primary border border-secondary rounded-lg p-6 text-center">
            <div className="text-3xl mb-2">💬</div>
            <h3 className="text-white font-bold mb-2">WhatsApp</h3>
            <a
              href="https://wa.me/9779705478032"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:text-blue-400 transition-colors"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-primary border border-secondary rounded-lg p-8">
          <h2 className="text-2xl font-bold text-white mb-6">Send us a Message</h2>
          <ContactForm />
        </div>

        {/* Additional Info */}
        <div className="mt-12 bg-accent/20 border border-accent/50 rounded-lg p-8 text-center">
          <h3 className="text-xl font-bold text-white mb-2">Schedule a Free Consultation</h3>
          <p className="text-gray-300 mb-4">
            Want to discuss your project in detail? We offer free 30-minute consultation calls.
          </p>
          <a
            href="#"
            className="inline-block bg-accent hover:bg-blue-600 text-white px-8 py-3 rounded-lg font-medium transition-colors"
          >
            Book a Call
          </a>
        </div>
      </div>
    </div>
  );
}

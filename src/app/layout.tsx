import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnalyticsProvider from '@/components/AnalyticsProvider';
import { Manrope, Sora } from 'next/font/google';

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-heading',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://masacoders.com'),
  title: 'MASA Coders | Build Digital Products That Actually Scale',
  description: 'Build digital products that scale - Web Development, AI Solutions, SaaS Development',
  keywords: 'web development nepal, AI solutions, SaaS development, startup tech partner, Next.js agency',
  authors: [{ name: 'MASA Coders' }],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'MASA Coders | Your dreams Our codes',
    description: 'Launch web, AI, and SaaS products with a startup-focused engineering team.',
    type: 'website',
    url: 'https://masacoders.com',
    images: ['/og-home.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MASA Coders',
    description: 'Your dreams Our codes',
    images: ['/og-home.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className={`${manrope.variable} ${sora.variable} bg-primary text-white`}>
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <AnalyticsProvider />
        <Navbar />
        <main id="main-content">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

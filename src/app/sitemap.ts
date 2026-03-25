import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://masacoders.com';
  const routes = [
    '',
    '/services',
    '/services/web-development',
    '/services/ai-solutions',
    '/services/saas-development',
    '/portfolio',
    '/pricing',
    '/contact',
    '/tools/estimator',
    '/tools/proposal',
  ];

  return routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: route === '' ? 1 : 0.7,
  }));
}

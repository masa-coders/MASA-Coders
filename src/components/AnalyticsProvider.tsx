'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useReportWebVitals } from 'next/web-vitals';

const sendEvent = (payload: Record<string, unknown>) => {
  const body = JSON.stringify(payload);

  if (navigator.sendBeacon) {
    const blob = new Blob([body], { type: 'application/json' });
    navigator.sendBeacon('/api/analytics/events', blob);
    return;
  }

  void fetch('/api/analytics/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  });
};

export default function AnalyticsProvider() {
  const pathname = usePathname();

  useEffect(() => {
    sendEvent({
      type: 'page_view',
      pathname,
      timestamp: Date.now(),
    });
  }, [pathname]);

  useReportWebVitals((metric) => {
    sendEvent({
      type: 'web_vital',
      metric: metric.name,
      value: metric.value,
      rating: metric.rating,
      id: metric.id,
      pathname,
      timestamp: Date.now(),
    });
  });

  return null;
}

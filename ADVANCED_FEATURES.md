# MASA Coders - Advanced Features & Enhancements

## 🤖 AI Chatbot Implementation

### Full ChatBot with AI

```bash
npm install openai axios
```

**Create `src/lib/openai.ts`:**

```typescript
import { OpenAI } from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const generateChatResponse = async (message: string): Promise<string> => {
  const response = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [
      {
        role: 'system',
        content: 'You are a helpful assistant for MASA Coders. Answer questions about web development, AI solutions, and SaaS development.'
      },
      {
        role: 'user',
        content: message
      }
    ],
    max_tokens: 200,
  });

  return response.choices[0]?.message?.content || 'Unable to process request';
};
```

**Create `src/app/api/chat/route.ts`:**

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { generateChatResponse } from '@/lib/openai';

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();
    
    if (!message || message.trim().length === 0) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const response = await generateChatResponse(message);
    
    return NextResponse.json(
      { response },
      { status: 200 }
    );
  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json(
      { error: 'Failed to process message' },
      { status: 500 }
    );
  }
}
```

## 📧 Email Notifications

### Setup NodeMailer

```bash
npm install nodemailer
```

**Create `src/lib/email.ts`:**

```typescript
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export const sendLeadNotification = async (
  name: string,
  email: string,
  message: string
) => {
  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'noreply@masacoders.com',
    to: process.env.ADMIN_EMAIL,
    subject: `New Lead: ${name}`,
    html: `
      <h2>New Lead Received</h2>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Message:</strong></p>
      <p>${message}</p>
      <a href="${process.env.NEXT_PUBLIC_API_URL}/admin">View in Dashboard</a>
    `,
  });

  // Send auto-reply to client
  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'noreply@masacoders.com',
    to: email,
    subject: 'We received your message - MASA Coders',
    html: `
      <h2>Thank you for reaching out!</h2>
      <p>Hi ${name},</p>
      <p>We've received your inquiry and will get back to you within 24 hours.</p>
      <p>Best regards,<br>MASA Coders Team</p>
    `,
  });
};
```

**Update `src/app/api/leads/route.ts`:**

```typescript
import { sendLeadNotification } from '@/lib/email';

// Inside POST handler, after saving lead:
await sendLeadNotification(sanitizedName, sanitizedEmail, sanitizedMessage);
```

## 💳 Stripe Payment Integration

### Setup Stripe

```bash
npm install stripe @stripe/react-stripe-js @stripe/js
```

**Create `src/lib/stripe.ts`:**

```typescript
import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
});

export const createPaymentIntent = async (amount: number, email: string) => {
  return await stripe.paymentIntents.create({
    amount: Math.round(amount * 100), // Convert to cents
    currency: 'npr',
    metadata: { email },
  });
};
```

**Create `src/app/api/payments/intent/route.ts`:**

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createPaymentIntent } from '@/lib/stripe';

export async function POST(request: NextRequest) {
  try {
    const { amount, email } = await request.json();

    const intent = await createPaymentIntent(amount, email);

    return NextResponse.json({
      clientSecret: intent.client_secret,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Payment setup failed' },
      { status: 500 }
    );
  }
}
```

## 📱 SMS Notifications

### Setup Twilio

```bash
npm install twilio
```

**Create `src/lib/sms.ts`:**

```typescript
import twilio from 'twilio';

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

export const sendSMS = async (to: string, message: string) => {
  return await client.messages.create({
    body: message,
    from: process.env.TWILIO_PHONE_NUMBER,
    to,
  });
};
```

## 🔗 CRM Integration

### HubSpot Integration

```bash
npm install @hubspot/api-client
```

**Create `src/lib/hubspot.ts`:**

```typescript
import { Client } from '@hubspot/api-client';

const hubspotClient = new Client({
  accessToken: process.env.HUBSPOT_ACCESS_TOKEN,
});

export const createHubSpotContact = async (
  name: string,
  email: string,
  message: string
) => {
  return await hubspotClient.crm.contacts.basicApi.create({
    properties: [
      { name: 'firstname', value: name.split(' ')[0] },
      { name: 'lastname', value: name.split(' ')[1] || '' },
      { name: 'email', value: email },
      { name: 'notes', value: message },
    ],
  });
};
```

## 📊 Analytics Dashboard

### Create Analytics Page

**`src/app/analytics/page.tsx`:**

```typescript
import { Metadata } from 'next';
import { supabaseAdmin } from '@/lib/supabase';

export const metadata: Metadata = {
  title: 'Analytics - MASA Coders',
};

export default async function AnalyticsPage() {
  const admin = supabaseAdmin();
  
  // Get statistics
  const { data: leads } = await admin
    .from('leads')
    .select('created_at, contacted');

  const totalLeads = leads?.length || 0;
  const contactedLeads = leads?.filter(l => l.contacted).length || 0;
  
  const leadsThisMonth = leads?.filter(l => {
    const date = new Date(l.created_at);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).length || 0;

  return (
    <div className="pt-20 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-8">Analytics</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-primary border border-secondary rounded-lg p-6">
            <h3 className="text-gray-400 text-sm">Total Leads</h3>
            <p className="text-4xl font-bold text-white mt-2">{totalLeads}</p>
          </div>
          
          <div className="bg-primary border border-secondary rounded-lg p-6">
            <h3 className="text-gray-400 text-sm">Contacted</h3>
            <p className="text-4xl font-bold text-accent mt-2">{contactedLeads}</p>
            <p className="text-xs text-gray-400 mt-2">
              {((contactedLeads / totalLeads) * 100 || 0).toFixed(1)}% conversion
            </p>
          </div>
          
          <div className="bg-primary border border-secondary rounded-lg p-6">
            <h3 className="text-gray-400 text-sm">This Month</h3>
            <p className="text-4xl font-bold text-success mt-2">{leadsThisMonth}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
```

## 🔔 Push Notifications

### Setup Web Push

```bash
npm install web-push
```

**Create `src/lib/push.ts`:**

```typescript
import webpush from 'web-push';

webpush.setVapidDetails(
  process.env.VAPID_SUBJECT || '',
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '',
  process.env.VAPID_PRIVATE_KEY || ''
);

export const sendPushNotification = async (
  subscription: any,
  message: string
) => {
  return await webpush.sendNotification(
    subscription,
    JSON.stringify({
      title: 'MASA Coders',
      body: message,
      icon: '/logo.png',
    })
  );
};
```

## 🎯 A/B Testing

### Setup Variant Testing

**Create `src/lib/testing.ts`:**

```typescript
export const getVariant = (userId: string, testName: string): 'A' | 'B' => {
  const hash = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const variantHash = (hash + testName.length) % 2;
  return variantHash === 0 ? 'A' : 'B';
};

export const trackTest = async (testName: string, variant: string) => {
  await fetch('/api/analytics/test', {
    method: 'POST',
    body: JSON.stringify({ testName, variant }),
  });
};
```

## 🌐 Multi-Language Support

### Setup i18n

```bash
npm install next-intl
```

**Create `src/lib/i18n.ts`:**

```typescript
export const translations = {
  en: {
    nav_services: 'Services',
    nav_portfolio: 'Portfolio',
    hero_headline: 'Build Digital Products That Actually Scale',
  },
  es: {
    nav_services: 'Servicios',
    nav_portfolio: 'Portafolio',
    hero_headline: 'Construye Productos Digitales Que Realmente Escalen',
  },
  np: {
    nav_services: 'सेवाहरू',
    nav_portfolio: 'पोर्टफोलिओ',
    hero_headline: 'डिजिटल उत्पादन बनाउनुहोस् जो वास्तवमा स्केल गर्दछ',
  },
};
```

---

**Need more features?** Review these resources:
- [Next.js Plugins](https://nextjs.org/docs/app/extending-nextjs/plugins)
- [API Integrations](https://www.npmjs.com/search?q=api+client)
- [Authentication](https://nextjs.org/docs/app/building-your-application/authentication)

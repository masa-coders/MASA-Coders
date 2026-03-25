import { NextRequest, NextResponse } from 'next/server';
import { successResponse, errorResponse } from '@/lib/utils';

type Intent = 'pricing' | 'timeline' | 'services' | 'book_call' | 'contact' | 'general';

const detectIntent = (message: string): Intent => {
  const text = message.toLowerCase();
  if (text.includes('price') || text.includes('cost') || text.includes('budget')) return 'pricing';
  if (text.includes('timeline') || text.includes('how long')) return 'timeline';
  if (text.includes('service') || text.includes('web') || text.includes('ai') || text.includes('saas')) return 'services';
  if (text.includes('book') || text.includes('call') || text.includes('meeting')) return 'book_call';
  if (text.includes('contact') || text.includes('email')) return 'contact';
  return 'general';
};

const replies: Record<Intent, string> = {
  pricing:
    'Our projects usually start from Rs 15,000 and scale based on scope. Use our estimator for a quick range, then book a free strategy call for exact pricing.',
  timeline:
    'Typical delivery time is 1-2 weeks for starter builds, 3-6 weeks for business apps, and 6-12 weeks for SaaS MVPs.',
  services:
    'We help with Web Development, AI Solutions, and SaaS Platforms. If you share your goal, I can suggest the best starting package.',
  book_call:
    'Great choice. You can book directly at https://calendly.com and we will help you with roadmap + budget breakdown.',
  contact:
    'You can share your name, email, and brief idea right here. I can capture it instantly for our team.',
  general:
    'I can help with pricing, timelines, service selection, and project planning. What are you building right now?',
};

const generateAiReply = async (message: string) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return null;
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_CHAT_MODEL || 'gpt-4o-mini',
      temperature: 0.4,
      max_tokens: 280,
      messages: [
        {
          role: 'system',
          content:
            'You are MASA Coders assistant. Be concise, helpful, and conversion-focused. Services: Web Development, AI Solutions, SaaS Development. Currency: NPR (Rs). Encourage users to share name/email/project for callback when relevant.',
        },
        { role: 'user', content: message },
      ],
    }),
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content?.trim() || null;
};

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();

    if (!message || typeof message !== 'string' || message.length > 2000) {
      return NextResponse.json(errorResponse('Message is required'), { status: 400 });
    }

    const intent = detectIntent(message);
    const aiReply = await generateAiReply(message);

    return NextResponse.json(
      successResponse(
        {
          intent,
          reply: aiReply || replies[intent],
          shouldCaptureLead: intent === 'contact' || intent === 'book_call',
          mode: aiReply ? 'ai' : 'fallback',
        },
        'Chat response generated'
      ),
      { status: 200 }
    );
  } catch {
    return NextResponse.json(errorResponse('Internal server error'), { status: 500 });
  }
}

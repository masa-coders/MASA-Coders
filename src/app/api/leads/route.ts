import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { validateEmail, validateName, validateMessage, sanitizeString, errorResponse, successResponse } from '@/lib/utils';
import { v4 as uuidv4 } from 'uuid';
import { checkRateLimit } from '@/lib/rate-limit';
import { createAuditLog, enqueueAutomationTask } from '@/lib/ops';
import { logError, logInfo } from '@/lib/monitoring';
import { canSendEmail, sendLeadConfirmationEmail, sendLeadNotificationEmail } from '@/lib/email';

const computeLeadScore = (source: string, budgetRange: string, projectType: string) => {
  let score = 40;
  if (source === 'referral') score += 20;
  if (source === 'chatbot') score += 10;
  if (budgetRange.includes('150,000+')) score += 30;
  if (budgetRange.includes('50,000')) score += 15;
  if (projectType.toLowerCase().includes('saas')) score += 15;
  if (projectType.toLowerCase().includes('ai')) score += 10;
  return Math.min(score, 100);
};

const mapScoreToPriority = (score: number): 'low' | 'medium' | 'high' => {
  if (score >= 75) return 'high';
  if (score >= 50) return 'medium';
  return 'low';
};

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const forwardedIp = request.headers.get('x-forwarded-for') || 'unknown';
    const ip = forwardedIp.split(',')[0].trim();
    const rate = await checkRateLimit(`lead:${ip}`, 8, 60000);
    if (!rate.allowed) {
      return NextResponse.json(
        errorResponse('Too many requests. Please try again later.', 429),
        { status: 429 }
      );
    }

    const body = await request.json();
    const { name, email, message, source, projectType, budgetRange } = body;

    // Validation
    if (!validateName(name)) {
      return NextResponse.json(
        errorResponse('Invalid name. Must be 2-50 characters.'),
        { status: 400 }
      );
    }

    if (!validateEmail(email)) {
      return NextResponse.json(
        errorResponse('Invalid email address.'),
        { status: 400 }
      );
    }

    if (!validateMessage(message)) {
      return NextResponse.json(
        errorResponse('Invalid message. Must be 10-1000 characters.'),
        { status: 400 }
      );
    }

    // Sanitize inputs
    const sanitizedName = sanitizeString(name);
    const sanitizedEmail = sanitizeString(email);
    const sanitizedMessage = sanitizeString(message);
    const sanitizedSource = sanitizeString(source || 'website');
    const sanitizedProjectType = sanitizeString(projectType || 'Web Development');
    const sanitizedBudgetRange = sanitizeString(budgetRange || 'Unknown');
    const leadScore = computeLeadScore(sanitizedSource, sanitizedBudgetRange, sanitizedProjectType);
    const nextFollowUpAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();

    const leadId = uuidv4();

    // Insert into Supabase
    const admin = supabaseAdmin();
    const { error } = await admin
      .from('leads')
      .insert({
        id: leadId,
        name: sanitizedName,
        email: sanitizedEmail,
        message: sanitizedMessage,
        contacted: false,
        stage: 'new',
        priority: mapScoreToPriority(leadScore),
        source: sanitizedSource,
        tags: [sanitizedProjectType, sanitizedBudgetRange],
        lead_score: leadScore,
        next_follow_up_at: nextFollowUpAt,
        created_at: new Date().toISOString(),
      });

    if (error) {
      logError('lead.create.supabase_error', error, { email: sanitizedEmail });

      if (process.env.NODE_ENV !== 'production') {
        return NextResponse.json(
          successResponse(
            { message: 'Lead saved in demo mode', leadId, demoMode: true },
            'Lead created'
          ),
          { status: 201 }
        );
      }

      return NextResponse.json(
        errorResponse('Failed to save lead. Please try again.'),
        { status: 500 }
      );
    }

    await createAuditLog('lead_created', 'public_form', leadId, {
      source: sanitizedSource,
      projectType: sanitizedProjectType,
      budgetRange: sanitizedBudgetRange,
      leadScore,
    });

    await enqueueAutomationTask('lead_followup_email', {
      leadId,
      email: sanitizedEmail,
      name: sanitizedName,
    });

    await enqueueAutomationTask('lead_sla_reminder', {
      leadId,
      nextFollowUpAt,
    });

    if (canSendEmail()) {
      try {
        await sendLeadNotificationEmail({
          leadId,
          name: sanitizedName,
          email: sanitizedEmail,
          message: sanitizedMessage,
          projectType: sanitizedProjectType,
          budgetRange: sanitizedBudgetRange,
          source: sanitizedSource,
        });

        await sendLeadConfirmationEmail(sanitizedEmail, sanitizedName);
      } catch (emailError) {
        logError('lead.create.email_failed', emailError, { leadId, email: sanitizedEmail });
        return NextResponse.json(
          errorResponse('Your lead was saved, but email delivery failed. Please verify SMTP and CONTACT_INBOX_EMAIL settings.'),
          { status: 502 }
        );
      }
    }

    logInfo('lead.create.success', { leadId, source: sanitizedSource });

    return NextResponse.json(
      successResponse({ message: 'Lead saved successfully', leadId }, 'Lead created'),
      { status: 201 }
    );
  } catch (error) {
    logError('lead.create.unhandled_error', error);
    return NextResponse.json(
      errorResponse('Internal server error'),
      { status: 500 }
    );
  }
}

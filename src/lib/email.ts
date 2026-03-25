import nodemailer from 'nodemailer';

const getSmtpConfig = () => {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || '587');
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  if (!host || !user || !pass || Number.isNaN(port)) {
    return null;
  }

  return { host, port, user, pass, secure };
};

const getFromAddress = () => {
  return process.env.SMTP_FROM || process.env.SMTP_USER || 'noreply@masacoders.com';
};

const getLeadInboxAddress = () => {
  return process.env.CONTACT_INBOX_EMAIL || process.env.SMTP_TO || process.env.SMTP_USER || '';
};

export const canSendEmail = () => {
  return Boolean(getSmtpConfig());
};

const createTransport = () => {
  const config = getSmtpConfig();
  if (!config) {
    throw new Error('SMTP configuration is incomplete.');
  }

  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });
};

const escapeHtml = (value: string) => {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

export const sendPasswordResetEmail = async (to: string, resetUrl: string) => {
  const transport = createTransport();

  const safeUrl = escapeHtml(resetUrl);
  await transport.sendMail({
    from: getFromAddress(),
    to,
    subject: 'Reset your MASA Coders password',
    text: `We received a request to reset your MASA Coders account password.\n\nUse this link to reset your password:\n${resetUrl}\n\nThis link expires in 1 hour. If you did not request this, you can ignore this email.`,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.5;color:#0f172a;max-width:600px;margin:0 auto;">
        <h2 style="margin-bottom:12px;">Reset your password</h2>
        <p>We received a request to reset your MASA Coders account password.</p>
        <p>
          <a href="${safeUrl}" style="display:inline-block;padding:10px 16px;background:#1d9bf0;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:700;">
            Reset Password
          </a>
        </p>
        <p style="font-size:14px;color:#334155;">This link expires in 1 hour. If you did not request this, you can ignore this email.</p>
      </div>
    `,
  });
};

export const sendVerificationEmail = async (to: string, verifyUrl: string) => {
  const transport = createTransport();

  const safeUrl = escapeHtml(verifyUrl);
  await transport.sendMail({
    from: getFromAddress(),
    to,
    subject: 'Verify your MASA Coders email address',
    text: `Welcome to MASA Coders.\n\nPlease verify your email address using this link:\n${verifyUrl}\n\nThis verification link expires in 24 hours.`,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.5;color:#0f172a;max-width:600px;margin:0 auto;">
        <h2 style="margin-bottom:12px;">Verify your email</h2>
        <p>Welcome to MASA Coders. Please confirm your email address to secure your account.</p>
        <p>
          <a href="${safeUrl}" style="display:inline-block;padding:10px 16px;background:#14b8a6;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:700;">
            Verify Email
          </a>
        </p>
        <p style="font-size:14px;color:#334155;">This link expires in 24 hours.</p>
      </div>
    `,
  });
};

interface LeadNotificationInput {
  leadId: string;
  name: string;
  email: string;
  message: string;
  projectType: string;
  budgetRange: string;
  source: string;
}

export const sendLeadNotificationEmail = async (input: LeadNotificationInput) => {
  const inbox = getLeadInboxAddress();
  if (!inbox) {
    throw new Error('Lead inbox email is not configured. Set CONTACT_INBOX_EMAIL or SMTP_TO.');
  }

  const transport = createTransport();
  const safeName = escapeHtml(input.name);
  const safeEmail = escapeHtml(input.email);
  const safeMessage = escapeHtml(input.message);
  const safeProjectType = escapeHtml(input.projectType);
  const safeBudgetRange = escapeHtml(input.budgetRange);
  const safeSource = escapeHtml(input.source);

  await transport.sendMail({
    from: getFromAddress(),
    to: inbox,
    replyTo: input.email,
    subject: `New lead from ${input.name} (${input.projectType})`,
    text: `New lead received\n\nLead ID: ${input.leadId}\nName: ${input.name}\nEmail: ${input.email}\nSource: ${input.source}\nProject Type: ${input.projectType}\nBudget: ${input.budgetRange}\n\nMessage:\n${input.message}`,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.5;color:#0f172a;max-width:680px;margin:0 auto;">
        <h2 style="margin-bottom:12px;">New Lead Received</h2>
        <p><strong>Lead ID:</strong> ${input.leadId}</p>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Source:</strong> ${safeSource}</p>
        <p><strong>Project Type:</strong> ${safeProjectType}</p>
        <p><strong>Budget:</strong> ${safeBudgetRange}</p>
        <p><strong>Message:</strong></p>
        <div style="padding:12px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;white-space:pre-wrap;">${safeMessage}</div>
      </div>
    `,
  });
};

export const sendLeadConfirmationEmail = async (to: string, name: string) => {
  const transport = createTransport();
  const safeName = escapeHtml(name);

  await transport.sendMail({
    from: getFromAddress(),
    to,
    subject: 'We received your message - MASA Coders',
    text: `Hi ${name},\n\nThanks for contacting MASA Coders. We received your inquiry and will reply within one business day.\n\nBest,\nMASA Coders`,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.5;color:#0f172a;max-width:680px;margin:0 auto;">
        <h2 style="margin-bottom:12px;">Thanks for reaching out</h2>
        <p>Hi ${safeName},</p>
        <p>We received your message and our team will reply within one business day.</p>
        <p>Best,<br/>MASA Coders</p>
      </div>
    `,
  });
};
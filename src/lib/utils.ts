/**
 * Utility functions for the application
 */

// Input validation
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateName = (name: string): boolean => {
  return name.trim().length >= 2 && name.trim().length <= 50;
};

export const validateMessage = (message: string): boolean => {
  return message.trim().length >= 10 && message.trim().length <= 1000;
};

// Sanitize strings to prevent XSS
export const sanitizeString = (str: string): string => {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

// Format date
export const formatDate = (date: string | Date): string => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

// Format time ago
export const formatTimeAgo = (date: string | Date): string => {
  const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
  
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + ' years ago';
  
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + ' months ago';
  
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + ' days ago';
  
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + ' hours ago';
  
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + ' minutes ago';
  
  return Math.floor(seconds) + ' seconds ago';
};

// Format currency (NPR)
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-NP', {
    style: 'currency',
    currency: 'NPR',
    minimumFractionDigits: 0,
  }).format(amount);
};

// Calculate cost estimate
export const calculateEstimate = (basePrice: number, multipliers: number[]): { min: number; max: number } => {
  const totalMultiplier = multipliers.reduce((a, b) => a * b, 1);
  return {
    min: Math.round(basePrice * totalMultiplier * 0.8),
    max: Math.round(basePrice * totalMultiplier * 1.2),
  };
};

// Generate proposal text
export const generateProposal = (
  clientName: string,
  projectType: string,
  description: string,
  estimatedCost: number
): string => {
  return `
PROPOSAL FOR ${clientName}

PROJECT: ${projectType}
DESCRIPTION: ${description}

ESTIMATED BUDGET: Rs ${estimatedCost.toLocaleString()}

SCOPE OF WORK:
- Initial consultation and project planning
- Design and prototyping
- Development and implementation
- Testing and quality assurance
- Deployment and launch support

TIMELINE: 4-12 weeks (depending on complexity)

NEXT STEPS:
1. Schedule a free consultation call
2. Define detailed requirements
3. Finalize scope and timeline
4. Begin development

Contact us to proceed!
  `;
};

// API response formatter
export const successResponse = (data: any, message: string = 'Success') => {
  return {
    success: true,
    message,
    data,
  };
};

export const errorResponse = (message: string, statusCode: number = 400) => {
  return {
    success: false,
    message,
    statusCode,
  };
};

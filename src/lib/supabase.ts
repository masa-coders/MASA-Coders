import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://placeholder.supabase.co';
const DEFAULT_ANON_KEY = 'placeholder-anon-key';
const DEFAULT_SERVICE_KEY = 'placeholder-service-role-key';

const isPlaceholderValue = (value: string | undefined) => {
  if (!value) return true;
  const normalized = value.trim().toLowerCase();
  return (
    normalized.length === 0 ||
    normalized === DEFAULT_SERVICE_KEY ||
    normalized.includes('your_supabase_service_role_key') ||
    normalized.includes('placeholder')
  );
};

const getSafeUrl = (value: string | undefined) => {
  if (!value) return DEFAULT_SUPABASE_URL;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return value;
    }
    return DEFAULT_SUPABASE_URL;
  } catch {
    return DEFAULT_SUPABASE_URL;
  }
};

// Initialize Supabase client
const supabaseUrl = getSafeUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || DEFAULT_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

// Service role client (server-side only)
export const supabaseAdmin = () => {
  if (typeof window !== 'undefined') {
    throw new Error('supabaseAdmin should only be used server-side');
  }

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const keyToUse: string = !isPlaceholderValue(serviceKey)
    ? String(serviceKey)
    : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || DEFAULT_ANON_KEY;
  
  return createClient(
    supabaseUrl,
    keyToUse
  );
};

// Database types
export interface Lead {
  id: string;
  name: string;
  email: string;
  message: string;
  contacted: boolean;
  source?: string;
  priority?: 'low' | 'medium' | 'high';
  stage?: 'new' | 'qualified' | 'proposal_sent' | 'won' | 'lost';
  tags?: string[];
  notes?: string | null;
  contacted_at?: string | null;
  estimated_value?: number | null;
  lead_score?: number | null;
  next_follow_up_at?: string | null;
  responded_at?: string | null;
  deleted_at?: string | null;
  created_at: string;
}

export interface AdminUser {
  id: string;
  username: string;
  password_hash: string;
  created_at: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  image_url: string;
  tech_stack: string[];
  link: string;
  created_at: string;
}

# MASA Coders - Database Setup Guide

## 🗄️ Database Architecture

### Schema Overview

```
Database: masa_coders
├── Table: leads
│   ├── id (UUID) - Primary Key
│   ├── name (TEXT) - Client name
│   ├── email (TEXT) - Client email
│   ├── message (TEXT) - Inquiry message
│   ├── contacted (BOOLEAN) - Contact status
│   └── created_at (TIMESTAMP) - Creation date
│
└── Table: projects (optional)
    ├── id (UUID) - Primary Key
    ├── title (TEXT)
    ├── description (TEXT)
    ├── image_url (TEXT)
    ├── tech_stack (JSONB)
    ├── link (TEXT)
    └── created_at (TIMESTAMP)
```

## 🚀 Setup Instructions

### Step 1: Create Supabase Account

1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up with email or OAuth
4. Create a new organization
5. Create a new project
   - Project name: `masa-coders`
   - Password: Generate strong password
   - Region: Choose nearest to your users
   - Pricing: Free tier is sufficient

### Step 2: Create Tables

Go to **SQL Editor** in Supabase dashboard and run:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create leads table
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL CHECK (email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  message TEXT NOT NULL,
  contacted BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX idx_leads_email ON leads(email);
CREATE INDEX idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX idx_leads_contacted ON leads(contacted);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_leads_updated_at BEFORE UPDATE ON leads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Optional: Create projects table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT,
  tech_stack JSONB DEFAULT '[]'::jsonb,
  link TEXT,
  featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

CREATE INDEX idx_projects_featured ON projects(featured);
CREATE INDEX idx_projects_created_at ON projects(created_at DESC);

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Optional: Create admin_users table
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

CREATE INDEX idx_admin_users_username ON admin_users(username);
```

### Step 3: Enable Row Level Security (RLS)

```sql
-- Enable RLS for all tables
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts for leads (form submission)
CREATE POLICY "allow_public_inserts" ON leads
  FOR INSERT
  WITH CHECK (true);

-- Allow anonymous view all (for dashboard if public)
CREATE POLICY "allow_public_reads" ON leads
  FOR SELECT
  USING (true);

-- Allow authenticated users full access using service role
CREATE POLICY "allow_authenticated_all" ON leads
  FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Projects: Allow public reads
CREATE POLICY "allow_public_reads_projects" ON projects
  FOR SELECT
  USING (true);

-- Admin users: Allow authenticated access only
CREATE POLICY "allow_authenticated_admin" ON admin_users
  FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');
```

### Step 4: Get API Keys

In Supabase dashboard:

1. Go to **Settings** → **API**
2. Copy the following and add to `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL` - URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` - anon public
   - `SUPABASE_SERVICE_ROLE_KEY` - service_role (keep secret!)

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

### Step 5: Backup & Restore

**Create Backup:**
```bash
# Using pg_dump
pg_dump "postgresql://postgres:password@db.supabase.co:5432/postgres" \
  -Fc -f backup.dump
```

**Restore Backup:**
```bash
# Using pg_restore
pg_restore -d "postgresql://postgres:password@db.supabase.co:5432/postgres" \
  backup.dump
```

## 📊 Sample Data

Insert sample data for testing:

```sql
-- Insert sample leads
INSERT INTO leads (name, email, message) VALUES
  ('Alice Johnson', 'alice@example.com', 'I need a web application for my startup'),
  ('Bob Smith', 'bob@example.com', 'Interested in AI solutions for our business'),
  ('Carol White', 'carol@example.com', 'Looking for a SaaS platform development');

-- Insert sample projects
INSERT INTO projects (title, description, tech_stack, link, featured) VALUES
  ('E-Commerce Platform', 'Full-featured online store', '["Next.js", "PostgreSQL", "Stripe"]', '#', true),
  ('AI Chatbot System', 'Customer support chatbot', '["Python", "React", "OpenAI"]', '#', true),
  ('Analytics Dashboard', 'Real-time data visualization', '["Next.js", "Supabase", "Chart.js"]', '#', false);
```

## 🔑 Environment Variables Reference

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# JWT Configuration
JWT_SECRET=your-super-secret-key-min-32-characters-long
JWT_EXPIRY=7d

# Admin Credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-secure-password-here

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development
```

## 🔍 Useful Queries

### Get all leads
```sql
SELECT * FROM leads ORDER BY created_at DESC;
```

### Get new (uncontacted) leads
```sql
SELECT * FROM leads WHERE contacted = false ORDER BY created_at DESC;
```

### Get leads from last 7 days
```sql
SELECT * FROM leads WHERE created_at > NOW() - INTERVAL '7 days' ORDER BY created_at DESC;
```

### Mark multiple leads as contacted
```sql
UPDATE leads SET contacted = true WHERE created_at < NOW() - INTERVAL '30 days';
```

### Get statistics
```sql
SELECT 
  COUNT(*) as total_leads,
  COUNT(CASE WHEN contacted = true THEN 1 END) as contacted,
  COUNT(CASE WHEN contacted = false THEN 1 END) as new
FROM leads;
```

### Delete old leads
```sql
DELETE FROM leads WHERE created_at < NOW() - INTERVAL '1 year';
```

## 🔐 Security Considerations

1. **RLS Policies** - Always enable Row Level Security
2. **Anon Key** - Only for public operations (form inserts)
3. **Service Role Key** - Only on backend, never expose to client
4. **Rate Limiting** - Implement in your API routes
5. **Input Validation** - Validate all user inputs
6. **CORS** - Configure appropriately
7. **Backups** - Enable point-in-time recovery

## 📈 Performance Optimization

1. **Indexes** - Already created on frequently queried columns
2. **Connection Pooling** - Supabase handles automatically
3. **Query Optimization** - Use SELECT and WHERE clauses efficiently
4. **Caching** - Consider Redis for frequently accessed data
5. **Batch Operations** - Insert/update multiple records at once

```sql
-- Example: Batch insert
INSERT INTO leads (name, email, message) VALUES
  ('Name1', 'email1@example.com', 'Message 1'),
  ('Name2', 'email2@example.com', 'Message 2'),
  ('Name3', 'email3@example.com', 'Message 3');
```

## 🛠️ Maintenance Tasks

### Weekly
- Monitor lead volume
- Check for spam submissions
- Review uncontacted leads

### Monthly
- Analyze lead quality
- Backup important data
- Review performance metrics

### Quarterly
- Archive old leads (1+ year)
- Update indexes
- Review storage usage

## 📞 Support

- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs)
- [Supabase Discord Community](https://discord.supabase.io)

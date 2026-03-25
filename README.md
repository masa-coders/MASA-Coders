# MASA Coders - Complete SaaS Website

> Your dreams Our codes

A production-ready, high-converting SaaS website built with modern technologies. Features lead capture, admin dashboard, pricing pages, portfolio, and advanced tools.

## 🚀 Features

### ✅ Core Features
- **High-Converting Landing Page** - Hero section, services showcase, process flow
- **Lead Capture System** - Contact form with validation and database storage
- **Admin Dashboard** - Manage all leads, mark as contacted, delete
- **Portfolio Page** - Showcase your projects and work
- **Pricing Page** - Transparent pricing in Nepali Rupees
- **Security** - Input validation, XSS prevention, rate limiting

### 🤖 Advanced Features
- **Project Cost Estimator** - Calculate project costs based on features
- **Auto Proposal Generator** - Generate proposals from user input
- **Chatbot Widget** - Basic AI assistant for customer queries
- **SEO Optimization** - Meta tags, Open Graph, structured data

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Smooth animations
- **React** - UI components

### Backend
- **Next.js API Routes** - Serverless functions
- **Node.js** - Runtime environment

### Database
- **Supabase / PostgreSQL** - Cloud database (recommended)
- **UUID** - Unique identifiers

### Authentication
- **JWT** - Token-based authentication
- **HTTP-only Cookies** - Secure token storage

### Deployment
- **Vercel** - Frontend hosting (recommended)
- **Supabase** - Database hosting

## 📦 Project Structure

```
MASA-coders/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── leads/              # Lead capture API
│   │   │   ├── admin/              # Admin APIs
│   │   │   │   ├── login/          # Authentication
│   │   │   │   ├── logout/         # Logout
│   │   │   │   └── leads/          # Lead management
│   │   │   └── tools/              # Advanced tools
│   │   │       ├── estimator/      # Cost estimator
│   │   │       └── proposal/       # Proposal generator
│   │   ├── admin/                  # Admin pages
│   │   │   ├── page.tsx            # Dashboard
│   │   │   └── login/              # Login page
│   │   ├── portfolio/              # Portfolio page
│   │   ├── pricing/                # Pricing page
│   │   ├── contact/                # Contact page
│   │   ├── tools/                  # Tools pages
│   │   ├── layout.tsx              # Root layout
│   │   ├── page.tsx                # Home page
│   │   └── globals.css             # Global styles
│   ├── components/
│   │   ├── Navbar.tsx              # Navigation bar
│   │   ├── Footer.tsx              # Footer
│   │   ├── HeroSection.tsx         # Hero banner
│   │   ├── ServicesSection.tsx     # Services showcase
│   │   ├── ProcessSection.tsx      # Process flow
│   │   ├── CTASection.tsx          # Call to action
│   │   ├── ContactForm.tsx         # Contact form
│   │   ├── PricingCards.tsx        # Pricing display
│   │   ├── PortfolioGrid.tsx       # Portfolio grid
│   │   ├── ChatBot.tsx             # Chatbot widget
│   │   ├── AdminDashboard.tsx      # Admin interface
│   │   ├── CostEstimatorForm.tsx   # Cost calculator
│   └── lib/
│       ├── supabase.ts             # Supabase client
│       ├── auth.ts                 # Authentication utils
│       ├── constants.ts            # App constants
│       └── utils.ts                # Helper functions
├── public/                         # Static assets
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
├── postcss.config.js
└── .env.local.example

```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account (free tier available)
- Vercel account (free tier available)

### 1. Clone & Setup

```bash
# Navigate to project
cd MASA-coders

# Install dependencies
npm install

# Copy environment template
cp .env.local.example .env.local

# Edit environment variables
nano .env.local  # or edit in VS Code
```

### 2. Supabase Setup

**Create a new project at [supabase.com](https://supabase.com)**

Run these SQL queries in the Supabase SQL editor:

```sql
-- Create leads table
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  contacted BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create index for queries
CREATE INDEX idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX idx_leads_contacted ON leads(contacted);

-- Enable Row Level Security (RLS)
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts (for form submission)
CREATE POLICY "Allow anonymous form submission"
ON leads FOR INSERT
WITH CHECK (true);

-- Allow authenticated reads
CREATE POLICY "Allow authenticated reads"
ON leads FOR SELECT
TO authenticated
USING (true);

-- Allow authenticated updates
CREATE POLICY "Allow authenticated updates"
ON leads FOR UPDATE
TO authenticated
USING (true);

-- Allow authenticated deletes
CREATE POLICY "Allow authenticated deletes"
ON leads FOR DELETE
TO authenticated
USING (true);
```

### 3. Environment Variables

Update `.env.local`:

```env
# Supabase (from project settings)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# JWT (generate a strong secret)
JWT_SECRET=your_secret_key_min_32_characters_long
JWT_EXPIRY=7d

# Admin Credentials (change in production!)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=password

# Node Environment
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### 4. Run Locally

```bash
# Start development server
npm run dev

# Open browser
# http://localhost:3000
```

### 5. Run Database Migrations (Supabase CLI)

Before running migrations, link your project ref once:

```bash
# Set your project ref in .env.local first
# SUPABASE_PROJECT_REF=your_project_ref

npm run db:link
npm run db:migrate
```

If your project is not linked yet, `db:migrate` will fail with `Cannot find project ref. Have you run supabase link?`.
If Supabase auth is missing, run `npx -y supabase login` once, or set `SUPABASE_ACCESS_TOKEN` in your shell before migrations.

**Admin Dashboard:**
- URL: `http://localhost:3000/admin`
- Username: `admin`
- Password: `password`

## 📝 API Endpoints

### Public Endpoints

#### POST `/api/leads`
Create a new lead
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "message": "I'd like to know more about your services"
}
```

#### POST `/api/tools/estimator`
Calculate project cost estimate
```json
{
  "projectType": "Web Application",
  "features": ["Frontend + Backend", "Database Integration", "API Development"]
}
```

#### POST `/api/tools/proposal`
Generate project proposal
```json
{
  "clientName": "John Doe",
  "projectType": "Web Application",
  "description": "E-commerce platform",
  "estimatedCost": 100000
}
```

### Protected Endpoints (Requires Authentication)

#### POST `/api/admin/login`
Admin login
```json
{
  "username": "admin",
  "password": "password"
}
```

#### POST `/api/admin/logout`
Admin logout (requires auth token)

#### GET `/api/admin/leads`
Get all leads (requires auth token)

#### PUT `/api/admin/leads/[id]`
Update lead (mark as contacted)
```json
{
  "contacted": true
}
```

#### DELETE `/api/admin/leads/[id]`
Delete a lead (requires auth token)

## 🔐 Security Best Practices

✅ **Implemented:**
- Input validation on all forms
- XSS prevention via input sanitization
- SQL injection prevention (Supabase handles)
- Rate limiting on API endpoints
- JWT authentication for admin panel
- HTTP-only cookies for token storage
- CORS headers configured
- Environment variables for secrets
- TypeScript for type safety

⚠️ **Additional for Production:**
- Use `bcryptjs` for password hashing (included but needs integration)
- Enable HTTPS
- Set `secure: true` in cookie config
- Use strong JWT_SECRET (32+ characters)
- Implement email verification
- Add CAPTCHA to contact form
- Enable Supabase RLS policies
- Set up WAF (Web Application Firewall)
- Monitor for attack patterns

## 🎨 Customization

### Update Company Info

**In `src/lib/constants.ts`:**
```typescript
export const SERVICES = [
  // Edit service descriptions
];

export const PRICING = {
  // Update pricing tiers
};

export const PROCESS_STEPS = [
  // Customize process
];
```

### Update Colors

**In `tailwind.config.ts`:**
```typescript
colors: {
  primary: '#0f172a',    // Dark navy
  secondary: '#1e293b',  // Slightly lighter navy
  accent: '#3b82f6',     // Blue
}
```

### Update Copy & Content

Edit component text directly or store in `src/lib/constants.ts`

## 📊 Database Queries

### Get all new leads
```sql
SELECT * FROM leads WHERE contacted = false ORDER BY created_at DESC;
```

### Mark as contacted
```sql
UPDATE leads SET contacted = true WHERE id = 'lead-id';
```

### Get leads from date range
```sql
SELECT * FROM leads WHERE created_at BETWEEN '2024-01-01' AND '2024-12-31';
```

## 🚀 Deployment

### Deploy to Vercel

```bash
# 1. Push to GitHub
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/your-username/masa-coders.git
git push -u origin main

# 2. Import to Vercel
# - Go to vercel.com
# - Click "New Project"
# - Select GitHub repo
# - Add environment variables
# - Deploy!
```

### Deploy Database

Already hosted on Supabase (no additional deployment needed)

### Custom Domain

In Vercel dashboard:
1. Go to Settings → Domains
2. Add your custom domain
3. Configure DNS records

## 📈 Growth & Scaling

### Monetization Strategies

1. **Lead Generation**
   - Charge for high-quality leads
   - Build lead marketplace

2. **SaaS Model**
   - Convert website to full SaaS
   - Subscription tiers
   - API access for partners

3. **Agency Services**
   - Premium support plans
   - Retainer packages
   - Consulting services

4. **Affiliate Program**
   - Partner referral program
   - Commission structure

### Scaling Tips

1. **Database**
   - Add caching with Redis
   - Implement pagination
   - Optimize queries

2. **Performance**
   - Use CDN for static assets
   - Implement image optimization
   - Enable compression

3. **Infrastructure**
   - Load balancing
   - Database replication
   - Auto-scaling

4. **Analytics**
   - Track conversion rates
   - Monitor user behavior
   - A/B testing

## 🐛 Troubleshooting

### "Supabase connection failed"
- Check `NEXT_PUBLIC_SUPABASE_URL` is correct
- Verify `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Check internet connection

### "Login not working"
- Ensure JWT_SECRET is set
- Clear browser cookies
- Check cookie settings

### "Form not submitting"
- Verify API endpoint exists
- Check network tab in DevTools
- Ensure Supabase RLS policies allow INSERT

### "Styles not loading"
- Run `npm install`
- Restart dev server
- Clear `.next` folder

## 📚 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [Supabase Docs](https://supabase.com/docs)
- [Framer Motion](https://www.framer.com/motion)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)

## 📧 Support & Contact

For questions or support:
- Email: hello@masacoders.com
- Website: https://masacoders.com

## 📄 License

This project is open source. Feel free to use and modify.

## 🎯 Roadmap

- [ ] Email notifications on new leads
- [ ] SMS notifications
- [ ] Stripe payment integration
- [ ] Blog section
- [ ] Case studies
- [ ] Live chat
- [ ] Video testimonials
- [ ] Mobile app
- [ ] Advanced CRM features
- [ ] Zapier integration

---

**Made with ❤️ by MASA Coders**

"Your dreams Our codes"

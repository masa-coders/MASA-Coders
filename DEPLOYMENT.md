# MASA Coders - Deployment Guide

## 🚀 Deployment Overview

This guide covers deploying your MASA Coders website to production using:
- **Frontend & API**: Vercel (recommended)
- **Database**: Supabase

## 🔧 Pre-Deployment Checklist

- [ ] All environment variables set
- [ ] Supabase database configured
- [ ] Tests passing (if applicable)
- [ ] No console errors in dev mode
- [ ] Admin credentials updated (not default)
- [ ] Contact form tested
- [ ] Admin login tested
- [ ] Links updated (no localhost URLs)
- [ ] Meta tags updated with real content
- [ ] HTTPS enabled

## 📝 Step 1: Prepare for Production

### Update Environment Variables

Create `.env.production`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://proj.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_prod_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_prod_service_role_key
JWT_SECRET=your_long_random_secret_min_32_chars
JWT_EXPIRY=7d
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your_secure_password_here
NEXT_PUBLIC_API_URL=https://yourdomain.com
NODE_ENV=production
```

### Update Meta Tags

In `src/app/layout.tsx`:
```typescript
export const metadata: Metadata = {
  title: 'MASA Coders - Your dreams Our codes',
  description: 'Build digital products that scale with MASA Coders',
  keywords: 'web development, AI solutions, SaaS development, Next.js',
  openGraph: {
    title: 'MASA Coders',
    description: 'Your dreams Our codes',
    images: [
      {
        url: 'https://yourdomain.com/og-image.png',
        width: 1200,
        height: 630,
      },
    ],
  },
};
```

### Update Links

Replace all:
- `hello@masacoders.com` with your email
- `+977981234567` with your phone
- Example URLs with your actual domain

## 🌐 Step 2: Deploy Frontend to Vercel

### Option A: Via GitHub (Recommended)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/your-username/masa-coders.git
   git push -u origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Select GitHub repo
   - Vercel auto-detects Next.js
   - Click "Deploy"

3. **Add Environment Variables**
   - In Vercel dashboard: Settings → Environment Variables
   - Add all variables from `.env.production`
   - Redeploy for changes to take effect

4. **Set Custom Domain**

   In Vercel:
   - Project Settings → Domains
   - Add your domain
   - Configure DNS provider:
     ```
     CNAME: cname.vercel-dns.com
     or
     A Record: 76.76.19.132
     ```

### Option B: Manual Deploy

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod

# Add environment variables
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
# ... add all variables

# Redeploy with env vars
vercel --prod
```

## 🗄️ Step 3: Database Migration (Supabase)

Already set up in Supabase cloud, no additional deployment needed.

**Verify Production Database:**
1. Go to Supabase dashboard
2. Go to project
3. Check **Database** → **Tables**
4. Confirm `leads` table exists
5. Test query: `SELECT * FROM leads LIMIT 1;`

## ✅ Step 4: Post-Deployment Tests

### Test Form Submission
1. Go to your domain
2. Fill contact form with test data
3. Submit
4. Check Supabase: Data → leads table
5. Verify lead appears

### Test Admin Dashboard
1. Go to `yourdomain.com/admin`
2. Login with credentials
3. Verify all leads visible
4. Test mark as contacted
5. Test delete lead

### Test Cost Estimator
1. Go to `/tools/estimator`
2. Select project type
3. Select features
4. Calculate
5. Verify costs appear

### Test API Endpoints

```bash
# Test lead creation
curl -X POST https://yourdomain.com/api/leads \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "message": "This is a test lead"
  }'

# Test cost estimator
curl -X POST https://yourdomain.com/api/tools/estimator \
  -H "Content-Type: application/json" \
  -d '{
    "projectType": "Web Application",
    "features": ["Frontend + Backend", "Database Integration"]
  }'
```

## 📊 Step 5: Setup Monitoring

### Vercel Analytics
1. In Vercel dashboard
2. Analytics tab
3. Enable Web Vitals
4. Monitor performance

### Supabase Monitoring
1. In Supabase dashboard
2. Check query performance
3. Monitor database size
4. Set up alerts

### Error Tracking (Optional)
```bash
npm install @sentry/nextjs
```

Add to `src/app/layout.tsx`:
```typescript
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: 'your-sentry-dsn',
  environment: process.env.NODE_ENV,
});
```

## 🔒 Security in Production

### Enable HTTPS
- Vercel automatically enforces HTTPS
- Supabase uses SSL/TLS

### Rate Limiting
Add to your server actions/API:
```typescript
// Rate limit middleware
const rateLimitMap = new Map();

const rateLimit = (ip: string): boolean => {
  const now = Date.now();
  const limit = rateLimitMap.get(ip);
  
  if (!limit || now > limit.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + 60000 });
    return true;
  }
  
  return limit.count++ < 10;
};
```

### Update Security Headers

In `next.config.js`:
```javascript
async headers() {
  return [
    {
      source: '/:path*',
      headers: [
        {
          key: 'X-Content-Type-Options',
          value: 'nosniff'
        },
        {
          key: 'X-Frame-Options',
          value: 'DENY'
        },
        {
          key: 'X-XSS-Protection',
          value: '1; mode=block'
        },
        {
          key: 'Referrer-Policy',
          value: 'strict-origin-when-cross-origin'
        }
      ]
    }
  ];
}
```

### Update Admin Password
⚠️ **IMPORTANT**: Change default admin credentials!
1. Access your API directly or update `.env.local`
2. Test login works
3. Never commit credentials to Git

## 📈 Ongoing Maintenance

### Daily
- Monitor error logs
- Check form submissions

### Weekly
- Review Vercel analytics
- Check database performance
- Monitor error rates

### Monthly
- Update dependencies
- Review security logs
- Backup database
- Test disaster recovery

### Quarterly
- Update packages
- Security audit
- Performance optimization
- User feedback review

## 🚨 Troubleshooting

### Website not loading
```bash
# Check deployment
vercel logs --prod

# Check DNS
nslookup yourdomain.com

# Check SSL
curl -I https://yourdomain.com
```

### Database connection failing
1. Check environment variables
2. Verify Supabase project is running
3. Check network access in Supabase settings
4. Verify RLS policies

### Admin login not working
1. Check JWT_SECRET is set correctly
2. Verify admin credentials in env
3. Check cookie settings: `secure: true` for HTTPS

### Form submissions not saving
1. Check Supabase is running
2. Verify SUPABASE_SERVICE_ROLE_KEY
3. Check RLS policies allow INSERT
4. Monitor network tab for API errors

## 📞 Support Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Supabase Deployment Guide](https://supabase.com/docs/guides/hosting/overview)
- [Next.js Production Checklist](https://nextjs.org/docs/going-to-production)
- [OWASP Deployment Security](https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html)

## 🎓 Best Practices

1. **Always test in staging** before production
2. **Keep backups** of database
3. **Monitor costs** (Vercel and Supabase)
4. **Update dependencies** regularly
5. **Use secrets manager** for sensitive data
6. **Enable 2FA** on all platforms
7. **Document deployment process**
8. **Have rollback plan** ready

---

**Deployment Complete!** 🎉

Your MASA Coders website is now live. Monitor analytics and user feedback to continuously improve.

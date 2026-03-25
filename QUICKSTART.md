# MASA Coders - Quick Start Guide

## ⚡ 5-Minute Setup

### 1. Install Dependencies (1 min)
```bash
cd /path/to/MASA-coders
npm install
```

### 2. Setup Environment (2 min)
```bash
# Copy template
cp .env.local.example .env.local

# Edit with your values (for local development, use defaults for now)
# NEXT_PUBLIC_SUPABASE_URL=
# NEXT_PUBLIC_SUPABASE_ANON_KEY=
# etc...
```

### 3. Start Development Server (1 min)
```bash
npm run dev
```

Visit: `http://localhost:3000`

### 4. Login to Admin (1 min)
- Go to: `http://localhost:3000/admin/login`
- Username: `admin`
- Password: `password`

## 🎯 Key Pages

| Page | URL | Purpose |
|------|-----|---------|
| Home | `/` | Landing page with all sections |
| Portfolio | `/portfolio` | Showcase projects |
| Pricing | `/pricing` | Service pricing |
| Contact | `/contact` | Contact form |
| Admin | `/admin` | Manage leads |
| Estimator | `/tools/estimator` | Cost calculator |

## 📋 Next Steps

### Local Development
1. Install Supabase database (see DATABASE.md)
2. Test form submissions
3. Test admin dashboard
4. Customize content in `src/lib/constants.ts`

### Production Deployment
1. Create Supabase account
2. Set up database
3. Push to GitHub
4. Deploy to Vercel
5. Update environment variables
6. Test all features

## 🔧 Common Customizations

### Change Company Name
In all files: Replace "MASA Coders" with your company name

### Update Colors
**File:** `tailwind.config.ts`
```typescript
colors: {
  primary: '#0f172a',    // Main color
  secondary: '#1e293b',  // Secondary
  accent: '#3b82f6',     // Highlight color
}
```

### Update Content
**File:** `src/lib/constants.ts`
- Edit `SERVICES`
- Edit `PRICING`
- Edit `PROCESS_STEPS`
- Edit `DEFAULT_PROJECTS`

### Update Navigation Links
**File:** `src/components/Navbar.tsx`
- Update `navItems` array
- Update logo

## 📊 Project Structure Overview

```
src/
├── app/              # Pages (Next.js App Router)
├── components/       # React components
├── lib/              # Utilities & config
│   ├── supabase.ts   # Database client
│   ├── auth.ts       # Authentication
│   ├── constants.ts  # Static content
│   └── utils.ts      # Helper functions
└── styles/           # Global styles
```

## 🐛 Debugging

### Check Browser Console
- Open DevTools (F12)
- Check Console for errors
- Check Network tab for API calls

### Check Server Logs
```bash
# Terminal where `npm run dev` is running
# Shows server-side errors and logs
```

### Test API Endpoints
```bash
# Contact form
curl -X POST http://localhost:3000/api/leads \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","message":"Test message with more than 10 characters"}'
```

## 📚 Important Files Reference

| File | Purpose |
|------|---------|
| `package.json` | Dependencies |
| `tsconfig.json` | TypeScript config |
| `tailwind.config.ts` | Styling config |
| `next.config.js` | Next.js config |
| `.env.local.example` | Environment template |
| `src/lib/constants.ts` | Content & config |
| `README.md` | Full documentation |
| `DATABASE.md` | Database setup |
| `DEPLOYMENT.md` | Production guide |

## ✅ Before You Start Using

- [ ] Read README.md for full setup
- [ ] Understand folder structure
- [ ] Review constants.ts for content
- [ ] Test form locally
- [ ] Setup Supabase (optional for local dev)

## 🚀 Ready to Deploy?

1. **Complete `DATABASE.md`** - Setup Supabase
2. **Complete `DEPLOYMENT.md`** - Deploy to Vercel
3. **Update `.env.production`** - Set production variables
4. **Test thoroughly** - All features in staging

## 💡 Pro Tips

- Use TypeScript JSDoc comments for better IDE hints
- Leverage Tailwind utility classes for styling
- Use Framer Motion for smooth animations
- Test endpoints with Postman or curl
- Monitor Vercel analytics after deployment

---

## 🆘 Need Help?

1. **Check README.md** - Most questions answered there
2. **Check DATABASE.md** - Database issues
3. **Check DEPLOYMENT.md** - Production issues
4. **Review console errors** - Usually very descriptive
5. **Check API responses** - Use browser Network tab

---

**Happy coding! 🚀**

// Price ranges in Nepali Rupees
export const PRICING = {
  STARTER: {
    name: 'Starter',
    min: 15000,
    max: 30000,
    description: 'Perfect for landing pages and small websites',
    features: ['Responsive Design', '5-10 Pages', 'SEO Optimization', 'Mobile Friendly'],
  },
  BUSINESS: {
    name: 'Business',
    min: 50000,
    max: 120000,
    description: 'Complete web applications and e-commerce',
    features: ['Custom Development', 'Database Integration', 'Admin Panel', 'Payment Gateway'],
  },
  SAAS: {
    name: 'SaaS MVP',
    min: 150000,
    max: null,
    description: 'Full-featured SaaS products',
    features: ['API Development', 'User Authentication', 'Analytics', 'Scalable Architecture'],
  },
};

// Project types for estimator
export const PROJECT_TYPES = [
  'Landing Page',
  'E-Commerce Store',
  'Web Application',
  'Mobile App',
  'AI Solution',
  'SaaS Platform',
  'Custom Integration',
];

// Features for cost estimator
export const FEATURES = {
  'Landing Page': [
    { name: 'Basic (3-5 pages)', multiplier: 1 },
    { name: 'Extended (6-10 pages)', multiplier: 1.5 },
    { name: 'CMS Integration', multiplier: 2 },
  ],
  'E-Commerce Store': [
    { name: 'Basic Store (20-50 products)', multiplier: 2 },
    { name: 'Advanced Store (100+ products)', multiplier: 3 },
    { name: 'Payment Gateway', multiplier: 2 },
    { name: 'Inventory Management', multiplier: 2.5 },
  ],
  'Web Application': [
    { name: 'Frontend Only', multiplier: 1.5 },
    { name: 'Frontend + Backend', multiplier: 3 },
    { name: 'Database Integration', multiplier: 2 },
    { name: 'API Development', multiplier: 2.5 },
  ],
  'Mobile App': [
    { name: 'iOS Only', multiplier: 2.5 },
    { name: 'Android Only', multiplier: 2.5 },
    { name: 'Cross-platform', multiplier: 3 },
  ],
  'AI Solution': [
    { name: 'Chatbot Integration', multiplier: 2 },
    { name: 'Machine Learning Model', multiplier: 3.5 },
    { name: 'NLP Implementation', multiplier: 4 },
  ],
  'SaaS Platform': [
    { name: 'MVP (Basic Features)', multiplier: 3 },
    { name: 'Full Feature Set', multiplier: 5 },
    { name: 'Analytics Dashboard', multiplier: 3 },
  ],
  'Custom Integration': [
    { name: 'Third-party APIs', multiplier: 1.5 },
    { name: 'Complex Integration', multiplier: 3 },
  ],
};

// Services data
export const SERVICES = [
  {
    id: 'web-dev',
    title: 'Web Development',
    description: 'Modern, responsive web applications built with latest technologies',
    icon: '🌐',
    features: ['Next.js/React', 'Tailwind CSS', 'Real-time Features', 'SEO Optimized'],
  },
  {
    id: 'ai-solutions',
    title: 'AI Solutions',
    description: 'ChatBots, ML models, and intelligent automation for your business',
    icon: '🤖',
    features: ['Chatbots', 'ML Models', 'Data Analysis', 'Automation'],
  },
  {
    id: 'saas-dev',
    title: 'SaaS Development',
    description: 'Complete SaaS platforms with authentication, payments, and scalability',
    icon: '🚀',
    features: ['Auth Systems', 'Payment Integration', 'Scalable Architecture', 'Analytics'],
  },
];

// Process steps
export const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Plan',
    description: 'Understanding your goals and creating a detailed roadmap',
  },
  {
    number: '02',
    title: 'Design',
    description: 'Creating beautiful, user-centric designs and prototypes',
  },
  {
    number: '03',
    title: 'Build',
    description: 'Developing robust, scalable applications with clean code',
  },
  {
    number: '04',
    title: 'Launch',
    description: 'Deploying and optimizing for production performance',
  },
];

// Default projects for portfolio
export const DEFAULT_PROJECTS = [
  {
    title: 'E-Commerce Platform',
    description: 'A full-featured e-commerce platform with real-time inventory management',
    tech: ['Next.js', 'PostgreSQL', 'Stripe', 'Tailwind CSS'],
    image: '🛒',
  },
  {
    title: 'AI Chatbot System',
    description: 'Intelligent chatbot with NLP capabilities for customer support',
    tech: ['Python', 'React', 'OpenAI API', 'WebSocket'],
    image: '🤖',
  },
  {
    title: 'SaaS Analytics Dashboard',
    description: 'Real-time analytics dashboard with custom reports and insights',
    tech: ['Next.js', 'Supabase', 'Chart.js', 'Tailwind CSS'],
    image: '📊',
  },
];

export const LEAD_STAGES = ['new', 'qualified', 'proposal_sent', 'won', 'lost'] as const;
export const LEAD_PRIORITIES = ['low', 'medium', 'high'] as const;

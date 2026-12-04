# LeadHunter AI

**Discover, analyze, and close high-quality web development leads worldwide.**

LeadHunter AI is a production-ready SaaS application that helps freelance web developers, web design agencies, and digital marketers find businesses that need a new website or a website redesign. It automatically identifies businesses with no website, outdated/underperforming websites, strong local reputations but weak online presence, and recent activity — making them high-conversion prospects.

---

## ✨ Features

### 🔐 Authentication
- Email/Password registration & login (NextAuth v5 with Credentials)
- Google OAuth sign-in
- Forgot password flow
- JWT-based sessions
- User dashboard & profile

### 🔍 Global Business Search
Search businesses worldwide by:
- Country, State/Province, City
- Business Category & Keywords
- Minimum Rating & Minimum Reviews
- Recently Active (Last 30/90/180 days)
- Has Website / No Website
- Opportunity Score

### 📋 Lead Collection
Every saved lead captures:
- Business name, category, full address, phone, email
- Website, Facebook, Instagram, LinkedIn
- Google rating, review count, business status, opening hours, last review date

Quick actions: Open Website, Open Facebook, Open Instagram, Copy Email, Copy Phone, Open WhatsApp Chat, Save Lead.

### 🌐 Website Analysis
For websites it automatically checks:
- HTTPS/SSL, Mobile Responsiveness, Performance, Loading Speed
- Broken Links, SEO Metadata, Accessibility, Contact Forms
- Modern UI Design, Visual Freshness, Estimated Design Era
- Lighthouse-style Quality Score (0–100)

Generates an AI summary of the biggest weaknesses and opportunities.

### 🎯 Opportunity Scoring
A 0–100 "Need Website Score" based on:
- No website, outdated design, poor performance, missing HTTPS, broken links, poor SEO
- High Google rating, high review count, recent reviews
- Active Facebook/Instagram presence, strong local reputation

Priority labels: ⭐⭐⭐⭐⭐ Excellent Lead → ⭐ Skip

### 🤖 AI Lead Analysis & Outreach
- AI reports explaining why each business is a good prospect
- Personalized outreach for Email, WhatsApp, Facebook Messenger (draft only), LinkedIn (draft only)
- Editable messages, saved templates, copy, regenerate, tone selection (Friendly/Professional/Casual/Premium)

### 📧 Email Sending (Resend)
- Review & edit emails before sending
- Send individually, track delivery, opens, and replies (where supported)

### 📱 Phone & WhatsApp
- Call, copy number, and open WhatsApp click-to-chat with prefilled messages

### 🗂️ Lead Management (Mini CRM)
- Save, favorite, archive leads
- Add notes & tags
- Status pipeline: Not Contacted → Contacted → Waiting → Replied → Meeting Scheduled → Proposal Sent → Won → Lost

### 📊 Dashboard Analytics
- Total Leads, No Website, Poor Website, Recently Active, High Opportunity
- Contacted, Replies, Meetings Scheduled, Conversion Rate
- Lead trends & outreach progress charts

### 🎛️ Smart Filters & Export
- Filter by website status, score, activity, reviews, contact info, social presence, location, category
- Export leads as CSV, Excel, or PDF

### 🎨 UI
- Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui components
- Lucide icons, responsive design, dark & light mode
- Skeleton loaders, toast notifications, pagination, search, sorting

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Auth | NextAuth.js v5 (Google + Credentials) |
| Database | PostgreSQL via Supabase |
| ORM | Prisma |
| Data Fetching | TanStack Query (React Query) |
| AI | Anthropic Claude |
| Email | Resend |
| Charts | Recharts |
| Validation | Zod |
| Icons | Lucide |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm
- A Supabase project (PostgreSQL)
- A Google OAuth app
- A Resend API key
- An Anthropic API key
- (Optional) A Google Places API key for business search

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

```env
# Supabase / PostgreSQL
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@db.YOUR_PROJECT_ID.supabase.co:5432/postgres"

# NextAuth v5
AUTH_SECRET="your-secret-key-at-least-32-characters-long-for-security"
AUTH_URL="http://localhost:3000"

# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Resend (Email)
RESEND_API_KEY="re_..."

# Anthropic (Claude AI)
ANTHROPIC_API_KEY="sk-ant-..."

# Optional: Google Places API (for business search)
GOOGLE_PLACES_API_KEY="your-google-places-api-key"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="LeadHunter AI"
```

### 3. Set up the database

Generate the Prisma client, then create the tables. If the Prisma CLI schema engine
has SSL certificate issues connecting to the Supabase pooler (a known issue with
Supabase's `aws-0-*.pooler.supabase.com` endpoints), use the included setup script:

```bash
npx prisma generate
node scripts/setup-db.js   # Creates all tables directly via pg client
```

> **Note:** The runtime Prisma Client connects fine with `sslmode=no-verify`.
> If `npx prisma db push` fails with `P1001` on the pooler host, run
> `node scripts/setup-db.js` instead — it uses the `pg` client (which handles
> Supabase's SSL correctly) and creates the identical schema from
> `prisma/schema.prisma`.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 📁 Project Structure

```
src/
├── app/
│   ├── (auth)/            # Login, Register, Forgot Password
│   ├── (dashboard)/       # Dashboard, Leads, Search, Outreach, Settings
│   ├── api/               # API Routes (auth, leads, analysis, outreach, export)
│   └── layout.tsx
├── components/
│   ├── ui/                # shadcn/ui base components
│   ├── layout/            # Sidebar, Navbar, Shell
│   ├── leads/             # Lead card, table, filters
│   ├── analysis/          # Website analysis display
│   ├── outreach/          # Message generation & templates
│   └── dashboard/         # Stats cards, charts
├── hooks/                 # useLeads, useAnalysis, useOutreach
├── lib/                   # auth, prisma, utils
├── schemas/               # Zod validation schemas
└── types/                 # Global TypeScript types
```

---

## 🔌 API Routes

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/forgot-password` | Request password reset |
| GET/POST | `/api/auth/[...nextauth]` | NextAuth handlers |
| GET | `/api/leads` | List leads with filters |
| POST | `/api/leads` | Save a lead |
| GET/PATCH/DELETE | `/api/leads/[id]` | Get/update/delete a lead |
| GET | `/api/leads/stats` | Dashboard statistics |
| POST | `/api/leads/search` | Search businesses |
| POST | `/api/analysis/website` | Analyze a website |
| GET | `/api/analysis/[leadId]` | Get lead analysis |
| POST | `/api/analysis/ai` | Generate AI lead analysis |
| POST | `/api/outreach/generate` | Generate outreach message |
| POST | `/api/outreach/send` | Send email via Resend |
| GET | `/api/outreach/[leadId]` | Get outreach messages |
| POST | `/api/outreach/templates` | Save outreach template |
| GET | `/api/export` | Export leads (CSV/Excel/PDF) |

---

## 🔮 Future Scalability

The architecture is designed to support:
- Multiple business data providers
- CRM integrations (HubSpot, Salesforce)
- Calendar booking
- Proposal generation
- Invoice generation
- AI-generated website previews
- AI-generated website audits (PDF)
- Browser extension support
- Team collaboration
- Subscription billing

---

## 📄 License

Private / Commercial use.

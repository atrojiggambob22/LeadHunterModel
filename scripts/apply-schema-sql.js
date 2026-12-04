/**
 * Applies the Prisma schema DDL directly to the Supabase database
 * using the pg client (bypasses Prisma schema-engine SSL hang issue).
 * Run: node scripts/apply-schema-sql.js
 */
const { Client } = require('pg');

const DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://postgres.mvfwgglgxkyckeazshvm:sobdoq-boGhon-nimza2@aws-0-eu-north-1.pooler.supabase.com:6543/postgres?sslmode=no-verify&pgbouncer=true&connection_limit=1';

const DDL = `
-- ===== Prisma Migrations-compatible DDL for LeadHunter AI =====

-- Enums
DO $$ BEGIN
  CREATE TYPE "LeadStatus" AS ENUM ('NOT_CONTACTED', 'CONTACTED', 'WAITING', 'REPLIED', 'MEETING_SCHEDULED', 'PROPOSAL_SENT', 'WON', 'LOST');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "LeadPriority" AS ENUM ('EXCELLENT', 'HIGH', 'GOOD', 'LOW', 'SKIP');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Account
CREATE TABLE IF NOT EXISTS "Account" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "providerAccountId" TEXT NOT NULL,
  "refresh_token" TEXT,
  "access_token" TEXT,
  "expires_at" INTEGER,
  "token_type" TEXT,
  "scope" TEXT,
  "id_token" TEXT,
  "session_state" TEXT,
  CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- Session
CREATE TABLE IF NOT EXISTS "Session" (
  "id" TEXT NOT NULL,
  "sessionToken" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "expires" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- VerificationToken
CREATE TABLE IF NOT EXISTS "VerificationToken" (
  "identifier" TEXT NOT NULL,
  "token" TEXT NOT NULL,
  "expires" TIMESTAMP(3) NOT NULL
);

-- User
CREATE TABLE IF NOT EXISTS "User" (
  "id" TEXT NOT NULL,
  "name" TEXT,
  "email" TEXT,
  "emailVerified" TIMESTAMP(3),
  "image" TEXT,
  "passwordHash" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- Lead
CREATE TABLE IF NOT EXISTS "Lead" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "businessName" TEXT NOT NULL,
  "category" TEXT,
  "address" TEXT,
  "phone" TEXT,
  "email" TEXT,
  "website" TEXT,
  "facebookPage" TEXT,
  "instagram" TEXT,
  "linkedIn" TEXT,
  "googleRating" DOUBLE PRECISION,
  "reviewCount" INTEGER,
  "businessStatus" TEXT,
  "openingHours" TEXT,
  "lastReviewDate" TIMESTAMP(3),
  "hasWebsite" BOOLEAN NOT NULL DEFAULT false,
  "opportunityScore" INTEGER DEFAULT 0,
  "priority" "LeadPriority" DEFAULT 'GOOD',
  "status" "LeadStatus" NOT NULL DEFAULT 'NOT_CONTACTED',
  "isFavorited" BOOLEAN NOT NULL DEFAULT false,
  "isArchived" BOOLEAN NOT NULL DEFAULT false,
  "notes" TEXT,
  "tags" TEXT,
  "source" TEXT DEFAULT 'search',
  "country" TEXT,
  "state" TEXT,
  "city" TEXT,
  "keywords" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Lead_pkey" PRIMARY KEY ("id")
);

-- WebsiteAnalysis
CREATE TABLE IF NOT EXISTS "WebsiteAnalysis" (
  "id" TEXT NOT NULL,
  "leadId" TEXT NOT NULL,
  "hasSSL" BOOLEAN NOT NULL DEFAULT false,
  "isMobileResponsive" BOOLEAN NOT NULL DEFAULT false,
  "performanceScore" INTEGER DEFAULT 0,
  "loadingSpeed" DOUBLE PRECISION DEFAULT 0,
  "brokenLinksCount" INTEGER DEFAULT 0,
  "seoScore" INTEGER DEFAULT 0,
  "accessibilityScore" INTEGER DEFAULT 0,
  "hasContactForm" BOOLEAN NOT NULL DEFAULT false,
  "modernUIDesign" BOOLEAN NOT NULL DEFAULT false,
  "visualFreshness" INTEGER DEFAULT 0,
  "estimatedDesignEra" TEXT DEFAULT '',
  "qualityScore" INTEGER DEFAULT 0,
  "needsWebsite" BOOLEAN NOT NULL DEFAULT true,
  "aiSummary" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "WebsiteAnalysis_pkey" PRIMARY KEY ("id")
);

-- OutreachMessage
CREATE TABLE IF NOT EXISTS "OutreachMessage" (
  "id" TEXT NOT NULL,
  "leadId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "tone" TEXT NOT NULL DEFAULT 'professional',
  "status" TEXT NOT NULL DEFAULT 'draft',
  "sentAt" TIMESTAMP(3),
  "openedAt" TIMESTAMP(3),
  "repliedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "OutreachMessage_pkey" PRIMARY KEY ("id")
);

-- OutreachTemplate
CREATE TABLE IF NOT EXISTS "OutreachTemplate" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "tone" TEXT NOT NULL DEFAULT 'professional',
  "content" TEXT NOT NULL,
  "isDefault" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "OutreachTemplate_pkey" PRIMARY KEY ("id")
);

-- Unique constraints
CREATE UNIQUE INDEX IF NOT EXISTS "Account_provider_providerAccountId_key" ON "Account"("provider", "providerAccountId");
CREATE UNIQUE INDEX IF NOT EXISTS "Session_sessionToken_key" ON "Session"("sessionToken");
CREATE UNIQUE INDEX IF NOT EXISTS "VerificationToken_token_key" ON "VerificationToken"("token");
CREATE UNIQUE INDEX IF NOT EXISTS "VerificationToken_identifier_token_key" ON "VerificationToken"("identifier", "token");
CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX IF NOT EXISTS "WebsiteAnalysis_leadId_key" ON "WebsiteAnalysis"("leadId");

-- Indexes
CREATE INDEX IF NOT EXISTS "Lead_userId_idx" ON "Lead"("userId");
CREATE INDEX IF NOT EXISTS "Lead_userId_status_idx" ON "Lead"("userId", "status");
CREATE INDEX IF NOT EXISTS "Lead_userId_opportunityScore_idx" ON "Lead"("userId", "opportunityScore");

-- Foreign keys
DO $$ BEGIN
  ALTER TABLE "Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "Lead" ADD CONSTRAINT "Lead_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "WebsiteAnalysis" ADD CONSTRAINT "WebsiteAnalysis_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "OutreachMessage" ADD CONSTRAINT "OutreachMessage_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "OutreachTemplate" ADD CONSTRAINT "OutreachTemplate_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
`;

async function main() {
  const client = new Client({
    connectionString: DATABASE_URL,
    connectionTimeoutMillis: 20000,
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    console.log('✅ Connected to Supabase pooler');

    const res = await client.query(DDL);
    console.log('✅ DDL applied successfully');

    // Verify tables
    const tables = await client.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name`
    );
    console.log('📋 Tables created:');
    for (const t of tables.rows) {
      console.log(`   - ${t.table_name}`);
    }
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

main();


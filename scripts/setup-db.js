/**
 * LeadHunter AI - Database Setup Script
 * Creates all tables directly using the pg client (bypasses Prisma CLI schema engine
 * which has SSL cert issues with Supabase pooler).
 *
 * Run: node scripts/setup-db.js
 */
const { Client } = require('pg');
require('dotenv').config({ path: '.env' });

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://postgres.mvfwgglgxkyckeazshvm:sobdoq-boGhon-nimza2@aws-0-eu-north-1.pooler.supabase.com:5432/postgres?sslmode=no-verify';

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
});

const SQL = `
-- Enums
DO $$ BEGIN
  CREATE TYPE "LeadStatus" AS ENUM ('NOT_CONTACTED','CONTACTED','WAITING','REPLIED','MEETING_SCHEDULED','PROPOSAL_SENT','WON','LOST');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE "LeadPriority" AS ENUM ('EXCELLENT','HIGH','GOOD','LOW','SKIP');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- Account
CREATE TABLE IF NOT EXISTS "Account" (
  "id" TEXT NOT NULL DEFAULT gen_random_uuid()::text,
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
  CONSTRAINT "Account_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "Account_provider_providerAccountId_key" ON "Account"("provider","providerAccountId");

-- Session
CREATE TABLE IF NOT EXISTS "Session" (
  "id" TEXT NOT NULL DEFAULT gen_random_uuid()::text,
  "sessionToken" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "expires" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Session_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "Session_sessionToken_key" ON "Session"("sessionToken");

-- VerificationToken
CREATE TABLE IF NOT EXISTS "VerificationToken" (
  "identifier" TEXT NOT NULL,
  "token" TEXT NOT NULL,
  "expires" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "VerificationToken_identifier_token_key" UNIQUE ("identifier","token")
);
CREATE UNIQUE INDEX IF NOT EXISTS "VerificationToken_token_key" ON "VerificationToken"("token");

-- User
CREATE TABLE IF NOT EXISTS "User" (
  "id" TEXT NOT NULL DEFAULT gen_random_uuid()::text,
  "name" TEXT,
  "email" TEXT,
  "emailVerified" TIMESTAMP(3),
  "image" TEXT,
  "passwordHash" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");

-- Lead
CREATE TABLE IF NOT EXISTS "Lead" (
  "id" TEXT NOT NULL DEFAULT gen_random_uuid()::text,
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
  CONSTRAINT "Lead_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Lead_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "Lead_userId_idx" ON "Lead"("userId");
CREATE INDEX IF NOT EXISTS "Lead_userId_status_idx" ON "Lead"("userId","status");
CREATE INDEX IF NOT EXISTS "Lead_userId_opportunityScore_idx" ON "Lead"("userId","opportunityScore");

-- WebsiteAnalysis
CREATE TABLE IF NOT EXISTS "WebsiteAnalysis" (
  "id" TEXT NOT NULL DEFAULT gen_random_uuid()::text,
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
  CONSTRAINT "WebsiteAnalysis_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "WebsiteAnalysis_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "WebsiteAnalysis_leadId_key" UNIQUE ("leadId")
);

-- OutreachMessage
CREATE TABLE IF NOT EXISTS "OutreachMessage" (
  "id" TEXT NOT NULL DEFAULT gen_random_uuid()::text,
  "leadId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "tone" TEXT DEFAULT 'professional',
  "status" TEXT DEFAULT 'draft',
  "sentAt" TIMESTAMP(3),
  "openedAt" TIMESTAMP(3),
  "repliedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "OutreachMessage_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "OutreachMessage_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- OutreachTemplate
CREATE TABLE IF NOT EXISTS "OutreachTemplate" (
  "id" TEXT NOT NULL DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "tone" TEXT DEFAULT 'professional',
  "content" TEXT NOT NULL,
  "isDefault" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "OutreachTemplate_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "OutreachTemplate_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Trigger to keep updatedAt fresh
CREATE OR REPLACE FUNCTION "set_updatedAt"() RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" = CURRENT_TIMESTAMP;
  RETURN NEW;
END; $$ LANGUAGE plpgsql;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'Lead_updatedAt') THEN
    CREATE TRIGGER "Lead_updatedAt" BEFORE UPDATE ON "Lead" FOR EACH ROW EXECUTE FUNCTION "set_updatedAt"();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'User_updatedAt') THEN
    CREATE TRIGGER "User_updatedAt" BEFORE UPDATE ON "User" FOR EACH ROW EXECUTE FUNCTION "set_updatedAt"();
  END IF;
END $$;
`;

async function main() {
  console.log('Connecting to database...');
  await client.connect();
  console.log('Connected. Creating tables...');
  await client.query(SQL);
  console.log('✅ All tables created successfully!');

  const res = await client.query(
    `SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name`
  );
  console.log('\nTables in database:');
  res.rows.forEach((r) => console.log('  -', r.table_name));

  await client.end();
  console.log('\nDone!');
}

main().catch((e) => {
  console.error('ERROR:', e.message);
  process.exit(1);
});


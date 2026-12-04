'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Target, Search, BarChart3, Globe, Sparkles, ArrowRight, Zap, Users, Mail } from 'lucide-react';

const features = [
  { icon: Search, title: 'Global Business Search', desc: 'Search businesses worldwide by location, category, rating, and keywords to find the best prospects.' },
  { icon: Globe, title: 'Website Analysis', desc: 'Automatically analyze websites for performance, SEO, mobile responsiveness, and design quality.' },
  { icon: Sparkles, title: 'AI-Powered Insights', desc: 'Get AI-generated analysis and personalized outreach messages powered by Claude AI.' },
  { icon: BarChart3, title: 'Opportunity Scoring', desc: 'Smart scoring system identifies high-value leads based on multiple factors.' },
  { icon: Mail, title: 'AI Outreach', desc: 'Generate personalized email, WhatsApp, Facebook, and LinkedIn messages with one click.' },
  { icon: Users, title: 'Lead Management', desc: 'Track leads through your sales pipeline with notes, tags, and status management.' },
];

const stats = [
  { value: '50K+', label: 'Businesses Discovered' },
  { value: '98%', label: 'Accuracy Rate' },
  { value: '10x', label: 'Faster Lead Gen' },
  { value: '4.9', label: 'User Rating' },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold">
            <Target className="h-6 w-6 text-primary" />
            LeadHunter AI
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/login"><Button variant="ghost">Sign In</Button></Link>
            <Link href="/register"><Button>Get Started</Button></Link>
          </nav>
        </div>
      </header>

      <section className="container mx-auto px-4 py-24 text-center">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 inline-flex items-center rounded-full border bg-muted px-4 py-1.5 text-sm">
            <Zap className="mr-2 h-4 w-4 text-primary" />
            AI-Powered Lead Generation for Web Developers
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Find High-Quality Web Development{' '}
            <span className="text-primary">Leads Worldwide</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground">
            Stop spending hours manually searching for clients. LeadHunter AI automatically discovers
            businesses that need a new website or redesign, analyzes their online presence, and helps
            you close more deals.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/register"><Button size="lg" className="text-base">Start Free Trial <ArrowRight className="ml-2 h-5 w-5" /></Button></Link>
            <Link href="/login"><Button variant="outline" size="lg" className="text-base">Sign In</Button></Link>
          </div>
        </div>
        <div className="mt-20 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl font-bold text-primary">{stat.value}</div>
              <div className="mt-1 text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t bg-muted/50 py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold">Everything you need to find and win clients</h2>
            <p className="mt-4 text-muted-foreground">Powerful tools to discover, analyze, and contact high-quality leads.</p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const FeatureIcon = feature.icon;
              return (
                <div key={feature.title} className="rounded-xl border bg-card p-6 transition-colors hover:bg-accent">
                  <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3">
                    <FeatureIcon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold">How it works</h2>
          <p className="mt-4 text-muted-foreground">Three simple steps to start closing more deals.</p>
        </div>
        <div className="mt-12 grid gap-8 sm:grid-cols-3">
          {[{ step: '01', title: 'Search', desc: 'Set your criteria and let AI discover businesses that need web development services.' },
            { step: '02', title: 'Analyze', desc: 'Get instant website analysis, opportunity scoring, and AI-powered insights.' },
            { step: '03', title: 'Reach Out', desc: 'Generate personalized outreach messages and track your leads through the pipeline.' },
          ].map((item) => (
            <div key={item.step} className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">{item.step}</div>
              <h3 className="text-xl font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t bg-primary/5 py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-3xl font-bold">Ready to find your next client?</h2>
            <p className="mt-4 text-muted-foreground">Join thousands of freelancers and agencies using LeadHunter AI to grow their business.</p>
            <Link href="/register"><Button size="lg" className="mt-8 text-base">Get Started Free <ArrowRight className="ml-2 h-5 w-5" /></Button></Link>
          </div>
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <div className="flex items-center justify-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            <span className="font-semibold text-foreground">LeadHunter AI</span>
          </div>
          <p className="mt-2">&copy; 2024 LeadHunter AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

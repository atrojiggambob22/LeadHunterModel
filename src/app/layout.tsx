import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LeadHunter AI - Find High-Quality Web Development Leads',
  description:
    'Discover businesses worldwide that need a new website or redesign. AI-powered lead generation for freelance web developers and agencies.',
  keywords: [
    'lead generation',
    'web development leads',
    'freelance leads',
    'business leads',
    'website redesign leads',
    'LeadHunter AI',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background antialiased">{children}</body>
    </html>
  );
}

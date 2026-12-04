import { Target } from 'lucide-react';
import Link from 'next/link';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex items-center justify-center border-b bg-card p-4">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold">
          <Target className="h-6 w-6 text-primary" />
          LeadHunter AI
        </Link>
      </div>
      <div className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}

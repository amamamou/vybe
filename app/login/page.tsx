'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { AuthSplitLayout } from '../../components/AuthSplitLayout';
import { ArrowRight, AlertCircle } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/events';
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }
    try {
      setLoading(true);
      setError(null);
      await login(email, password);
      router.push(redirectUrl);
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password123!');
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.24em] text-neutral-400">
          <span className="h-px w-8 bg-black" />
          Authentication Portal
        </div>
        <h1 className="text-4xl font-black uppercase tracking-[-0.04em] leading-[0.95] text-black">
          Sign In
          <br />
          to VYBE
        </h1>
        <p className="max-w-sm text-xs leading-relaxed text-neutral-500">
          Access your registrations, tickets, or organizer event studio.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-3 border border-neutral-300 bg-neutral-50 p-4 text-xs text-black font-mono">
          <AlertCircle className="w-4 h-4 shrink-0 text-black" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="block font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-700"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="h-12 w-full border border-neutral-200 bg-white px-3.5 text-sm text-black placeholder:text-neutral-400 focus:border-black focus:outline-none transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-700"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="h-12 w-full border border-neutral-200 bg-white px-3.5 text-sm text-black placeholder:text-neutral-400 focus:border-black focus:outline-none transition-colors"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex h-12 w-full items-center justify-center gap-2 bg-black font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white hover:bg-neutral-800 disabled:opacity-60 transition-colors"
        >
          {loading ? 'Authenticating...' : 'Sign In'}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <div className="space-y-3 border-t border-neutral-200 pt-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-neutral-400">
              Demo Access
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-neutral-400">
              Fill Credentials
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Attendee', email: 'alex@example.com' },
              { label: 'Organizer', email: 'sarah.organizer@vybe.com' },
              { label: 'Admin', email: 'admin@vybe.com' },
            ].map(({ label, email: demoEmail }) => (
              <button
                key={label}
                type="button"
                onClick={() => handleDemoFill(demoEmail)}
                className="border border-neutral-200 px-2 py-2 font-mono text-[10px] uppercase tracking-[0.08em] text-neutral-600 hover:border-black hover:text-black transition-colors"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </form>

      <p className="border-t border-neutral-200 pt-5 text-xs font-mono text-neutral-500">
        Don&apos;t have an account?{' '}
        <Link
          href="/register"
          className="font-semibold text-black underline underline-offset-4 hover:text-neutral-600"
        >
          Create an Account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <AuthSplitLayout
      image="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1600&q=80"
      imageAlt="Concert crowd under stage lights"
      eyebrow="VYBE / Member Access"
      panelHeading="Return to the Index."
      panelCopy="Your tickets, registrations, and organizer studio in one place."
      panelMeta="Strict Capacity / Verified Hosts"
    >
      <Suspense
        fallback={
          <div className="flex h-40 items-center justify-center font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400 animate-pulse">
            Loading...
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthSplitLayout>
  );
}

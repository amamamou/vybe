'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { ArrowRight, AlertCircle, KeyRound } from 'lucide-react';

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
    <div className="max-w-md w-full space-y-8">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-neutral-400">
          <KeyRound className="w-3.5 h-3.5 text-black" />
          Authentication Portal
        </div>
        <h1 className="text-3xl font-extrabold text-black tracking-tight uppercase">
          Sign In to VYBE
        </h1>
        <p className="text-xs text-neutral-500">
          Access your registrations, tickets, or organizer event studio.
        </p>
      </div>

      {error && (
        <div className="border border-neutral-300 bg-neutral-50 p-4 rounded-md flex items-center gap-3 text-xs text-black font-mono">
          <AlertCircle className="w-4 h-4 shrink-0 text-black" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="border border-neutral-200 rounded-xl p-8 space-y-6 bg-white">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase tracking-wider text-neutral-700 block">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full h-11 px-3.5 bg-white border border-neutral-200 rounded text-sm text-black placeholder:text-neutral-400 focus:border-black focus:outline-none transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase tracking-wider text-neutral-700 block">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full h-11 px-3.5 bg-white border border-neutral-200 rounded text-sm text-black placeholder:text-neutral-400 focus:border-black focus:outline-none transition-colors"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 flex items-center justify-center gap-2 bg-black text-white text-xs font-mono uppercase tracking-widest rounded font-semibold hover:bg-neutral-800 transition-colors"
        >
          {loading ? 'Authenticating...' : 'Sign In'}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <div className="pt-4 border-t border-neutral-100 space-y-2">
          <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 block text-center">
            Quick Test Credentials
          </span>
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
                className="py-1.5 px-2 border border-neutral-200 rounded text-[11px] font-mono text-neutral-600 hover:border-black hover:text-black transition-colors"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </form>

      <p className="text-center text-xs text-neutral-500 font-mono">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="text-black font-semibold underline underline-offset-4 hover:text-neutral-600">
          Create an Account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="bg-white min-h-[calc(100vh-160px)] flex items-center justify-center py-16 px-6">
      <Suspense fallback={
        <div className="text-xs font-mono text-neutral-400 uppercase tracking-widest animate-pulse">
          Loading...
        </div>
      }>
        <LoginForm />
      </Suspense>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { AuthSplitLayout } from '../../components/AuthSplitLayout';
import { Role } from '../../lib/types';
import { ArrowRight, AlertCircle, Check } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('USER');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await register(fullName, email, password, role);
      if (role === 'ORGANIZER') {
        router.push('/organizer');
      } else {
        router.push('/events');
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed. Email might already exist.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      image="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1600&q=80"
      imageAlt="Audience gathered at a live event"
      eyebrow="VYBE / New Account"
      panelHeading="Join the Assemblage."
      panelCopy="Attend curated experiences or publish your own assemblies."
      panelMeta="Open Registration / Edition 2026"
    >
      <div className="space-y-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.24em] text-neutral-400">
            <span className="h-px w-8 bg-black" />
            Account Registration
          </div>
          <h1 className="text-4xl font-black uppercase tracking-[-0.04em] leading-[0.95] text-black">
            Create Your
            <br />
            VYBE Account
          </h1>
          <p className="max-w-sm text-xs leading-relaxed text-neutral-500">
            Select your account profile to register for events or publish assemblies.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-3 border border-neutral-300 bg-neutral-50 p-4 text-xs text-black font-mono">
            <AlertCircle className="w-4 h-4 shrink-0 text-black" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Role selection */}
          <div className="space-y-2">
            <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-700">
              Profile Type
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('USER')}
                className={`border p-3.5 text-left transition-all ${
                  role === 'USER'
                    ? 'border-black bg-neutral-50'
                    : 'border-neutral-200 bg-white hover:border-neutral-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase text-black">Attendee</span>
                  {role === 'USER' && <Check className="w-3.5 h-3.5 text-black" />}
                </div>
                <p className="mt-1 text-[10px] text-neutral-500">Discover &amp; attend</p>
              </button>

              <button
                type="button"
                onClick={() => setRole('ORGANIZER')}
                className={`border p-3.5 text-left transition-all ${
                  role === 'ORGANIZER'
                    ? 'border-black bg-neutral-50'
                    : 'border-neutral-200 bg-white hover:border-neutral-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase text-black">Organizer</span>
                  {role === 'ORGANIZER' && <Check className="w-3.5 h-3.5 text-black" />}
                </div>
                <p className="mt-1 text-[10px] text-neutral-500">Publish &amp; host</p>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="register-name"
                className="block font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-700"
              >
                Full Legal Name
              </label>
              <input
                id="register-name"
                type="text"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Eleanor Vance"
                className="h-12 w-full border border-neutral-200 bg-white px-3.5 text-sm text-black placeholder:text-neutral-400 focus:border-black focus:outline-none transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="register-email"
                className="block font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-700"
              >
                Email Address
              </label>
              <input
                id="register-email"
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
                htmlFor="register-password"
                className="block font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-700"
              >
                Password (min. 6 characters)
              </label>
              <input
                id="register-password"
                type="password"
                required
                autoComplete="new-password"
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
            {loading ? 'Creating Account...' : 'Complete Registration'}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <p className="border-t border-neutral-200 pt-5 text-xs font-mono text-neutral-500">
          Already registered?{' '}
          <Link
            href="/login"
            className="font-semibold text-black underline underline-offset-4 hover:text-neutral-600"
          >
            Sign In Here
          </Link>
        </p>
      </div>
    </AuthSplitLayout>
  );
}

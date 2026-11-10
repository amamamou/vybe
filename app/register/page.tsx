'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../lib/types';
import { ArrowRight, AlertCircle, UserPlus, Check } from 'lucide-react';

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
    <div className="bg-white min-h-[calc(100vh-160px)] flex items-center justify-center py-16 px-6">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-neutral-400">
            <UserPlus className="w-3.5 h-3.5 text-black" />
            Account Registration
          </div>
          <h1 className="text-3xl font-extrabold text-black tracking-tight uppercase">
            Create VYBE Account
          </h1>
          <p className="text-xs text-neutral-500">
            Select your account profile to register for events or publish assemblies.
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="border border-neutral-300 bg-neutral-50 p-4 rounded-md flex items-center gap-3 text-xs text-black font-mono">
            <AlertCircle className="w-4 h-4 shrink-0 text-black" />
            <span>{error}</span>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="border border-neutral-200 rounded-xl p-8 space-y-6 bg-white shadow-xs">
          {/* Role Selection */}
          <div className="space-y-2">
            <label className="text-xs font-mono uppercase tracking-wider text-neutral-700 block">
              Profile Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('USER')}
                className={`p-3 rounded border text-left transition-all ${
                  role === 'USER'
                    ? 'border-black bg-neutral-50'
                    : 'border-neutral-200 bg-white hover:border-neutral-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-black uppercase font-mono">Attendee</span>
                  {role === 'USER' && <Check className="w-3.5 h-3.5 text-black" />}
                </div>
                <p className="text-[10px] text-neutral-500 mt-1">Discover & attend</p>
              </button>

              <button
                type="button"
                onClick={() => setRole('ORGANIZER')}
                className={`p-3 rounded border text-left transition-all ${
                  role === 'ORGANIZER'
                    ? 'border-black bg-neutral-50'
                    : 'border-neutral-200 bg-white hover:border-neutral-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-black uppercase font-mono">Organizer</span>
                  {role === 'ORGANIZER' && <Check className="w-3.5 h-3.5 text-black" />}
                </div>
                <p className="text-[10px] text-neutral-500 mt-1">Publish & host</p>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase tracking-wider text-neutral-700 block">
                Full Legal Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Eleanor Vance"
                className="w-full h-11 px-3.5 bg-white border border-neutral-200 rounded text-sm text-black placeholder:text-neutral-400 focus:border-black focus:outline-none transition-colors"
              />
            </div>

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
                Password (min. 6 characters)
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
            {loading ? 'Creating Account...' : 'Complete Registration'}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <p className="text-center text-xs text-neutral-500 font-mono">
          Already registered?{' '}
          <Link href="/login" className="text-black font-semibold underline underline-offset-4 hover:text-neutral-600">
            Sign In Here
          </Link>
        </p>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (res.ok) {
        router.push('/admin/products');
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || 'Invalid credentials');
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#111111' }}>
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" style={{ backgroundColor: '#B00C13' }}>
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white mb-1">Admin Access</h1>
          <p className="text-gray-400 text-sm">Sign in to manage your products</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border p-8 space-y-5"
          style={{ backgroundColor: '#1a1a1a', borderColor: 'rgba(255,255,255,0.08)' }}
        >
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-lg px-4 py-3 text-white placeholder-gray-600 outline-none transition-colors"
              style={{ backgroundColor: '#111111', border: '1px solid rgba(255,255,255,0.12)' }}
              placeholder="admin"
              required
              autoComplete="username"
              onFocus={(e) => (e.currentTarget.style.borderColor = '#B00C13')}
              onBlur={(e) => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg px-4 py-3 text-white placeholder-gray-600 outline-none transition-colors"
              style={{ backgroundColor: '#111111', border: '1px solid rgba(255,255,255,0.12)' }}
              placeholder="••••••••"
              required
              autoComplete="current-password"
              onFocus={(e) => (e.currentTarget.style.borderColor = '#B00C13')}
              onBlur={(e) => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')}
            />
          </div>

          {error && (
            <div
              className="text-sm rounded-lg px-4 py-3"
              style={{ color: '#fca5a5', backgroundColor: 'rgba(176,12,19,0.15)', border: '1px solid rgba(176,12,19,0.3)' }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full font-semibold py-3 px-6 rounded-lg transition-all text-white"
            style={{ backgroundColor: loading ? '#7a0008' : '#B00C13' }}
            onMouseEnter={(e) => { if (!loading) e.currentTarget.style.backgroundColor = '#FF2B30'; }}
            onMouseLeave={(e) => { if (!loading) e.currentTarget.style.backgroundColor = '#B00C13'; }}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}

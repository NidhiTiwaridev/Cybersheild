import { Lock, Shield } from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';

interface AuthPageProps {
  initialMode?: 'login' | 'register';
}

export function AuthPage({ initialMode = 'login' }: AuthPageProps) {
  const { navigate } = useRouter();
  const { login, register, claimAdmin, bootstrapStatus } = useAuth();

  const [mode, setMode] = useState<'login' | 'register' | 'claim-admin'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const showAdminClaimTab = bootstrapStatus && !bootstrapStatus.adminConfigured;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      let signedInUser;
      if (mode === 'login') {
        signedInUser = await login(email, password);
      } else if (mode === 'register') {
        signedInUser = await register(name, email, password);
      } else {
        signedInUser = await claimAdmin(name, email, password);
      }

      if (signedInUser.role === 'admin') {
        navigate('/admin');
      } else if (signedInUser.role === 'analyst') {
        navigate('/analyst');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#EEF3F7] min-h-[calc(100vh-80px)] py-16 px-6 flex items-center justify-center">
      <div className="w-full max-w-[1000px] grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#DCE4EC]">
        <div className="lg:col-span-5 bg-[#0D2438] text-white p-8 md:p-10 flex flex-col justify-between space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <Shield className="w-5 h-5" strokeWidth={1.75} />
              <span className="font-serif text-[20px] font-semibold">CyberShield Access</span>
            </div>
            <h1 className="font-serif text-[32px] leading-[1.15] font-medium">
              Protected User, Analyst & Admin Consoles
            </h1>
            <p className="text-[14px] text-slate-300 leading-relaxed">
              Sign in with JWT Bearer authentication to access your personal scanner workspace,
              preserve forensic evidence, triage security incidents, or administer platform defense.
            </p>
          </div>

          <div className="pt-6 border-t border-white/15 space-y-2 text-[12px] text-slate-300">
            <div className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5" />
              <span>Sessions use server-signed JWT tokens in memory</span>
            </div>
            <div>Role-enforced access control for User, Analyst, and Admin dashboards</div>
          </div>
        </div>

        <div className="lg:col-span-7 p-8 md:p-10 space-y-6">
          <div className="flex flex-wrap items-center gap-2 border-b border-[#DCE4EC] pb-4">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#0D2438] text-white'
                  : 'bg-[#F5F8FA] text-[#4A5D6E] hover:text-[#0D2438]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#0D2438] text-white'
                  : 'bg-[#F5F8FA] text-[#4A5D6E] hover:text-[#0D2438]'
              }`}
            >
              Create User Account
            </button>
            {showAdminClaimTab && (
              <button
                type="button"
                onClick={() => {
                  setMode('claim-admin');
                  setError(null);
                }}
                className={`px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                  mode === 'claim-admin'
                    ? 'bg-[#0D2438] text-white'
                    : 'bg-[#F5F8FA] text-[#4A5D6E] hover:text-[#0D2438]'
                }`}
              >
                First-Run Admin Setup
              </button>
            )}
          </div>

          {mode === 'claim-admin' && (
            <div className="p-4 bg-[#F5F8FA] border border-[#DCE4EC] text-[13px] text-[#4A5D6E]">
              No administrator account has been configured yet. Create the initial Administrator
              credentials below—from inside the Admin Console you can also provision Security
              Analyst accounts.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {(mode === 'register' || mode === 'claim-admin') && (
              <div>
                <label htmlFor="auth-name" className="block text-[13px] font-semibold text-[#0D2438] mb-1.5">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jordan Patel"
                  className="w-full px-4 py-2.5 text-[14px] bg-[#F5F8FA] border border-[#DCE4EC] focus:outline-none focus:border-[#0D2438]"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-[13px] font-semibold text-[#0D2438] mb-1.5">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-4 py-2.5 text-[14px] bg-[#F5F8FA] border border-[#DCE4EC] focus:outline-none focus:border-[#0D2438]"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-[13px] font-semibold text-[#0D2438] mb-1.5">
                Password {mode !== 'login' && <span className="font-normal text-[#526577]">(min 8 characters)</span>}
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={mode === 'login' ? 1 : 8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-4 py-2.5 text-[14px] bg-[#F5F8FA] border border-[#DCE4EC] focus:outline-none focus:border-[#0D2438]"
              />
            </div>

            {error && (
              <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[13px]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting
                ? 'Authenticating...'
                : mode === 'login'
                  ? 'Sign In to Dashboard'
                  : mode === 'register'
                    ? 'Create Account'
                    : 'Claim Administrator Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

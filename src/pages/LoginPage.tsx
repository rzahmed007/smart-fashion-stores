import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { useCustomerStore } from '@/store/useCustomerStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading, error, clearError } = useCustomerStore();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [localError, setLocalError] = useState<string | null>(null);

  const redirectTo =
    (location.state as { from?: string } | null)?.from &&
    typeof (location.state as { from?: string }).from === 'string'
      ? (location.state as { from: string }).from
      : '/account';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearError();
    setLocalError(null);

    if (!identifier.trim() || !password) {
      setLocalError('Please enter your email and password.');
      return;
    }

    try {
      await login(identifier.trim(), password, rememberMe);
      navigate(redirectTo, { replace: true });
    } catch {
      // error state is handled by useCustomerStore
    }
  };

  const displayError = localError || error;

  return (
    <section className="py-10 sm:py-16 bg-ivory min-h-[75vh]">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'Sign In' }]} />

        <div className="mx-auto max-w-md bg-white border border-border rounded-[6px] p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="h-12 w-12 mx-auto rounded-full bg-ivory border border-border flex items-center justify-center text-brand-green">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-serif text-3xl font-medium text-ink">Sign In</h1>
            <p className="font-sans text-sm text-ink-secondary">
              Access your Smart Fashion Stores account, saved addresses, and order history.
            </p>
          </div>

          {displayError && (
            <div className="p-3 rounded-[4px] bg-red-50 border border-red-200 text-xs font-sans text-red-700">
              {displayError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-identifier"
                className="block font-sans text-xs font-medium text-ink mb-1.5"
              >
                Email Address
              </label>
              <input
                id="login-identifier"
                type="email"
                autoComplete="email"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block font-sans text-xs font-medium text-ink"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="font-sans text-xs text-brand-green hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
              />
            </div>

            <label className="flex items-center gap-2 font-sans text-xs text-ink-secondary cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-border text-brand-green focus:ring-brand-green"
              />
              <span>Keep me signed in</span>
            </label>

            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={isLoading}>
              {isLoading ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>

          <div className="pt-4 border-t border-border text-center space-y-2">
            <p className="font-sans text-xs text-ink-secondary">
              New to Smart Fashion Stores?{' '}
              <Link to="/register" className="text-brand-green font-medium hover:underline">
                Create an account
              </Link>
            </p>
            <p className="font-sans text-xs text-ink-secondary">
              Prefer not to sign in?{' '}
              <Link to="/checkout" className="text-ink underline hover:text-brand-green">
                Continue as Guest
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

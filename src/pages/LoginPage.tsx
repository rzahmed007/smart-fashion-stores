import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
<<<<<<< HEAD
import { Lock } from 'lucide-react';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { useCustomerStore } from '@/store/useCustomerStore';
=======
import { motion } from 'framer-motion';
import { Info, Sparkles } from 'lucide-react';
import { useCustomerStore } from '@/store/useCustomerStore';
import { customerService } from '@/services/customerService';
import { useAuthMuse } from '@/components/auth/FashionMuseController';
import { AuthInput } from '@/components/auth/AuthInput';
import { AuthButton } from '@/components/auth/AuthButton';
import { Button } from '@/components/ui/Button';
import { useMediaQuery } from '@/hooks/useMediaQuery';

const FORM_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
>>>>>>> origin/Juned

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
<<<<<<< HEAD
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
=======
  const loginDemoSession = useCustomerStore((s) => s.loginDemoSession);
  const { setPose, setLookProgress, setOutfit } = useAuthMuse();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const redirectTo = (location.state as { from?: string } | null)?.from || '/account';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
>>>>>>> origin/Juned

  useEffect(() => {
    setOutfit('anarkali');
    setPose('idle');
    setLookProgress(0);
  }, [setOutfit, setPose, setLookProgress]);

  const trimmedId = identifier.trim();
  const isIdentifierValid =
    trimmedId.includes('@')
      ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedId)
      : trimmedId.replace(/\D/g, '').length === 10;

  const isPasswordValid = password.length >= 6;

  const idError = !trimmedId
    ? 'Please enter your email address or 10-digit mobile number.'
    : !isIdentifierValid
    ? 'Enter a valid email address or 10-digit mobile number.'
    : undefined;

  const pwError = !isPasswordValid
    ? 'Please enter a password of at least 6 characters (demo validation).'
    : undefined;

  const syncPasswordMuse = (focused: boolean, visible: boolean) => {
    if (!focused) {
      setPose('idle');
    } else if (visible) {
      setPose('peeking');
    } else {
      setPose('coveringEyes');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
<<<<<<< HEAD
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
=======
    if (isSubmitting) return;

    setSubmitted(true);
    if (idError || pwError) {
      setError(idError ?? pwError ?? 'Please verify your credentials.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const res = await customerService.loginDemo(identifier);
      if (!res.success) {
        setIsSubmitting(false);
        setError(res.message);
        return;
      }

      const isEmail = identifier.includes('@');
      loginDemoSession(
        isEmail
          ? { email: trimmedId }
          : { phone: trimmedId.replace(/\D/g, '').slice(0, 10) || '9820000001' },
        rememberMe
      );

      setPose('welcoming');
      window.setTimeout(() => {
        navigate(redirectTo, { replace: true });
      }, reducedMotion ? 0 : 280);
    } catch {
      setIsSubmitting(false);
      setError('Unable to complete sign-in. Please try again.');
    }
  };

  const handleInstantDemoLogin = () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    loginDemoSession(undefined, true);
    setPose('welcoming');
    window.setTimeout(() => {
      navigate(redirectTo, { replace: true });
    }, reducedMotion ? 0 : 260);
  };

  return (
    <motion.div
      key="auth-login-form"
      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.36, ease: FORM_EASE }}
      className="space-y-5"
    >
      <div>
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-brand-secondary">
          Client Demo Portal
        </p>
        <h1 className="mt-1.5 font-serif text-[32px] sm:text-[38px] font-medium leading-[1.1] text-ink">
          Welcome Back.
        </h1>
        <p className="mt-1.5 font-sans text-sm text-ink-secondary">
          Your next favourite ensemble is just a step away.
        </p>
>>>>>>> origin/Juned
      </div>

      <div className="rounded-[4px] border border-brand-green/25 bg-ivory/75 px-3.5 py-2.5 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-brand-green shrink-0 mt-0.5" aria-hidden="true" />
        <p className="font-sans text-[11px] text-ink-secondary leading-relaxed">
          <strong className="text-ink">Simulated Client Auth:</strong> Validates inputs locally in
          memory. Passwords are never saved to storage or transmitted externally.
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        disabled={isSubmitting}
        onClick={handleInstantDemoLogin}
        className="w-full"
      >
        <Sparkles className="w-4 h-4 text-brand-green" aria-hidden="true" />
        <span>Continue with Demo Customer Login</span>
      </Button>

      <div className="relative flex items-center justify-center">
        <span className="border-t border-border w-full" />
        <span className="bg-white px-3 font-sans text-[10.5px] uppercase tracking-[0.14em] text-ink-secondary shrink-0">
          or sign in with email
        </span>
        <span className="border-t border-border w-full" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.3, delay: reducedMotion ? 0 : 0.08 }}
        >
          <AuthInput
            id="login-id"
            label="Email Address or Mobile"
            type="text"
            autoComplete="username"
            required
            value={identifier}
            isValid={isIdentifierValid}
            error={idError}
            showValidation={submitted}
            onFocus={() => {
              setPose('looking');
              setLookProgress(Math.min(1, identifier.length / 26));
            }}
            onBlur={() => setPose('idle')}
            onChange={(e) => {
              const val = e.target.value;
              setIdentifier(val);
              setError(null);
              setPose('looking');
              setLookProgress(Math.min(1, val.length / 26));
            }}
          />
        </motion.div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.3, delay: reducedMotion ? 0 : 0.16 }}
        >
          <AuthInput
            id="login-pw"
            label="Password"
            isPassword
            required
            autoComplete="current-password"
            value={password}
            showPassword={showPassword}
            error={pwError}
            showValidation={submitted}
            onFocus={() => {
              setPasswordFocused(true);
              syncPasswordMuse(true, showPassword);
            }}
            onBlur={() => {
              setPasswordFocused(false);
              setPose('idle');
            }}
            onTogglePasswordVisibility={() => {
              const nextShow = !showPassword;
              setShowPassword(nextShow);
              if (passwordFocused) {
                syncPasswordMuse(true, nextShow);
              } else {
                setPose(nextShow ? 'peeking' : 'idle');
              }
            }}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(null);
            }}
          />
        </motion.div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.3, delay: reducedMotion ? 0 : 0.24 }}
          className="flex items-center justify-between gap-3 pt-0.5"
        >
          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-brand-green cursor-pointer"
            />
            <span className="font-sans text-xs text-ink-secondary">Remember me</span>
          </label>

          <Link
            to="/forgot-password"
            className="font-sans text-xs font-medium text-brand-green hover:underline"
          >
            Forgot Password?
          </Link>
        </motion.div>

        {error && (
          <motion.p
            role="alert"
            initial={reducedMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[4px] border border-red-200 bg-red-50/70 px-3 py-2 font-sans text-xs font-medium text-red-800"
          >
            {error}
          </motion.p>
        )}

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.3, delay: reducedMotion ? 0 : 0.32 }}
        >
          <AuthButton type="submit" loading={isSubmitting} loadingLabel="Signing In…">
            Sign In
          </AuthButton>
        </motion.div>
      </form>

      <p className="text-center font-sans text-xs text-ink-secondary pt-3 border-t border-border">
        New to Smart Fashion Stores?{' '}
        <Link to="/register" className="font-medium text-brand-green hover:underline">
          Create an account.
        </Link>
      </p>
    </motion.div>
  );
}

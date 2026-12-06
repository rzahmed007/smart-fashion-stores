<<<<<<< HEAD
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { authApi } from '@/services/authApi';

export default function ForgotPasswordPage() {
  const [searchParams] = useSearchParams();
  const resetKey = searchParams.get('key') || '';
  const resetLogin = searchParams.get('login') || '';
  const isResetMode = Boolean(resetKey && resetLogin);
=======
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { customerService } from '@/services/customerService';
import { useAuthMuse } from '@/components/auth/FashionMuseController';
import { AuthInput } from '@/components/auth/AuthInput';
import { AuthButton } from '@/components/auth/AuthButton';
import { useMediaQuery } from '@/hooks/useMediaQuery';

const FORM_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function ForgotPasswordPage() {
  const { setPose, setLookProgress, setOutfit } = useAuthMuse();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    message?: string;
  }>({ type: 'idle' });

  useEffect(() => {
    setOutfit('anarkali');
    setPose('reassuring');
    setLookProgress(0);
  }, [setOutfit, setPose, setLookProgress]);

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
>>>>>>> origin/Juned

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
<<<<<<< HEAD
    setError(null);
    setStatusMessage(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setStatusMessage(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process password reset request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setError('New password must be at least 8 characters and include letters and numbers.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await authApi.resetPassword({
        key: resetKey,
        login: resetLogin,
        newPassword,
      });
      setStatusMessage('Your password has been reset. You can now sign in with your new password.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired password reset link.');
    } finally {
      setIsSubmitting(false);
=======
    if (isSubmitting) return;

    setSubmitted(true);
    setIsSubmitting(true);

    const res = await customerService.requestPasswordResetDemo(email);
    setIsSubmitting(false);

    if (res.success) {
      setPose('welcoming');
      setStatus({ type: 'success', message: res.message });
    } else {
      setPose('reassuring');
      setStatus({ type: 'error', message: res.message });
>>>>>>> origin/Juned
    }
  };

  return (
<<<<<<< HEAD
    <section className="py-10 sm:py-16 bg-ivory min-h-[75vh]">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: isResetMode ? 'Set New Password' : 'Reset Password' }]} />

        <div className="mx-auto max-w-md bg-white border border-border rounded-[6px] p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="h-12 w-12 mx-auto rounded-full bg-ivory border border-border flex items-center justify-center text-brand-green">
              <KeyRound className="w-5 h-5" />
            </div>
            <h1 className="font-serif text-3xl font-medium text-ink">
              {isResetMode ? 'Set New Password' : 'Forgot Password'}
            </h1>
            <p className="font-sans text-sm text-ink-secondary">
              {isResetMode
                ? 'Choose a strong new password for your account.'
                : 'Enter your registered email address to receive a password reset link.'}
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-[4px] bg-red-50 border border-red-200 text-xs font-sans text-red-700">
              {error}
            </div>
          )}

          {statusMessage && (
            <div className="p-3 rounded-[4px] bg-emerald-50 border border-emerald-200 text-xs font-sans text-emerald-800">
              {statusMessage}
            </div>
          )}

          {isResetMode ? (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="reset-new-password"
                  className="block font-sans text-xs font-medium text-ink mb-1.5"
                >
                  New Password
                </label>
                <input
                  id="reset-new-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 8 chars with letters & numbers"
                  className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
                />
              </div>

              <div>
                <label
                  htmlFor="reset-confirm-password"
                  className="block font-sans text-xs font-medium text-ink mb-1.5"
                >
                  Confirm New Password
                </label>
                <input
                  id="reset-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                  className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Resetting Password...' : 'Reset Password'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block font-sans text-xs font-medium text-ink mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Sending Reset Link...' : 'Send Reset Link'}
              </Button>
            </form>
          )}

          <div className="pt-4 border-t border-border text-center">
            <Link to="/login" className="font-sans text-xs text-brand-green font-medium hover:underline">
              Back to Sign In
            </Link>
          </div>
        </div>
=======
    <motion.div
      key="auth-forgot-form"
      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.36, ease: FORM_EASE }}
      className="space-y-6"
    >
      <div>
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-brand-secondary">
          Account Recovery · Demo
        </p>
        <h1 className="mt-1.5 font-serif text-[32px] sm:text-[36px] font-medium leading-[1.1] text-ink">
          Forgot Your Password?
        </h1>
        <p className="mt-1.5 font-sans text-sm text-ink-secondary">
          It happens. Let's help you get back to discovering your favourite styles.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AuthInput
          id="fp-email"
          label="Email Address"
          type="email"
          autoComplete="email"
          required
          value={email}
          isValid={isEmailValid}
          error={!isEmailValid ? 'Please enter a valid email address.' : undefined}
          showValidation={submitted}
          onFocus={() => {
            setPose('looking');
            setLookProgress(Math.min(1, email.length / 26));
          }}
          onBlur={() => setPose('reassuring')}
          onChange={(e) => {
            setEmail(e.target.value);
            setStatus({ type: 'idle' });
            setPose('looking');
            setLookProgress(Math.min(1, e.target.value.length / 26));
          }}
        />

        {status.type === 'error' && (
          <motion.p
            role="alert"
            initial={reducedMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[4px] border border-red-200 bg-red-50/70 px-3 py-2 font-sans text-xs font-medium text-red-800"
          >
            {status.message}
          </motion.p>
        )}

        {status.type === 'success' && (
          <motion.div
            role="status"
            initial={reducedMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-2.5 rounded-[4px] border border-brand-green/30 bg-ivory px-3.5 py-3 font-sans text-xs text-brand-green"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{status.message}</span>
          </motion.div>
        )}

        <AuthButton type="submit" loading={isSubmitting} loadingLabel="Preparing Link…">
          Send Reset Link
        </AuthButton>
      </form>

      <div className="pt-3 border-t border-border text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-brand-green hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Return to Sign In</span>
        </Link>
>>>>>>> origin/Juned
      </div>
    </motion.div>
  );
}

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

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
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
    }
  };

  return (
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
      </div>
    </motion.div>
  );
}

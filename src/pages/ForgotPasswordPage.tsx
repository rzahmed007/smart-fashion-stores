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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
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
    }
  };

  return (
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
      </div>
    </motion.div>
  );
}

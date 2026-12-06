import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
<<<<<<< HEAD
import { UserPlus } from 'lucide-react';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { useCustomerStore } from '@/store/useCustomerStore';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, isLoading, error, clearError } = useCustomerStore();
=======
import { motion } from 'framer-motion';
import { Info } from 'lucide-react';
import { useCustomerStore } from '@/store/useCustomerStore';
import { customerService } from '@/services/customerService';
import { useAuthMuse } from '@/components/auth/FashionMuseController';
import { AuthInput } from '@/components/auth/AuthInput';
import { AuthButton } from '@/components/auth/AuthButton';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { useMediaQuery } from '@/hooks/useMediaQuery';

const FORM_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function RegisterPage() {
  const navigate = useNavigate();
  const loginDemoSession = useCustomerStore((s) => s.loginDemoSession);
  const { setPose, setLookProgress, setOutfit } = useAuthMuse();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
>>>>>>> origin/Juned

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
<<<<<<< HEAD
  const [localError, setLocalError] = useState<string | null>(null);
=======
  const [showPassword, setShowPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
>>>>>>> origin/Juned

  useEffect(() => {
    setOutfit('kurti');
    setPose('idle');
    setLookProgress(0);
  }, [setOutfit, setPose, setLookProgress]);

  const isNameValid = fullName.trim().length >= 2;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const cleanPhone = phone.replace(/\D/g, '');
  const isPhoneValid = cleanPhone.length === 10;
  const isPasswordValid = password.length >= 6;
  const isConfirmValid = confirmPassword.length >= 6 && confirmPassword === password;

  const nameErr = !isNameValid ? 'Please enter your full name.' : undefined;
  const emailErr = !isEmailValid ? 'Please enter a valid email address.' : undefined;
  const phoneErr = !isPhoneValid ? 'Please enter a valid 10-digit mobile number.' : undefined;
  const pwErr = !isPasswordValid ? 'Password must be at least 6 characters.' : undefined;
  const cpwErr =
    confirmPassword.length === 0
      ? 'Please confirm your password.'
      : confirmPassword !== password
      ? 'Passwords do not match.'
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

    if (fullName.trim().length < 2) {
      setLocalError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setLocalError('Password must be at least 8 characters and include letters and numbers.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }

    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      navigate('/account', { replace: true });
    } catch {
      // error state is handled by useCustomerStore
=======
    if (isSubmitting) return;

    setSubmitted(true);
    const firstFieldError = nameErr ?? emailErr ?? phoneErr ?? pwErr ?? cpwErr;
    if (firstFieldError) {
      setError(firstFieldError);
      return;
    }
    if (!acceptedTerms) {
      setError('Please accept the draft Terms & Conditions and Privacy Policy.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const res = await customerService.registerDemo({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: cleanPhone,
      });

      if (!res.success) {
        setIsSubmitting(false);
        setError(res.message);
        return;
      }

      // Only non-sensitive profile display fields are persisted locally; password is never stored
      loginDemoSession(
        {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: cleanPhone,
        },
        true
      );

      setPose('welcoming');
      window.setTimeout(() => {
        navigate('/account', { replace: true });
      }, reducedMotion ? 0 : 280);
    } catch {
      setIsSubmitting(false);
      setError('Unable to create account right now. Please try again.');
>>>>>>> origin/Juned
    }
  };

  const displayError = localError || error;

  return (
<<<<<<< HEAD
    <section className="py-10 sm:py-16 bg-ivory min-h-[75vh]">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'Create Account' }]} />

        <div className="mx-auto max-w-md bg-white border border-border rounded-[6px] p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="h-12 w-12 mx-auto rounded-full bg-ivory border border-border flex items-center justify-center text-brand-green">
              <UserPlus className="w-5 h-5" />
            </div>
            <h1 className="font-serif text-3xl font-medium text-ink">Create Account</h1>
            <p className="font-sans text-sm text-ink-secondary">
              Register for faster checkout, saved addresses, and order tracking.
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
                htmlFor="register-name"
                className="block font-sans text-xs font-medium text-ink mb-1.5"
              >
                Full Name
              </label>
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ayesha Khan"
                className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
              />
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block font-sans text-xs font-medium text-ink mb-1.5"
              >
                Email Address
              </label>
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
              />
            </div>

            <div>
              <label
                htmlFor="register-phone"
                className="block font-sans text-xs font-medium text-ink mb-1.5"
              >
                Mobile Number
              </label>
              <input
                id="register-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
              />
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block font-sans text-xs font-medium text-ink mb-1.5"
              >
                Password
              </label>
              <input
                id="register-password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 chars with letters & numbers"
                className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
              />
            </div>

            <div>
              <label
                htmlFor="register-confirm-password"
                className="block font-sans text-xs font-medium text-ink mb-1.5"
              >
                Confirm Password
              </label>
              <input
                id="register-confirm-password"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
              />
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={isLoading}>
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          <div className="pt-4 border-t border-border text-center">
            <p className="font-sans text-xs text-ink-secondary">
              Already have an account?{' '}
              <Link to="/login" className="text-brand-green font-medium hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </div>
=======
    <motion.div
      key="auth-register-form"
      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.36, ease: FORM_EASE }}
      className="space-y-4"
    >
      <div>
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-brand-secondary">
          Client Demo Membership
        </p>
        <h1 className="mt-1.5 font-serif text-[30px] sm:text-[36px] font-medium leading-[1.1] text-ink">
          Become Part of Our Story.
        </h1>
        <p className="mt-1.5 font-sans text-sm text-ink-secondary">
          Create your account and discover a more personal way to experience Indian ethnic fashion.
        </p>
>>>>>>> origin/Juned
      </div>

      <div className="rounded-[4px] border border-brand-green/25 bg-ivory/75 px-3.5 py-2.5 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-brand-green shrink-0 mt-0.5" aria-hidden="true" />
        <p className="font-sans text-[11px] text-ink-secondary leading-relaxed">
          Demo registration only. Passwords are checked strictly in memory and never stored in
          localStorage or transmitted externally.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <AuthInput
          id="reg-name"
          label="Full Name"
          type="text"
          autoComplete="name"
          required
          value={fullName}
          isValid={isNameValid}
          error={nameErr}
          showValidation={submitted}
          onFocus={() => {
            setPose('looking');
            setLookProgress(Math.min(1, fullName.length / 22));
          }}
          onBlur={() => setPose('idle')}
          onChange={(e) => {
            setFullName(e.target.value);
            setError(null);
            setPose('looking');
            setLookProgress(Math.min(1, e.target.value.length / 22));
          }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <AuthInput
            id="reg-email"
            label="Email Address"
            type="email"
            autoComplete="email"
            required
            value={email}
            isValid={isEmailValid}
            error={emailErr}
            showValidation={submitted}
            onFocus={() => {
              setPose('looking');
              setLookProgress(Math.min(1, email.length / 26));
            }}
            onBlur={() => setPose('idle')}
            onChange={(e) => {
              setEmail(e.target.value);
              setError(null);
              setPose('looking');
              setLookProgress(Math.min(1, e.target.value.length / 26));
            }}
          />

          <AuthInput
            id="reg-phone"
            label="Mobile Number"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            required
            value={phone}
            isValid={isPhoneValid}
            error={phoneErr}
            showValidation={submitted}
            onFocus={() => {
              setPose('looking');
              setLookProgress(Math.min(1, phone.length / 10));
            }}
            onBlur={() => setPose('idle')}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/\D/g, '');
              setPhone(cleaned);
              setError(null);
              setPose('looking');
              setLookProgress(Math.min(1, cleaned.length / 10));
            }}
          />
        </div>

        <div className="space-y-2">
          <AuthInput
            id="reg-pw"
            label="Password"
            isPassword
            required
            autoComplete="new-password"
            value={password}
            showPassword={showPassword}
            error={pwErr}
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

          <PasswordStrength password={password} />
        </div>

        <AuthInput
          id="reg-cpw"
          label="Confirm Password"
          isPassword
          required
          autoComplete="new-password"
          value={confirmPassword}
          showPassword={showPassword}
          isValid={isConfirmValid}
          error={cpwErr}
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
            setConfirmPassword(e.target.value);
            setError(null);
          }}
        />

        <label className="flex items-start gap-2.5 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => {
              setAcceptedTerms(e.target.checked);
              setError(null);
            }}
            className="mt-0.5 h-4 w-4 rounded border-border accent-brand-green cursor-pointer shrink-0"
          />
          <span className="font-sans text-xs text-ink-secondary leading-relaxed">
            I agree to the{' '}
            <Link to="/terms" className="text-brand-green font-medium hover:underline">
              Terms & Conditions
            </Link>{' '}
            and{' '}
            <Link to="/privacy-policy" className="text-brand-green font-medium hover:underline">
              Privacy Policy
            </Link>
            .
          </span>
        </label>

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

        <AuthButton type="submit" loading={isSubmitting} loadingLabel="Creating Account…">
          Create My Account
        </AuthButton>
      </form>

      <p className="text-center font-sans text-xs text-ink-secondary pt-3 border-t border-border">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-brand-green hover:underline">
          Sign In.
        </Link>
      </p>
    </motion.div>
  );
}

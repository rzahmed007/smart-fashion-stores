import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCustomerStore } from '@/store/useCustomerStore';
import { useAuthMuse } from '@/components/auth/FashionMuseController';
import { AuthInput } from '@/components/auth/AuthInput';
import { AuthButton } from '@/components/auth/AuthButton';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { useMediaQuery } from '@/hooks/useMediaQuery';

const FORM_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function RegisterPage() {
  const navigate = useNavigate();
  const register = useCustomerStore((s) => s.register);
  const isLoading = useCustomerStore((s) => s.isLoading);
  const { setPose, setLookProgress, setOutfit } = useAuthMuse();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    if (isLoading) return;

    setSubmitted(true);
    const firstFieldError = nameErr ?? emailErr ?? phoneErr ?? pwErr ?? cpwErr;
    if (firstFieldError) {
      setError(firstFieldError);
      setPose('concerned');
      return;
    }
    if (!acceptedTerms) {
      setError('Please accept the Terms & Conditions and Privacy Policy.');
      setPose('concerned');
      return;
    }

    setError(null);
    await register({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: cleanPhone,
      password,
    });

    const storeError = useCustomerStore.getState().error;
    if (storeError) {
      setError(storeError);
      setPose('concerned');
      return;
    }

    setError(null);
    setPose('welcoming');
    window.setTimeout(() => {
      navigate('/account', { replace: true });
    }, reducedMotion ? 0 : 520);
  };

  return (
    <motion.div
      key="auth-register-form"
      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.36, ease: FORM_EASE }}
      className="space-y-4"
    >
      <div>
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-brand-secondary">
          Join Smart Fashion
        </p>
        <h1 className="mt-1.5 font-serif text-[30px] sm:text-[36px] font-medium leading-[1.1] text-ink">
          Become Part of Our Story.
        </h1>
        <p className="mt-1.5 font-sans text-sm text-ink-secondary">
          Create your account to save delivery addresses and track your orders.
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
          onBlur={() => setPose(error ? 'concerned' : 'idle')}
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
            onBlur={() => setPose(error ? 'concerned' : 'idle')}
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
            onBlur={() => setPose(error ? 'concerned' : 'idle')}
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
              setPose(error ? 'concerned' : 'idle');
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
              syncPasswordMuse(true, showPassword);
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
            setPose(error ? 'concerned' : 'idle');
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
            syncPasswordMuse(true, showPassword);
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

        <AuthButton type="submit" loading={isLoading} loadingLabel="Creating Account…">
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

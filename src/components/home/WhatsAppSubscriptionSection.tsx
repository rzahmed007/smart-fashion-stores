import * as React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowRight, Check, CheckCircle2, Loader2, MessageCircle } from 'lucide-react';
import { subscriptionService } from '@/services/subscriptionService';
import {
  EDITORIAL_EASE,
  useReplayableEditorialScroll,
} from '@/components/home/EditorialScrollPrimitives';
import { cn } from '@/utils/cn';

export function WhatsAppSubscriptionSection() {
  const sectionRef = React.useRef<HTMLElement>(null);

  const [phone, setPhone] = React.useState('');
  const [consent, setConsent] = React.useState(false);
  const [status, setStatus] = React.useState<{
    type: 'idle' | 'success' | 'error';
    message?: string;
  }>({ type: 'idle' });
  const [submitting, setSubmitting] = React.useState(false);

  const {
    reducedMotion,
    isDesktop,
    isTablet,
    staggerStep,
    initialState,
    animateTarget,
  } = useReplayableEditorialScroll(sectionRef, {
    entryAmount: 0.22,
    desktopParallax: 0,
    tabletParallax: 0,
  });

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/\D/g, '').slice(0, 10);
    setPhone(cleaned);
    if (status.type !== 'idle') {
      setStatus({ type: 'idle' });
    }
  };

  const handleConsentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setConsent(e.target.checked);
    if (status.type === 'error') {
      setStatus({ type: 'idle' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    // Client-side pre-validation matching subscriptionService rules
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setStatus({
        type: 'error',
        message: 'Please enter a valid 10-digit Indian mobile number (starting with 6–9).',
      });
      return;
    }

    if (!consent) {
      setStatus({
        type: 'error',
        message: 'Please check the consent box to receive WhatsApp collection announcements.',
      });
      return;
    }

    setSubmitting(true);
    setStatus({ type: 'idle' });
    const res = await subscriptionService.subscribeWhatsApp({ phone, consent });
    setSubmitting(false);

    if (res.success) {
      setStatus({ type: 'success', message: res.message });
      setPhone('');
      setConsent(false);
    } else {
      setStatus({ type: 'error', message: res.message });
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="whatsapp-circle-heading"
      className="py-12 sm:py-16 lg:py-20 bg-[#F8F7EE]"
    >
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        {/* 1. Outer Forest-Green Editorial Container */}
        <motion.div
          initial={initialState}
          animate={animateTarget}
          variants={{
            hidden: { opacity: 0, y: reducedMotion ? 0 : 22 },
            visible: { opacity: 1, y: 0 },
          }}
          transition={{
            duration: reducedMotion ? 0.01 : 0.75,
            ease: EDITORIAL_EASE,
          }}
          className="relative overflow-hidden rounded-[6px] border border-[#B49A62]/35 bg-gradient-to-br from-[#263F19] via-[#1F3817] to-[#263F19] px-6 py-10 sm:px-10 sm:py-14 lg:px-16 lg:py-16 text-[#F8F7EE] shadow-[0_24px_50px_-24px_rgba(31,56,23,0.45)]"
        >
          {/* Subtle top antique-gold filigree hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#B49A62]/55 to-transparent"
          />

          {/* Subtle floating concentric atelier ring accents (desktop idle breathing, disabled on reduced motion) */}
          {!reducedMotion && isDesktop && (
            <motion.div
              aria-hidden="true"
              animate={{
                scale: [1, 1.045, 1],
                opacity: [0.06, 0.1, 0.06],
              }}
              transition={{
                duration: 9,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="pointer-events-none -right-24 -top-24 absolute h-96 w-96 rounded-full border border-[#B49A62]"
            />
          )}
          {!reducedMotion && isDesktop && (
            <motion.div
              aria-hidden="true"
              animate={{
                scale: [1.03, 0.99, 1.03],
                opacity: [0.04, 0.08, 0.04],
              }}
              transition={{
                duration: 11,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="pointer-events-none -left-20 -bottom-28 absolute h-80 w-80 rounded-full border border-[#B49A62]"
            />
          )}

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* LEFT SIDE: Editorial Copy */}
            <div className="lg:col-span-6 space-y-5">
              {/* 2. Small Uppercase Label */}
              <motion.div
                initial={initialState}
                animate={animateTarget}
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  visible: { opacity: 1, y: 0 },
                }}
                transition={{
                  duration: reducedMotion ? 0.01 : 0.6,
                  delay: reducedMotion ? 0 : staggerStep * 0.8,
                  ease: EDITORIAL_EASE,
                }}
                className="inline-flex items-center gap-2 typo-label text-[11px] tracking-[0.22em] text-[#D7C08D]"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#B49A62]" aria-hidden="true" />
                <span>A Private Invitation</span>
              </motion.div>

              {/* 3. Large Serif Headline (line reveal, unbroken single heading string) */}
              <h2
                id="whatsapp-circle-heading"
                className="typo-heading text-[32px] sm:text-[40px] lg:text-[46px] leading-[1.08] text-[#F8F7EE]"
              >
                <span className="block overflow-hidden py-1 -my-1">
                  <motion.span
                    className="block will-change-transform"
                    initial={initialState}
                    animate={animateTarget}
                    variants={{
                      hidden: { y: '105%', opacity: 0.15 },
                      visible: { y: '0%', opacity: 1 },
                    }}
                    transition={{
                      duration: reducedMotion ? 0.01 : 0.8,
                      delay: reducedMotion ? 0 : staggerStep * 1.8,
                      ease: EDITORIAL_EASE,
                    }}
                  >
                    A little closer to the art of dressing.
                  </motion.span>
                </span>
              </h2>

              {/* 4. Supporting Description */}
              <motion.p
                initial={initialState}
                animate={animateTarget}
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: { opacity: 1, y: 0 },
                }}
                transition={{
                  duration: reducedMotion ? 0.01 : 0.65,
                  delay: reducedMotion ? 0 : staggerStep * 2.8,
                  ease: EDITORIAL_EASE,
                }}
                className="font-sans text-sm sm:text-[15.5px] leading-relaxed text-[#F8F7EE]/82 max-w-xl"
              >
                Discover new collections, exclusive previews, handcrafted arrivals and personal
                styling invitations through our private WhatsApp circle.
              </motion.p>

              {/* Subtle Heritage Brand Detail */}
              <motion.div
                initial={initialState}
                animate={animateTarget}
                variants={{
                  hidden: { opacity: 0, y: 10 },
                  visible: { opacity: 1, y: 0 },
                }}
                transition={{
                  duration: reducedMotion ? 0.01 : 0.55,
                  delay: reducedMotion ? 0 : staggerStep * 3.4,
                  ease: EDITORIAL_EASE,
                }}
                className="pt-1 hidden sm:flex items-center gap-3 text-[10.5px] typo-label tracking-[0.18em] text-[#B49A62]/90"
              >
                <span aria-hidden="true" className="h-px w-8 bg-[#B49A62]/50" />
                <span>Chanderi Previews · Restock Alerts · Atelier Styling</span>
              </motion.div>
            </div>

            {/* RIGHT SIDE: Luxury Subscription Card */}
            <div className="lg:col-span-6">
              <div className="rounded-[6px] border border-[#B49A62]/30 bg-[#1B3113]/85 p-5 sm:p-7 lg:p-8">
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  {/* 5. Form Controls (input + CTA) */}
                  <motion.div
                    initial={initialState}
                    animate={animateTarget}
                    variants={{
                      hidden: { opacity: 0, y: isTablet ? 16 : 12 },
                      visible: { opacity: 1, y: 0 },
                    }}
                    transition={{
                      duration: reducedMotion ? 0.01 : 0.6,
                      delay: reducedMotion ? 0 : staggerStep * 3.8,
                      ease: EDITORIAL_EASE,
                    }}
                    className="space-y-3"
                  >
                    <label
                      htmlFor="whatsapp-phone-input"
                      className="block typo-label text-[10.5px] tracking-[0.18em] text-[#D7C08D]"
                    >
                      Private WhatsApp Circle (+91 India)
                    </label>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="flex flex-1 items-center rounded-[4px] border border-[#DDDCCF] bg-[#F8F7EE] transition-all duration-200 focus-within:border-[#B49A62] focus-within:ring-2 focus-within:ring-[#B49A62]/35">
                        <span className="px-3.5 py-3 font-sans text-sm font-semibold text-[#293324] border-r border-[#DDDCCF]">
                          +91
                        </span>
                        <input
                          id="whatsapp-phone-input"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel-national"
                          maxLength={10}
                          value={phone}
                          onChange={handlePhoneChange}
                          placeholder="10-digit mobile number"
                          aria-label="Mobile number for WhatsApp updates"
                          aria-invalid={status.type === 'error'}
                          className="h-12 flex-1 bg-transparent px-3.5 font-sans text-sm text-[#293324] placeholder:text-[#77776C] focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="group/cta inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[4px] bg-[#C5AD74] px-6 font-sans text-sm font-medium tracking-[0.04em] text-[#1F3817] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#D4BE89] hover:shadow-[0_10px_22px_-8px_rgba(180,154,98,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8F7EE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1F3817] disabled:pointer-events-none disabled:opacity-60"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                            <span>Joining...</span>
                          </>
                        ) : (
                          <>
                            <span>Join the Inner Circle</span>
                            <ArrowRight
                              aria-hidden="true"
                              className="w-4 h-4 transition-transform duration-300 ease-out group-hover/cta:translate-x-1"
                            />
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>

                  {/* 6. Consent Checkbox & Privacy Text */}
                  <motion.div
                    initial={initialState}
                    animate={animateTarget}
                    variants={{
                      hidden: { opacity: 0, y: 12 },
                      visible: { opacity: 1, y: 0 },
                    }}
                    transition={{
                      duration: reducedMotion ? 0.01 : 0.55,
                      delay: reducedMotion ? 0 : staggerStep * 4.8,
                      ease: EDITORIAL_EASE,
                    }}
                  >
                    <label className="group/consent flex items-start gap-3 cursor-pointer select-none pt-1">
                      <span className="relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                        <input
                          type="checkbox"
                          checked={consent}
                          onChange={handleConsentChange}
                          className="peer sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={cn(
                            'h-4 w-4 rounded-[3px] border transition-all duration-200 flex items-center justify-center peer-focus-visible:ring-2 peer-focus-visible:ring-[#F8F7EE] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#1B3113]',
                            consent
                              ? 'border-[#C5AD74] bg-[#C5AD74] text-[#1F3817] scale-100'
                              : 'border-[#F8F7EE]/45 bg-transparent group-hover/consent:border-[#B49A62]'
                          )}
                        >
                          {consent && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </span>
                      <span className="font-sans text-xs leading-relaxed text-[#F8F7EE]/78">
                        I agree to receive collection announcements and styling updates from Smart
                        Fashion Stores via WhatsApp (demo simulation — no real messages sent).
                      </span>
                    </label>
                  </motion.div>

                  {/* Validation Error Message */}
                  {status.type === 'error' && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      role="alert"
                      className="flex items-start gap-2 rounded-[4px] border border-[#F5B8B8]/40 bg-[#4A1C1C]/55 px-3.5 py-2.5 font-sans text-xs text-[#FCE2E2]"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#F6B3B3]" />
                      <span>{status.message}</span>
                    </motion.div>
                  )}

                  {/* Honest Demo Confirmation Banner */}
                  {status.type === 'success' && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      role="status"
                      className="flex items-start gap-2.5 rounded-[4px] border border-[#B49A62]/55 bg-[#2A491E] px-4 py-3 font-sans text-xs sm:text-sm text-[#F8F7EE]"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#D7C08D]" />
                      <span>{status.message}</span>
                    </motion.div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

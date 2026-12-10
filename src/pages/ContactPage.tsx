import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  HelpCircle,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { BUSINESS_INFO, FAQ_CATEGORIES } from '@/data/brandContent';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { WhatsAppBrandIcon } from '@/components/ui/WhatsAppBrandIcon';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export default function ContactPage() {
  const channelSectionRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [ioUnsupported] = useState(
    () => typeof window !== 'undefined' && typeof IntersectionObserver === 'undefined'
  );
  const channelInView = useInView(channelSectionRef, { once: true, amount: 0.25 });
  const channelRevealed = reducedMotion || ioUnsupported || channelInView;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [status, setStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    text?: string;
  }>({ type: 'idle' });

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(BUSINESS_INFO.contactPageAddress);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setStatus({ type: 'error', text: 'Please enter your full name.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    if (phone.trim() && phone.replace(/\D/g, '').length !== 10) {
      setStatus({ type: 'error', text: 'Please enter a valid 10-digit mobile number.' });
      return;
    }
    if (!subject.trim()) {
      setStatus({ type: 'error', text: 'Please enter a subject for your inquiry.' });
      return;
    }
    if (message.trim().length < 10) {
      setStatus({ type: 'error', text: 'Please enter a message of at least 10 characters.' });
      return;
    }

    setStatus({
      type: 'error',
      text: `Online contact form submission is not yet connected. Please call or WhatsApp ${BUSINESS_INFO.phoneDisplay} for immediate assistance.`,
    });
  };

  const quickFaqs = FAQ_CATEGORIES.slice(0, 3).map((cat) => cat.items[0]);

  return (
    <section className="py-8 sm:py-12 bg-ivory min-h-[75vh]">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'Contact Us' }]} />

        <div className="max-w-2xl pb-5 sm:pb-6">
          <p className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-brand-secondary">
            Customer Concierge
          </p>
          <h1 className="mt-2 font-serif text-[32px] sm:text-[42px] font-medium leading-[1.1] text-ink">
            Contact Us
          </h1>
          <p className="mt-2.5 font-sans text-sm sm:text-base leading-relaxed text-ink-secondary">
            Need styling advice, sizing assistance, or order support? Connect with{' '}
            {BUSINESS_INFO.businessName} directly using the details below or explore our Frequently
            Asked Questions.
          </p>
        </div>

        {/* Official WhatsApp Channel Section */}
        <motion.div
          ref={channelSectionRef}
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={channelRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.65, ease: EDITORIAL_EASE }}
          aria-labelledby="whatsapp-channel-heading"
          className="relative mb-6 sm:mb-8 overflow-hidden rounded-[6px] border border-[#B59A5B]/35 bg-[linear-gradient(135deg,#263F12_0%,#203D19_58%,#1A3114_100%)] px-5 py-5 sm:px-7 sm:py-6 lg:px-9 lg:py-6 text-ivory shadow-[0_14px_32px_-20px_rgba(32,61,25,0.5)]"
        >
          {/* Subtle champagne-gold & muted-green decorative hairlines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#CBB070]/65 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-brand-secondary/15 blur-3xl"
          />

          <div className="relative flex flex-col items-center text-center lg:flex-row lg:items-center lg:justify-between lg:text-left gap-5 lg:gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center justify-center lg:justify-start gap-2 mb-1.5">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#DFC890]/40 bg-white/10 text-[#DFC890]">
                  <WhatsAppBrandIcon className="w-3 h-3" />
                </span>
                <p className="typo-label text-[10.5px] tracking-[0.2em] text-[#DFC890]">
                  STAY CONNECTED
                </p>
                <span
                  aria-hidden="true"
                  className="hidden sm:block h-px w-8 bg-gradient-to-r from-[#DFC890]/60 to-transparent"
                />
              </div>

              <h2
                id="whatsapp-channel-heading"
                className="font-display font-semibold text-[25px] sm:text-[30px] lg:text-[32px] leading-[1.12] tracking-[-0.01em] text-ivory"
              >
                Join Our WhatsApp Channel
              </h2>

              <p className="mt-1.5 typo-body text-xs sm:text-sm leading-relaxed text-ivory/85 max-w-xl mx-auto lg:mx-0">
                Be the first to discover new collections, exclusive launches, styling inspiration and
                updates from Smart Fashion Stores.
              </p>
            </div>

            <div className="w-full sm:w-auto lg:w-[320px] lg:shrink-0 flex flex-col items-center lg:items-end text-center lg:text-right gap-2">
              <a
                href={BUSINESS_INFO.whatsappChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow our channel on WhatsApp (opens in a new tab)"
                className={cn(
                  'group/wa w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[44px] px-6 py-2.5 rounded-[4px] bg-ivory text-[#203D19] border border-[#DFC890]/60 typo-label text-[11px] tracking-[0.14em] shadow-sm transition-all duration-300 ease-out hover:bg-[#F3EEDB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC890] focus-visible:ring-offset-2 focus-visible:ring-offset-brand-green',
                  !reducedMotion &&
                    'hover:-translate-y-0.5 hover:shadow-[0_10px_22px_-10px_rgba(0,0,0,0.45)]'
                )}
              >
                <WhatsAppBrandIcon
                  className={cn(
                    'w-4 h-4 text-[#1E5631] shrink-0 transition-transform duration-300 ease-out',
                    !reducedMotion && 'group-hover/wa:scale-110'
                  )}
                />
                <span>FOLLOW OUR CHANNEL</span>
                <ArrowUpRight
                  className={cn(
                    'w-3.5 h-3.5 text-[#203D19] shrink-0 transition-transform duration-300 ease-out',
                    !reducedMotion &&
                      'group-hover/wa:translate-x-0.5 group-hover/wa:-translate-y-0.5'
                  )}
                  aria-hidden="true"
                />
              </a>

              <p className="font-sans text-[11.5px] leading-snug text-ivory/75 max-w-sm lg:max-w-[300px]">
                Stay connected with Smart Fashion Stores. Updates, inspiration and new arrivals,
                delivered directly to your WhatsApp.
              </p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Official Business Contact Details Column */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-border rounded-[4px] p-6 space-y-5">
              <div className="border-b border-border pb-3.5">
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-brand-secondary">
                  Business Name
                </p>
                <h2 className="mt-1 font-serif text-2xl font-medium text-ink flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-brand-green shrink-0" aria-hidden="true" />
                  <span>{BUSINESS_INFO.businessName}</span>
                </h2>
              </div>

              <div className="space-y-4 font-sans text-sm">
                {/* Visit Us */}
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-brand-green shrink-0 mt-1" aria-hidden="true" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs uppercase tracking-wider text-ink-secondary">Visit Us</p>
                    <p className="mt-0.5 text-ink leading-relaxed">
                      {BUSINESS_INFO.contactPageAddress}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => void handleCopyAddress()}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border border-border bg-ivory/60 font-sans text-xs font-medium text-ink hover:border-brand-green hover:text-brand-green transition-colors"
                      >
                        {copiedAddress ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-brand-green" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Copy Address</span>
                          </>
                        )}
                      </button>
                      <a
                        href={BUSINESS_INFO.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-sans text-xs font-medium text-brand-green hover:underline"
                      >
                        <span>View on Google Maps</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Call Us */}
                <div className="flex items-start gap-3 pt-1 border-t border-border/60">
                  <Phone className="w-4 h-4 text-brand-green shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-ink-secondary">Call Us</p>
                    <a
                      href={BUSINESS_INFO.phoneHref}
                      className="mt-0.5 inline-block font-medium text-brand-green hover:underline"
                    >
                      {BUSINESS_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                {/* WhatsApp */}
                <div className="flex items-start gap-3 pt-1 border-t border-border/60">
                  <MessageCircle className="w-4 h-4 text-brand-green shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-ink-secondary">WhatsApp</p>
                    <a
                      href={BUSINESS_INFO.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-block font-medium text-brand-green hover:underline"
                    >
                      {BUSINESS_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                {/* Verified Email (hidden until verified) */}
                {BUSINESS_INFO.verifiedEmail && (
                  <div className="flex items-start gap-3 pt-1 border-t border-border/60">
                    <Mail className="w-4 h-4 text-brand-green shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <p className="text-xs uppercase tracking-wider text-ink-secondary">Email Us</p>
                      <a
                        href={`mailto:${BUSINESS_INFO.verifiedEmail}`}
                        className="mt-0.5 inline-block font-medium text-brand-green hover:underline break-all"
                      >
                        {BUSINESS_INFO.verifiedEmail}
                      </a>
                    </div>
                  </div>
                )}

                {/* Business Registration */}
                <div className="flex items-start gap-3 pt-1 border-t border-border/60">
                  <ShieldCheck className="w-4 h-4 text-brand-green shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-ink-secondary">
                      Business Registration
                    </p>
                    <p className="mt-0.5 font-medium text-ink tracking-wide">
                      GSTIN: {BUSINESS_INFO.gstin}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick FAQ Preview */}
            <div className="bg-white border border-border rounded-[4px] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-medium text-ink flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-brand-green" aria-hidden="true" />
                  <span>Quick Answers</span>
                </h2>
                <Link to="/faq" className="font-sans text-xs font-medium text-brand-green hover:underline">
                  View All FAQs
                </Link>
              </div>
              <ul className="divide-y divide-border">
                {quickFaqs.map((faq) => (
                  <li key={faq.question} className="py-2.5 first:pt-1 last:pb-0">
                    <p className="font-sans text-xs font-semibold text-ink">{faq.question}</p>
                    <p className="mt-1 font-sans text-xs text-ink-secondary leading-relaxed">
                      {faq.answer}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Contact Form Column */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-border rounded-[4px] p-6 sm:p-8">
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-ink">
                Send a Message
              </h2>
              <p className="mt-1 font-sans text-xs text-ink-secondary">
                Share your sizing, styling, or order inquiry below.
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cnt-name" className="block font-sans text-xs font-medium text-ink mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="cnt-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-ivory/30 font-sans text-sm focus:outline-none focus:border-brand-green"
                    />
                  </div>
                  <div>
                    <label htmlFor="cnt-email" className="block font-sans text-xs font-medium text-ink mb-1.5">
                      Email Address *
                    </label>
                    <input
                      id="cnt-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-ivory/30 font-sans text-sm focus:outline-none focus:border-brand-green"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cnt-phone" className="block font-sans text-xs font-medium text-ink mb-1.5">
                      Mobile Number (Optional)
                    </label>
                    <input
                      id="cnt-phone"
                      type="tel"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="10-digit mobile number"
                      className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-ivory/30 font-sans text-sm focus:outline-none focus:border-brand-green"
                    />
                  </div>
                  <div>
                    <label htmlFor="cnt-subject" className="block font-sans text-xs font-medium text-ink mb-1.5">
                      Subject *
                    </label>
                    <input
                      id="cnt-subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Sizing, styling, or order query"
                      className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-ivory/30 font-sans text-sm focus:outline-none focus:border-brand-green"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="cnt-msg" className="block font-sans text-xs font-medium text-ink mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="cnt-msg"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can our concierge team assist you?"
                    className="w-full p-3.5 rounded-[4px] border border-border bg-ivory/30 font-sans text-sm focus:outline-none focus:border-brand-green"
                  />
                </div>

                {status.type === 'error' && (
                  <p className="font-sans text-xs font-medium text-red-700" role="alert">
                    {status.text}
                  </p>
                )}

                {status.type === 'success' && (
                  <div
                    role="status"
                    className="flex items-start gap-2 rounded-[4px] border border-brand-secondary/40 bg-ivory px-4 py-3 font-sans text-xs sm:text-sm text-brand-green"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{status.text}</span>
                  </div>
                )}

                <Button type="submit" variant="primary" size="lg">
                  Submit Inquiry
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

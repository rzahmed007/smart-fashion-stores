import type { RefObject } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Facebook, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { WhatsAppBrandIcon } from '@/components/ui/WhatsAppBrandIcon';
import { FooterCrowdSection } from '@/components/layout/FooterCrowdSection';
import { BUSINESS_INFO } from '@/data/brandContent';

const SHOP_LINKS = [
  { label: 'New Arrivals', to: '/new-arrivals' },
  { label: 'Salwar Suits', to: '/category/salwar-suits' },
  { label: 'Kurtis', to: '/category/kurtis' },
  { label: 'Smart Collection', to: '/category/smart-collection' },
  { label: 'Ready to Wear', to: '/category/ready-to-wear' },
  { label: 'Unstitched', to: '/category/unstitched' },
  { label: 'Festive Wear', to: '/category/festive-wear' },
];

const SUPPORT_LINKS = [
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Track Order', to: '/track-order' },
  { label: 'My Orders', to: '/orders' },
];

const POLICY_LINKS = [
  { label: 'Shipping Policy', to: '/shipping-policy' },
  { label: 'Returns & Refund Policy', to: '/returns-policy' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms' },
];

const PAYMENT_INSTRUMENTS = [
  {
    id: 'upi',
    src: '/images/payments/upi.svg',
    alt: 'UPI — Unified Payments Interface',
    heightClass: 'h-[19px] sm:h-[20px]',
  },
  {
    id: 'visa',
    src: '/images/payments/visa.svg',
    alt: 'Visa',
    heightClass: 'h-[17px] sm:h-[18px]',
  },
  {
    id: 'mastercard',
    src: '/images/payments/mastercard.svg',
    alt: 'Mastercard',
    heightClass: 'h-[21px] sm:h-[22px]',
  },
  {
    id: 'rupay',
    src: '/images/payments/rupay.svg',
    alt: 'RuPay',
    heightClass: 'h-[19px] sm:h-[20px]',
  },
  {
    id: 'cod',
    src: '/images/payments/cod.svg',
    alt: 'Cash on Delivery',
    heightClass: 'h-[19px] sm:h-[20px]',
  },
] as const;

interface FooterProps {
  bottomBarRef?: RefObject<HTMLDivElement>;
}

export function Footer({ bottomBarRef }: FooterProps) {
  return (
    <footer className="bg-brand-green text-ivory pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0 lg:min-h-[calc(100svh-112px)] lg:flex lg:flex-col">
      {/* Zone A: Brand Illustration */}
      <FooterCrowdSection />

      {/* Zone B & Zone C Container */}
      <div className="mx-auto w-full max-w-container px-4 sm:px-6 lg:px-8 pt-6 pb-6 sm:pt-7 sm:pb-6 lg:flex-1 lg:flex lg:flex-col lg:justify-between lg:pt-[clamp(18px,2.4svh,30px)] lg:pb-5">
        {/* Upper Footer WhatsApp Channel CTA */}
        <div className="flex flex-col items-center text-center md:flex-row md:items-center md:justify-between md:text-left gap-4 rounded-[4px] border border-[#DFC890]/25 bg-black/15 px-4 py-4 sm:px-6 sm:py-[18px] mb-6 lg:mb-4">
          <div className="max-w-xl">
            <h2 className="font-serif font-medium text-[20px] sm:text-[22px] leading-tight text-ivory">
              Stay Connected with Smart Fashion Stores.
            </h2>
            <p className="mt-1 font-sans text-xs sm:text-[13px] leading-relaxed text-ivory/80">
              Follow our WhatsApp Channel for new arrivals, exclusive updates and styling
              inspiration.
            </p>
          </div>
          <a
            href={BUSINESS_INFO.whatsappChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Join our WhatsApp Channel (opens in a new tab)"
            className="group/fwa w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2.5 rounded-[4px] bg-ivory text-[#203D19] border border-[#DFC890]/60 typo-label text-[11px] tracking-[0.14em] transition-colors duration-200 hover:bg-[#F3EEDB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC890] focus-visible:ring-offset-2 focus-visible:ring-offset-brand-green"
          >
            <WhatsAppBrandIcon className="w-4 h-4 text-[#1E5631] shrink-0" />
            <span>JOIN OUR WHATSAPP CHANNEL</span>
            <ArrowUpRight
              className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 motion-reduce:transition-none group-hover/fwa:translate-x-0.5 group-hover/fwa:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        </div>

        {/* Zone B: Main Footer Content */}
        <div className="lg:my-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-y-7 md:gap-x-10 md:gap-y-8 lg:gap-x-8 xl:gap-x-10 pb-6 lg:pb-[clamp(18px,2.4svh,30px)] border-b border-white/15">
          {/* Column 1: Brand and Contact */}
          <div className="lg:col-span-5 space-y-2.5 lg:space-y-3">
            <div className="space-y-1.5">
              <BrandLogo variant="light" size="footer" />
              <p className="font-label text-[11px] uppercase tracking-[0.16em] text-ivory/95">
                {BUSINESS_INFO.businessName}
              </p>
            </div>
            <p className="font-sans text-[13px] sm:text-sm leading-[1.5] text-ivory/80 max-w-sm">
              Contemporary Indian ethnic wear designed with heritage weaves, refined silhouettes,
              and thoughtful tailoring for the sharp modern woman.
            </p>
            <div className="space-y-1.5 font-sans text-xs sm:text-[13px] leading-[1.45] text-ivory/80">
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 shrink-0 text-ivory/75" aria-hidden="true" />
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="hover:text-ivory hover:underline underline-offset-2 transition-colors"
                >
                  {BUSINESS_INFO.phoneDisplay}
                </a>
              </p>
              {BUSINESS_INFO.verifiedEmail && (
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 shrink-0 text-ivory/75" aria-hidden="true" />
                  <a
                    href={`mailto:${BUSINESS_INFO.verifiedEmail}`}
                    className="hover:text-ivory hover:underline underline-offset-2 transition-colors break-all"
                  >
                    {BUSINESS_INFO.verifiedEmail}
                  </a>
                </p>
              )}
              <p className="flex items-start gap-2 max-w-md">
                <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-ivory/75" aria-hidden="true" />
                <span>{BUSINESS_INFO.addressFull}</span>
              </p>
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Smart Fashion Stores on Instagram"
                className="h-8 w-8 rounded-[4px] border border-white/25 flex items-center justify-center text-ivory hover:bg-white hover:text-brand-green transition-colors"
              >
                <Instagram className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Smart Fashion Stores on Facebook"
                className="h-8 w-8 rounded-[4px] border border-white/25 flex items-center justify-center text-ivory hover:bg-white hover:text-brand-green transition-colors"
              >
                <Facebook className="w-3.5 h-3.5" />
              </a>
              <a
                href={BUSINESS_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Smart Fashion Stores on WhatsApp"
                className="h-8 w-8 rounded-[4px] border border-white/25 flex items-center justify-center text-ivory hover:bg-white hover:text-brand-green transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Column 2: Shop Categories */}
          <div className="lg:col-span-3">
            <h3 className="typo-label text-[11px] sm:text-xs text-ivory/95 mb-3">
              Shop Categories
            </h3>
            <ul className="space-y-1.5 lg:space-y-2">
              {SHOP_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="font-sans text-[13px] sm:text-sm leading-snug text-ivory/75 hover:text-ivory transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Customer Care */}
          <div className="lg:col-span-2">
            <h3 className="typo-label text-[11px] sm:text-xs text-ivory/95 mb-3">
              Customer Care
            </h3>
            <ul className="space-y-1.5 lg:space-y-2">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="font-sans text-[13px] sm:text-sm leading-snug text-ivory/75 hover:text-ivory transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Policies & Terms */}
          <div className="lg:col-span-2">
            <h3 className="typo-label text-[11px] sm:text-xs text-ivory/95 mb-3">
              Policies & Terms
            </h3>
            <ul className="space-y-1.5 lg:space-y-2">
              {POLICY_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="font-sans text-[13px] sm:text-sm leading-snug text-ivory/75 hover:text-ivory transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Zone C: Compact Bottom Information Bar */}
        <div
          ref={bottomBarRef}
          data-sfs-footer-bottom
          className="pt-5 lg:pt-5 shrink-0 flex flex-col items-center text-center lg:flex-row lg:items-center lg:justify-between lg:text-left gap-3.5 lg:gap-6"
        >
          <div className="space-y-0.5 lg:shrink-0">
            <p className="font-sans text-xs leading-snug text-ivory/80">
              © {new Date().getFullYear()} {BUSINESS_INFO.businessName}. Smart Looks for Sharp Women.
            </p>
            <p className="font-sans text-[11px] tracking-[0.06em] text-ivory/65">
              GSTIN: {BUSINESS_INFO.gstin}
            </p>
          </div>

          {/* Supported Payment Instruments & Gateway */}
          <div
            className="flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap items-center justify-center lg:justify-end gap-2.5 sm:gap-x-4 lg:gap-x-4"
            aria-label="Accepted payment methods"
          >
            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-x-3 sm:gap-x-3.5 gap-y-2">
              <span className="font-label text-[10px] uppercase tracking-[0.16em] text-ivory/55 shrink-0">
                We Accept
              </span>
              <div className="flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-3.5 gap-y-2">
                {PAYMENT_INSTRUMENTS.map((item) => (
                  <img
                    key={item.id}
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    className={`${item.heightClass} w-auto object-contain select-none opacity-90 hover:opacity-100 transition-opacity duration-200 motion-reduce:transition-none`}
                  />
                ))}
              </div>
            </div>

            <span
              aria-hidden="true"
              className="hidden sm:inline-block h-3.5 w-px bg-white/20 shrink-0"
            />

            <div className="flex items-center justify-center gap-2 shrink-0">
              <span className="font-label text-[10px] uppercase tracking-[0.16em] text-ivory/55 shrink-0">
                Powered by
              </span>
              <img
                src="/images/payments/razorpay.svg"
                alt="Razorpay payment gateway"
                loading="lazy"
                decoding="async"
                className="h-[18px] sm:h-[19px] w-auto object-contain select-none opacity-90 hover:opacity-100 transition-opacity duration-200 motion-reduce:transition-none"
              />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuthMuseProvider } from '@/components/auth/FashionMuseController';
import { FashionMuse } from '@/components/auth/FashionMuse';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { useMediaQuery } from '@/hooks/useMediaQuery';

const SHELL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Shared split-screen editorial authentication shell mounted across /login, /register,
 * and /forgot-password so the Fashion Muse remains persistently mounted and smoothly
 * crossfades outfits/poses without remounting or reloading during auth transitions.
 */
export function AuthSplitShell() {
  const { pathname } = useLocation();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const isRegister = pathname === '/register';
  const isForgot = pathname === '/forgot-password';

  const breadcrumbItems = isRegister
    ? [{ label: 'Create Account' }]
    : isForgot
    ? [{ label: 'Sign In', to: '/login' }, { label: 'Reset Password' }]
    : [{ label: 'Sign In' }];

  const caption = isRegister
    ? 'DISCOVER YOUR SIGNATURE STYLE.'
    : isForgot
    ? 'EVERY DETAIL, THOUGHTFULLY CARED FOR.'
    : 'TRADITION, WOVEN INTO EVERY DETAIL.';

  return (
    <AuthMuseProvider>
      <motion.section
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.3, ease: 'easeOut' }}
        className="py-6 sm:py-10 lg:py-12 bg-ivory pb-24 lg:pb-16 min-h-[calc(100vh-80px)]"
      >
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={breadcrumbItems} />

          {/* Split-Screen Editorial Card (48% Form / 52% Fashion Muse on Desktop) */}
          <div className="mt-2 grid grid-cols-1 lg:grid-cols-[48fr_52fr] rounded-[6px] border border-border bg-white overflow-hidden shadow-[0_20px_50px_rgba(35,63,18,0.06)]">
            {/* Mobile Compact Character Header (Shown ABOVE Form on < lg) */}
            <div className="lg:hidden order-1 bg-gradient-to-b from-[#FAF8ED] to-[#F2EFE0]/80 border-b border-border px-4 pt-4 pb-2">
              <div className="flex items-center justify-between mb-1">
                <img
                  src="/images/logo/logo-OG.svg"
                  alt="Smart Fashion Stores"
                  width={1280}
                  height={369}
                  decoding="async"
                  className="w-[120px] sm:w-[132px] h-auto object-contain mix-blend-multiply"
                />
                <span className="font-sans text-[9.5px] font-medium uppercase tracking-[0.18em] text-brand-secondary">
                  Heritage Chanderi Edit
                </span>
              </div>
              <FashionMuse compact />
            </div>

            {/* Form Column (Left on Desktop, Below Muse on Mobile) */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.5, ease: SHELL_EASE }}
              className="order-2 lg:order-1 p-5 sm:p-8 lg:p-10 xl:p-12 flex flex-col justify-center bg-white"
            >
              {/* Official Horizontal Brand Logo Header (Desktop) */}
              <div className="hidden lg:flex items-center justify-between gap-4 pb-5 mb-6 border-b border-border/70">
                <img
                  src="/images/logo/logo-OG.svg"
                  alt="Smart Fashion Stores"
                  width={1280}
                  height={369}
                  decoding="async"
                  className="w-[144px] h-auto object-contain mix-blend-multiply"
                />
                <span className="font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-brand-secondary">
                  Smart Fashion Stores
                </span>
              </div>

              <Outlet />
            </motion.div>

            {/* Interactive Fashion Muse Stage (Right 52% on Desktop) */}
            <motion.aside
              aria-label="Smart Fashion Stores Fashion Muse Showcase"
              initial={reducedMotion ? false : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.7,
                delay: reducedMotion ? 0 : 0.1,
                ease: SHELL_EASE,
              }}
              className="hidden lg:flex lg:order-2 flex-col justify-between p-5 xl:p-7 min-h-[600px] bg-gradient-to-br from-[#FBF9EE] via-[#F7F4E6] to-[#EFEBD6]/75 border-l border-border relative overflow-hidden"
            >
              <FashionMuse caption={caption} />
            </motion.aside>
          </div>
        </div>
      </motion.section>
    </AuthMuseProvider>
  );
}

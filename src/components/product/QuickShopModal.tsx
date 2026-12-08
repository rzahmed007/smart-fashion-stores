import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { useUIStore } from '@/store/useUIStore';
import { useCartStore } from '@/store/useCartStore';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { ColorVariant, Product, ProductSize } from '@/types';
import { ColorSelector } from '@/components/product/ColorSelector';
import { SizeSelector } from '@/components/product/SizeSelector';
import { SizeChartModal } from '@/components/product/SizeChartModal';
import { ProductImageGallery } from '@/components/product/quickview/ProductImageGallery';
import { ProductImageLightbox } from '@/components/product/quickview/ProductImageLightbox';
import { ProductQuantitySelector } from '@/components/product/quickview/ProductQuantitySelector';
import { ProductPurchaseActions } from '@/components/product/quickview/ProductPurchaseActions';
import { ProductDetailsAccordion } from '@/components/product/quickview/ProductDetailsAccordion';
import { calculateDiscountPercent, formatPrice } from '@/utils/format';
import { cn } from '@/utils/cn';

const STAGGER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function StaggerBlock({
  index,
  reducedMotion,
  className,
  children,
}: {
  index: number;
  reducedMotion: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reducedMotion ? 0 : 0.35,
        delay: reducedMotion ? 0 : 0.14 + index * 0.055,
        ease: STAGGER_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface QuickShopContentProps {
  product: Product;
  initialColor?: ColorVariant | null;
  onClose: () => void;
  onOpenCart: () => void;
  lightboxOpen: boolean;
  setLightboxOpen: (open: boolean) => void;
  sizeGuideOpen: boolean;
  setSizeGuideOpen: (open: boolean) => void;
}

function QuickShopContent({
  product,
  initialColor: initialColorProp,
  onClose,
  onOpenCart,
  lightboxOpen,
  setLightboxOpen,
  sizeGuideOpen,
  setSizeGuideOpen,
}: QuickShopContentProps) {
  const navigate = useNavigate();
  const addItem = useCartStore((s) => s.addItem);
  const setBuyNowItem = useCartStore((s) => s.setBuyNowItem);
  const addRecentlyViewed = useCartStore((s) => s.addRecentlyViewed);
  const clearCartError = useCartStore((s) => s.clearCartError);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const initialColor =
    (initialColorProp &&
      product.colors.find((c) => c.name === initialColorProp.name)) ??
    product.colors[0] ??
    null;
  const initialSizes = initialColor?.sizes ?? product.sizes ?? [];
  const initialInStockSizes = initialSizes.filter((s) => s.inStock && s.stockCount > 0);
  const initialSize: ProductSize | null =
    initialSizes.length === 1 && initialInStockSizes.length === 1
      ? initialInStockSizes[0].size
      : null;

  const [selectedColor, setSelectedColor] = useState<ColorVariant | null>(initialColor);
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(initialSize);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [isBuying, setIsBuying] = useState(false);

  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    addRecentlyViewed(product.id);
    clearCartError();
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [product.id, addRecentlyViewed, clearCartError]);

  const activeColor = selectedColor ?? product.colors[0] ?? null;
  const activeSizes = useMemo(
    () => activeColor?.sizes ?? product.sizes ?? [],
    [activeColor, product.sizes]
  );

  const galleryImages = useMemo(() => {
    const ordered: string[] = [];
    if (activeColor?.image) ordered.push(activeColor.image);
    (product.images ?? []).forEach((img) => {
      if (img && !ordered.includes(img)) ordered.push(img);
    });
    return ordered.length > 0 ? ordered : ['/images/hero-1.jpg'];
  }, [activeColor, product.images]);

  const activePrice = activeColor?.price ?? product.price;
  const activeOriginalPrice = activeColor?.originalPrice ?? product.originalPrice;
  const discountPercent =
    activeOriginalPrice && activeOriginalPrice > activePrice
      ? calculateDiscountPercent(activeOriginalPrice, activePrice)
      : 0;

  const inStockSizes = activeSizes.filter((s) => s.inStock && s.stockCount > 0);
  const hasAnyStock = activeSizes.length === 0 || inStockSizes.length > 0;
  const selectedSizeObj = activeSizes.find((s) => s.size === selectedSize);
  const maxAvailableStock = selectedSize
    ? selectedSizeObj?.inStock
      ? selectedSizeObj.stockCount
      : 0
    : inStockSizes.reduce((max, s) => Math.max(max, s.stockCount), activeSizes.length === 0 ? 10 : 0);

  const totalVariationStock = activeSizes.reduce(
    (sum, s) => sum + (s.inStock ? s.stockCount : 0),
    0
  );

  const showSizeGuideLink =
    activeSizes.length > 1 || (activeSizes.length === 1 && activeSizes[0].size !== 'Free Size');

  const handleSelectColor = (color: ColorVariant) => {
    setSelectedColor(color);
    setActiveImageIdx(0);
    setError(null);
    setAddedSuccess(false);

    const nextSizes = color.sizes ?? product.sizes ?? [];
    const nextAvailable = nextSizes.filter((s) => s.inStock && s.stockCount > 0);

    if (nextSizes.length === 1 && nextAvailable.length === 1) {
      setSelectedSize(nextAvailable[0].size);
      setQuantity((q) => Math.min(q, Math.max(1, nextAvailable[0].stockCount)));
      return;
    }

    if (selectedSize) {
      const stillAvailable = nextSizes.find(
        (s) => s.size === selectedSize && s.inStock && s.stockCount > 0
      );
      if (stillAvailable) {
        setQuantity((q) => Math.min(q, Math.max(1, stillAvailable.stockCount)));
      } else {
        setSelectedSize(null);
        setQuantity(1);
      }
    }
  };

  const handleSelectSize = (size: ProductSize) => {
    setSelectedSize(size);
    setError(null);
    setAddedSuccess(false);
    const stock = activeSizes.find((s) => s.size === size)?.stockCount ?? 10;
    setQuantity((q) => Math.min(q, Math.max(1, stock)));
  };

  const validateSelection = (): {
    color: ColorVariant;
    size: ProductSize;
  } | null => {
    if (!hasAnyStock) {
      setError('This piece is currently out of stock.');
      return null;
    }
    if (product.colors.length > 0 && !activeColor) {
      setError('Please select a color option before continuing.');
      return null;
    }
    if (activeSizes.length > 0 && !selectedSize) {
      setError('Please select a size before continuing.');
      return null;
    }
    if (selectedSizeObj && (!selectedSizeObj.inStock || selectedSizeObj.stockCount <= 0)) {
      setError('Selected size is currently out of stock.');
      return null;
    }

    const resolvedColor: ColorVariant = activeColor ?? {
      name: 'Standard',
      hex: '#203F12',
      image: galleryImages[0],
    };
    const resolvedSize: ProductSize = selectedSize ?? 'Free Size';
    return { color: resolvedColor, size: resolvedSize };
  };

  const handleAddToBag = async () => {
    const validated = validateSelection();
    if (!validated || isAdding || isBuying) return;

    setError(null);
    clearCartError();
    setIsAdding(true);

    const productWithVariantPricing: Product = {
      ...product,
      price: activePrice,
      originalPrice: activeOriginalPrice,
      sizes: activeSizes,
    };

    const ok = await addItem(productWithVariantPricing, validated.color, validated.size, quantity);
    setIsAdding(false);

    if (!ok) {
      const storeErr = useCartStore.getState().cartError;
      setError(storeErr || 'Unable to add item to bag. Please try again.');
      return;
    }

    setAddedSuccess(true);
    const resetTimer = window.setTimeout(() => {
      setAddedSuccess(false);
    }, 2200);
    timersRef.current.push(resetTimer);
  };

  const handleBuyNow = () => {
    const validated = validateSelection();
    if (!validated || isAdding || isBuying) return;

    setError(null);
    setIsBuying(true);

    const productWithVariantPricing: Product = {
      ...product,
      price: activePrice,
      originalPrice: activeOriginalPrice,
      sizes: activeSizes,
    };

    const navTimer = window.setTimeout(() => {
      setBuyNowItem(productWithVariantPricing, validated.color, validated.size, quantity);
      setIsBuying(false);
      onClose();
      navigate('/checkout?mode=buy-now');
    }, 160);
    timersRef.current.push(navTimer);
  };

  return (
    <>
      <div className="relative flex flex-col h-full md:grid md:grid-cols-12 md:h-auto md:max-h-[88vh] overflow-hidden">
        {/* Accessible Close Button */}
        <Dialog.Close
          aria-label="Close Quick Shop"
          className="absolute top-3 right-3 z-30 h-9 w-9 rounded-full bg-white/95 border border-border flex items-center justify-center text-ink shadow-sm hover:border-brand-green hover:text-brand-green transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </Dialog.Close>

        {/* Scroll Container: On mobile whole pane scrolls with sticky footer; on desktop left gallery + right scrollable pane */}
        <div className="flex-1 overflow-y-auto md:contents">
          {/* Left Column: Image Gallery */}
          <div className="md:col-span-5 lg:col-span-6 md:border-r md:border-border/70 md:max-h-[88vh] md:overflow-hidden">
            <ProductImageGallery
              productId={product.id}
              productName={product.name}
              images={galleryImages}
              activeIndex={activeImageIdx}
              onChangeIndex={setActiveImageIdx}
              onOpenLightbox={() => setLightboxOpen(true)}
            />
          </div>

          {/* Right Column: Staggered Product Information & Controls */}
          <div className="md:col-span-7 lg:col-span-6 md:max-h-[88vh] md:overflow-y-auto flex flex-col justify-between">
            <div className="p-5 sm:p-7 space-y-4">
              {/* 1. Category & SKU */}
              <StaggerBlock index={0} reducedMotion={reducedMotion}>
                <p className="typo-label text-[11px] tracking-[0.16em] text-brand-secondary pr-9">
                  {product.category} · {product.sku}
                </p>
              </StaggerBlock>

              {/* 2. Stock Availability Indicator */}
              <StaggerBlock index={1} reducedMotion={reducedMotion}>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.12em] px-2.5 py-0.5 rounded-[2px] border',
                      !hasAnyStock
                        ? 'border-border bg-white text-ink-secondary'
                        : totalVariationStock > 0 && totalVariationStock <= 4
                        ? 'border-brand-secondary/35 bg-brand-secondary/10 text-brand-secondary'
                        : 'border-brand-green/25 bg-brand-green/5 text-brand-green'
                    )}
                  >
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        !hasAnyStock
                          ? 'bg-ink-secondary/50'
                          : totalVariationStock > 0 && totalVariationStock <= 4
                          ? 'bg-brand-secondary'
                          : 'bg-brand-green'
                      )}
                      aria-hidden="true"
                    />
                    {!hasAnyStock
                      ? 'Out of Stock'
                      : totalVariationStock > 0 && totalVariationStock <= 4
                      ? `Low Stock · Only ${totalVariationStock} left`
                      : 'In Stock & Ready to Ship'}
                  </span>
                </div>
              </StaggerBlock>

              {/* 3. Product Title */}
              <StaggerBlock index={2} reducedMotion={reducedMotion}>
                <Dialog.Title className="typo-product-title text-2xl sm:text-[29px] leading-[1.16] text-ink pr-8">
                  {product.name}
                </Dialog.Title>
              </StaggerBlock>

              {/* 4. Fabric & Craftsmanship Description */}
              <StaggerBlock index={3} reducedMotion={reducedMotion} className="space-y-1">
                {product.fabric && (
                  <Dialog.Description className="font-sans text-xs font-medium text-ink">
                    {product.fabric}
                  </Dialog.Description>
                )}
                {product.description && (
                  <p className="font-sans text-xs leading-relaxed text-ink-secondary line-clamp-3">
                    {product.description}
                  </p>
                )}
              </StaggerBlock>

              {/* 5. Price, Original Price & Discount */}
              <StaggerBlock index={4} reducedMotion={reducedMotion}>
                <div className="flex flex-wrap items-baseline gap-2.5 border-y border-border py-3">
                  <span className="font-sans text-xl sm:text-[22px] font-semibold text-ink tabular-nums">
                    {formatPrice(activePrice)}
                  </span>
                  {activeOriginalPrice && activeOriginalPrice > activePrice && (
                    <span className="font-sans text-sm text-ink-secondary line-through tabular-nums">
                      {formatPrice(activeOriginalPrice)}
                    </span>
                  )}
                  {discountPercent > 0 && (
                    <span className="font-sans text-xs font-medium text-brand-secondary">
                      Save {discountPercent}%
                    </span>
                  )}
                  <span className="w-full font-sans text-[10.5px] text-ink-secondary">
                    Inclusive of all taxes
                  </span>
                </div>
              </StaggerBlock>

              {/* 6. Animated Color Selection */}
              {product.colors.length > 0 && activeColor && (
                <StaggerBlock index={5} reducedMotion={reducedMotion}>
                  <ColorSelector
                    colors={product.colors}
                    selectedColor={activeColor}
                    onSelect={handleSelectColor}
                  />
                </StaggerBlock>
              )}

              {/* 7. Premium Size Selector */}
              {activeSizes.length > 0 && (
                <StaggerBlock index={6} reducedMotion={reducedMotion}>
                  <SizeSelector
                    sizes={activeSizes}
                    selectedSize={selectedSize}
                    onSelect={handleSelectSize}
                    onOpenSizeGuide={
                      showSizeGuideLink ? () => setSizeGuideOpen(true) : undefined
                    }
                  />
                </StaggerBlock>
              )}

              {/* 8. Quantity Selector */}
              <StaggerBlock index={7} reducedMotion={reducedMotion}>
                <ProductQuantitySelector
                  quantity={quantity}
                  maxStock={maxAvailableStock}
                  disabled={!hasAnyStock || (activeSizes.length > 0 && !selectedSize)}
                  showStockHint={Boolean(selectedSize) || activeSizes.length === 0}
                  onChange={(nextQty) => {
                    setQuantity(nextQty);
                    setError(null);
                  }}
                />
              </StaggerBlock>

              {/* Inline Validation Message */}
              {error && (
                <p
                  role="alert"
                  className="rounded-[4px] border border-red-200 bg-red-50/80 px-3 py-2 font-sans text-xs font-medium text-red-800"
                >
                  {error}
                </p>
              )}

              {/* 9. Purchase Buttons (Sticky on mobile bottom, inline on desktop) */}
              <StaggerBlock
                index={8}
                reducedMotion={reducedMotion}
                className="sticky bottom-0 z-20 -mx-5 px-5 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] bg-ivory/95 backdrop-blur-sm border-t border-border md:static md:mx-0 md:p-0 md:bg-transparent md:backdrop-blur-none md:border-t-0"
              >
                <ProductPurchaseActions
                  hasAnyStock={hasAnyStock}
                  isAdding={isAdding}
                  addedSuccess={addedSuccess}
                  isBuying={isBuying}
                  onAddToBag={handleAddToBag}
                  onBuyNow={handleBuyNow}
                  onViewBag={() => {
                    onClose();
                    onOpenCart();
                  }}
                />
              </StaggerBlock>

              {/* 10. Expandable Product Details Accordion + Full Page Link */}
              <StaggerBlock index={9} reducedMotion={reducedMotion} className="space-y-4 pt-1">
                <ProductDetailsAccordion product={product} />

                <div className="pb-1">
                  <Link
                    to={`/product/${product.slug}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 font-sans text-xs font-medium uppercase tracking-[0.12em] text-brand-green hover:underline"
                  >
                    <span>View Full Product Details</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </StaggerBlock>
            </div>
          </div>
        </div>
      </div>

      {/* Near-Fullscreen Interactive Lightbox */}
      <ProductImageLightbox
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        productName={product.name}
        images={galleryImages}
        activeIndex={activeImageIdx}
        onChangeIndex={setActiveImageIdx}
      />

      {/* Connected Heritage Size Guide Modal */}
      <SizeChartModal open={sizeGuideOpen} onOpenChange={setSizeGuideOpen} />
    </>
  );
}

/**
 * Luxury Product Quick View modal mounted once in MainLayout.
 * Features spring entrance/exit transitions, backdrop blur, scroll lock,
 * interactive zoom/lightbox gallery, staggered product details, and mobile sticky actions.
 */
export function QuickShopModal() {
  const {
    quickShopProduct,
    quickShopInitialColor,
    quickShopTriggerEl,
    closeQuickShop,
    clearQuickShopTrigger,
    openCart,
  } = useUIStore();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [renderedProduct, setRenderedProduct] = useState<Product | null>(quickShopProduct);
  const [renderedInitialColor, setRenderedInitialColor] = useState<ColorVariant | null>(
    quickShopInitialColor
  );
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  useEffect(() => {
    if (!quickShopProduct) return;
    queueMicrotask(() => {
      setRenderedProduct(quickShopProduct);
      setRenderedInitialColor(quickShopInitialColor);
      setLightboxOpen(false);
      setSizeGuideOpen(false);
    });
  }, [quickShopProduct, quickShopInitialColor]);

  const activeProduct = quickShopProduct ?? renderedProduct;
  const activeInitialColor = quickShopInitialColor ?? renderedInitialColor;
  const isOpen = Boolean(quickShopProduct);

  return (
    <Dialog.Root
      open={isOpen || Boolean(renderedProduct)}
      onOpenChange={(open) => {
        if (!open) {
          if (lightboxOpen) {
            setLightboxOpen(false);
            return;
          }
          if (sizeGuideOpen) {
            setSizeGuideOpen(false);
            return;
          }
          closeQuickShop();
        }
      }}
    >
      <AnimatePresence
        onExitComplete={() => {
          if (!quickShopProduct) {
            setRenderedProduct(null);
            setRenderedInitialColor(null);
            setLightboxOpen(false);
            setSizeGuideOpen(false);
          }
        }}
      >
        {isOpen && activeProduct && (
          <Dialog.Portal forceMount>
            {/* 250ms Smooth Backdrop Fade & Blur */}
            <Dialog.Overlay asChild forceMount>
              <motion.div
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeOut' }}
                className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-[3px]"
              />
            </Dialog.Overlay>

            {/* Non-conflicting Flexbox Positioning Shell */}
            <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-6 pointer-events-none">
              <Dialog.Content
                asChild
                forceMount
                onEscapeKeyDown={(e) => {
                  if (lightboxOpen) {
                    e.preventDefault();
                    setLightboxOpen(false);
                  } else if (sizeGuideOpen) {
                    e.preventDefault();
                    setSizeGuideOpen(false);
                  }
                }}
                onPointerDownOutside={(e) => {
                  if (lightboxOpen || sizeGuideOpen) {
                    e.preventDefault();
                  }
                }}
                onInteractOutside={(e) => {
                  if (lightboxOpen || sizeGuideOpen) {
                    e.preventDefault();
                  }
                }}
                onCloseAutoFocus={(e) => {
                  if (quickShopTriggerEl) {
                    e.preventDefault();
                    const target = quickShopTriggerEl;
                    clearQuickShopTrigger();
                    window.requestAnimationFrame(() => {
                      if (target.isConnected) {
                        target.focus({ preventScroll: true });
                      }
                    });
                  }
                }}
              >
                <motion.div
                  key={activeProduct.id}
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={
                    reducedMotion
                      ? undefined
                      : {
                          opacity: 0,
                          scale: 0.96,
                          y: 8,
                          transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
                        }
                  }
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : {
                          type: 'spring',
                          stiffness: 245,
                          damping: 28,
                          mass: 0.9,
                        }
                  }
                  className="pointer-events-auto relative w-full h-[94dvh] md:h-auto md:max-h-[88vh] md:max-w-[880px] lg:max-w-[940px] bg-ivory border border-border rounded-t-[8px] md:rounded-[6px] shadow-[0_24px_64px_rgba(31,61,22,0.18)] overflow-hidden focus:outline-none"
                >
                  <QuickShopContent
                    key={activeProduct.id}
                    product={activeProduct}
                    initialColor={activeInitialColor}
                    onClose={closeQuickShop}
                    onOpenCart={openCart}
                    lightboxOpen={lightboxOpen}
                    setLightboxOpen={setLightboxOpen}
                    sizeGuideOpen={sizeGuideOpen}
                    setSizeGuideOpen={setSizeGuideOpen}
                  />
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

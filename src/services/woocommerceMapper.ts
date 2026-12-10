import type { Category, ColorVariant, OccasionType, Product, ProductSize, SizeStock } from '@/types';
import type { WCStoreCategory, WCStoreProduct } from '@/types/woocommerce';

const COLOR_HEX_MAP: Record<string, string> = {
  emerald: '#263F12',
  green: '#263F12',
  sage: '#5D852D',
  olive: '#5D852D',
  ivory: '#FAF9F0',
  cream: '#FAF9F0',
  white: '#FFFFFF',
  black: '#1A1A1A',
  maroon: '#6E1D2A',
  red: '#9E2A2B',
  pink: '#D48C9E',
  rose: '#C97B84',
  gold: '#C5A059',
  mustard: '#D4A017',
  yellow: '#E0B84C',
  blue: '#2B4C7E',
  navy: '#1B2A4A',
  teal: '#1F6F78',
  purple: '#5B3A70',
  lavender: '#9B89B3',
  peach: '#E8A598',
  beige: '#D8C8B4',
  brown: '#6F4E37',
  grey: '#7A7D7D',
  gray: '#7A7D7D',
};

const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  'salwar-suits': '/images/salwar-suit-emerald.jpg',
  kurtis: '/images/kurti-ivory-sage.jpg',
  gowns: '/images/festive-banarasi-sharara.jpg',
  'ready-to-wear': '/images/rtw-olive-set.jpg',
  unstitched: '/images/unstitched-chanderi.jpg',
  'smart-collection': '/images/smart-moss-kurta.jpg',
  'festive-wear': '/images/festive-banarasi-sharara.jpg',
};

const WC_RAIL_IMAGE_BY_ID: Record<string, string> = {
  '157': '/images/rail/wc-157-senisa.png',
  '152': '/images/rail/wc-152-mox.png',
  '136': '/images/rail/wc-136-saniya.png',
  '123': '/images/rail/wc-123-kasheesh.png',
  '104': '/images/rail/wc-104-husnara.png',
  '91': '/images/rail/wc-91-zohra.png',
  '86': '/images/rail/wc-86-vs12009.png',
};

const CATEGORY_RAIL_FALLBACK_IMAGES: Record<string, string> = {
  'salwar-suits': '/images/rail/salwar-suit-emerald.png',
  kurtis: '/images/rail/kurti-ivory-sage.png',
  gowns: '/images/rail/festive-banarasi-sharara.png',
  'ready-to-wear': '/images/rail/rtw-olive-set.png',
  unstitched: '/images/rail/sage-chanderi-detail.png',
  'smart-collection': '/images/rail/smart-moss-kurta.png',
  'festive-wear': '/images/rail/wedding-olive-velvet.png',
};

function resolveWCRailImage(wc: WCStoreProduct): string {
  const byId = WC_RAIL_IMAGE_BY_ID[String(wc.id)];
  if (byId) return byId;
  for (const cat of wc.categories ?? []) {
    const byCat = CATEGORY_RAIL_FALLBACK_IMAGES[cat.slug];
    if (byCat) return byCat;
  }
  return '/images/rail/salwar-suit-emerald.png';
}

const VALID_SIZES: ProductSize[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'Free Size'];

export function decodeHtmlEntities(input: string): string {
  if (!input) return '';
  return input
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

export function stripHtml(html: string): string {
  if (!html) return '';
  const withNewlines = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/li>/gi, '\n');
  const withoutTags = withNewlines.replace(/<[^>]*>/g, '');
  return decodeHtmlEntities(withoutTags)
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function parseMinorUnitPrice(amount: string | undefined, minorUnit = 2): number {
  if (!amount) return 0;
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return 0;
  return numeric / Math.pow(10, minorUnit);
}

function normalizeSize(raw: string): ProductSize | null {
  const upper = raw.trim().toUpperCase();
  if (upper === 'FREE' || upper === 'FREE SIZE' || upper === 'FREESIZE') return 'Free Size';
  const match = VALID_SIZES.find((s) => s.toUpperCase() === upper);
  return match ?? null;
}

function resolveColorHex(name: string): string {
  const lower = name.trim().toLowerCase();
  for (const [key, hex] of Object.entries(COLOR_HEX_MAP)) {
    if (lower.includes(key)) return hex;
  }
  return '#263F12';
}

function safeLower(val: string | null | undefined): string {
  return typeof val === 'string' ? val.toLowerCase() : '';
}

function extractSizes(wc: WCStoreProduct): SizeStock[] {
  const inStock = Boolean(wc.is_in_stock);
  const stockCount = wc.low_stock_remaining ?? 0;

  const sizeAttr = (wc.attributes ?? []).find(
    (a) => safeLower(a?.name).includes('size') || safeLower(a?.taxonomy).includes('size')
  );

  if (sizeAttr && Array.isArray(sizeAttr.terms) && sizeAttr.terms.length > 0) {
    const mapped = sizeAttr.terms
      .map((t) => normalizeSize(t?.name ?? ''))
      .filter((s): s is ProductSize => s !== null);
    if (mapped.length > 0) {
      return mapped.map((size) => ({ size, inStock, stockCount }));
    }
  }

  return [];
}

function extractColors(
  wc: WCStoreProduct,
  images: string[],
  railImage: string
): ColorVariant[] {
  const colorAttr = (wc.attributes ?? []).find(
    (a) =>
      safeLower(a?.name).includes('color') ||
      safeLower(a?.name).includes('colour') ||
      safeLower(a?.taxonomy).includes('color') ||
      safeLower(a?.taxonomy).includes('colour')
  );

  if (colorAttr && Array.isArray(colorAttr.terms) && colorAttr.terms.length > 0) {
    return colorAttr.terms
      .filter((t) => Boolean(t?.name))
      .map((t, idx) => ({
        name: decodeHtmlEntities(t.name),
        hex: resolveColorHex(t.name),
        image: images[idx] ?? images[0],
        railImage,
      }));
  }

  return [];
}

function extractFabric(wc: WCStoreProduct): string {
  const fabricAttr = (wc.attributes ?? []).find((a) => safeLower(a?.name).includes('fabric'));
  if (fabricAttr && fabricAttr.terms.length > 0) {
    return decodeHtmlEntities(fabricAttr.terms.map((t) => t.name).join(', '));
  }
  const text = `${wc.short_description} ${wc.description}`.toLowerCase();
  const knownFabrics = ['Chanderi', 'Banarasi', 'Silk', 'Cotton', 'Linen', 'Velvet', 'Georgette', 'Organza'];
  const found = knownFabrics.find((f) => text.includes(f.toLowerCase()));
  return found ?? 'Artisanal Weave';
}

function extractOccasions(wc: WCStoreProduct): OccasionType[] {
  const catNames = wc.categories.map((c) => c.name.toLowerCase()).join(' ');
  const occasions: OccasionType[] = [];
  if (catNames.includes('festive') || catNames.includes('gown')) occasions.push('Festive Wear');
  if (catNames.includes('kurti')) occasions.push('Daily Wear');
  if (catNames.includes('salwar')) occasions.push('Party Wear');
  if (occasions.length === 0) occasions.push('Festive Wear');
  return occasions;
}

export function mapWCProductToProduct(wc: WCStoreProduct): Product {
  const minorUnit = wc.prices?.currency_minor_unit ?? 2;
  const price = parseMinorUnitPrice(wc.prices?.price, minorUnit);
  const regularPrice = parseMinorUnitPrice(wc.prices?.regular_price, minorUnit);
  const originalPrice = wc.on_sale && regularPrice > price ? regularPrice : undefined;

  const rawImages =
    wc.images && wc.images.length > 0
      ? wc.images.map((img) => img.src).filter(Boolean)
      : ['/images/salwar-suit-emerald.jpg'];
  const images = Array.from(new Set(rawImages));

  const primaryCat = wc.categories?.[0];
  const categoryName = primaryCat ? decodeHtmlEntities(primaryCat.name) : 'Collection';
  const categorySlug = primaryCat?.slug ?? 'all';

  const cleanShort = stripHtml(wc.short_description);
  const cleanDesc = stripHtml(wc.description);
  const firstLine = cleanShort.split('\n').find((l) => l.trim().length > 0) || cleanDesc.split('\n')[0] || '';

  const rating = Number(wc.average_rating) || 0;

  return {
    id: String(wc.id),
    sku: wc.sku || `SFS-${wc.id}`,
    slug: wc.slug,
    name: decodeHtmlEntities(wc.name),
    shortSubtitle: firstLine.slice(0, 120),
    description: cleanDesc || cleanShort || decodeHtmlEntities(wc.name),
    category: categoryName,
    categorySlug,
    price,
    originalPrice,
    images,
    railImage: resolveWCRailImage(wc),
    colors: extractColors(wc, images, resolveWCRailImage(wc)),
    sizes: extractSizes(wc),
    fabric: extractFabric(wc),
    occasion: extractOccasions(wc),
    badge: wc.on_sale ? 'Best Seller' : undefined,
    isNewArrival: true,
    isBestSeller: wc.on_sale || wc.review_count > 0,
    rating,
    reviewCount: wc.review_count ?? 0,
    careInstructions: 'Dry clean recommended for embroidered and silk ensembles. Store in a breathable cotton bag.',
  };
}

export function mapWCCategoryToCategory(wc: WCStoreCategory): Category {
  const fallbackImg = CATEGORY_FALLBACK_IMAGES[wc.slug] ?? '/images/salwar-suit-emerald.jpg';
  return {
    id: String(wc.id),
    name: decodeHtmlEntities(wc.name),
    slug: wc.slug,
    description: stripHtml(wc.description) || `Explore our curated ${decodeHtmlEntities(wc.name)} collection.`,
    image: wc.image?.src || fallbackImg,
    productCount: wc.count ?? 0,
    subcategories: [],
  };
}

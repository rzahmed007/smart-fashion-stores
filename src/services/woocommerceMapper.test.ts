import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  mapWCProductToProduct,
  parseMinorUnitPrice,
  stripHtml,
} from './woocommerceMapper.ts';
import type { WCStoreProduct } from '../types/woocommerce.ts';

function makeBaseWCProduct(overrides: Partial<WCStoreProduct> = {}): WCStoreProduct {
  return {
    id: 157,
    name: 'SENISA',
    slug: 'senisa',
    parent: 0,
    type: 'simple',
    variation: '',
    permalink: 'https://s.smartfashionstores.in/product/senisa/',
    sku: '',
    short_description: '<p>Top &#8211; premium silk &amp; embroidery</p>',
    description: '<p>Line 1<br />Line 2</p>',
    on_sale: true,
    prices: {
      price: '229900',
      regular_price: '239900',
      sale_price: '229900',
      price_range: null,
      currency_code: 'INR',
      currency_symbol: '₹',
      currency_minor_unit: 2,
      currency_decimal_separator: '.',
      currency_thousand_separator: ',',
      currency_prefix: '₹',
      currency_suffix: '',
    },
    price_html: '',
    average_rating: '0',
    review_count: 0,
    images: [
      {
        id: 1,
        src: 'https://example.com/a.jpg',
        thumbnail: '',
        srcset: '',
        sizes: '',
        name: 'a',
        alt: '',
      },
      {
        id: 2,
        src: 'https://example.com/a.jpg',
        thumbnail: '',
        srcset: '',
        sizes: '',
        name: 'a-dup',
        alt: '',
      },
      {
        id: 3,
        src: 'https://example.com/b.jpg',
        thumbnail: '',
        srcset: '',
        sizes: '',
        name: 'b',
        alt: '',
      },
    ],
    categories: [{ id: 17, name: 'Salwar Suits', slug: 'salwar-suits', link: '' }],
    tags: [],
    attributes: [],
    variations: [],
    has_options: false,
    is_purchasable: true,
    is_in_stock: true,
    is_on_backorder: false,
    low_stock_remaining: null,
    sold_individually: false,
    add_to_cart: {
      text: 'Add to cart',
      description: '',
      url: '',
      minimum: 1,
      maximum: 99,
      multiple_of: 1,
    },
    ...overrides,
  };
}

describe('parseMinorUnitPrice', () => {
  it('converts minor units (2) for SENISA and MOX 01', () => {
    assert.equal(parseMinorUnitPrice('229900', 2), 2299);
    assert.equal(parseMinorUnitPrice('45000', 2), 450);
  });

  it('handles zero or invalid amounts safely', () => {
    assert.equal(parseMinorUnitPrice('', 2), 0);
    assert.equal(parseMinorUnitPrice(undefined, 2), 0);
    assert.equal(parseMinorUnitPrice('abc', 2), 0);
  });
});

describe('stripHtml', () => {
  it('strips HTML tags and decodes entities', () => {
    const clean = stripHtml('<p>Top &#8211; premium silk &amp; embroidery</p>');
    assert.equal(clean, 'Top – premium silk & embroidery');
  });
});

describe('mapWCProductToProduct', () => {
  it('maps prices, deduplicates gallery images, and preserves stock status', () => {
    const mapped = mapWCProductToProduct(makeBaseWCProduct());
    assert.equal(mapped.id, '157');
    assert.equal(mapped.price, 2299);
    assert.equal(mapped.originalPrice, 2399);
    assert.deepEqual(mapped.images, [
      'https://example.com/a.jpg',
      'https://example.com/b.jpg',
    ]);
    assert.equal(mapped.sizes.length, 0);
    assert.equal(mapped.colors.length, 0);
  });

  it('marks out-of-stock products as inStock: false when size attributes exist', () => {
    const mapped = mapWCProductToProduct(
      makeBaseWCProduct({
        is_in_stock: false,
        low_stock_remaining: 0,
        attributes: [
          {
            id: 0,
            name: 'Size',
            taxonomy: null,
            has_variations: false,
            terms: [{ id: 0, name: 'M', slug: 'm' }],
          },
        ],
      })
    );
    assert.equal(mapped.sizes[0].inStock, false);
    assert.equal(mapped.sizes[0].stockCount, 0);
  });

  it('handles missing images and missing size/color attributes safely without fake fallbacks', () => {
    const mapped = mapWCProductToProduct(
      makeBaseWCProduct({ images: [], attributes: [], variations: [] })
    );
    assert.ok(mapped.images.length >= 1);
    assert.equal(mapped.sizes.length, 0);
    assert.equal(mapped.colors.length, 0);
  });

  it('uses WooCommerce product images for railImage even on legacy IDs and falls back to neutral placeholder when missing', () => {
    const legacyIdWithOwnImage = mapWCProductToProduct(
      makeBaseWCProduct({
        id: 157,
        images: [{ id: 1, src: 'https://example.com/dynamic-157.jpg', thumbnail: '', srcset: '', sizes: '', name: '', alt: '' }],
        attributes: [
          {
            id: 0,
            name: 'Color',
            taxonomy: null,
            has_variations: true,
            terms: [{ id: 0, name: 'Red', slug: 'Red' }],
          },
        ],
      })
    );
    assert.equal(legacyIdWithOwnImage.railImage, 'https://example.com/dynamic-157.jpg');
    assert.equal(legacyIdWithOwnImage.colors[0].railImage, 'https://example.com/dynamic-157.jpg');

    const noImageProduct = mapWCProductToProduct(
      makeBaseWCProduct({
        id: 9999,
        images: [],
        categories: [{ id: 18, name: 'Kurtis', slug: 'kurtis', link: '' }],
      })
    );
    assert.equal(noImageProduct.railImage, '/images/rail/salwar-suit-emerald.png');
  });

  it('extracts colors from Color, Colour, pa_color, and pa_colour attributes', () => {
    const withColor = mapWCProductToProduct(
      makeBaseWCProduct({
        attributes: [
          {
            id: 1,
            name: 'Color',
            taxonomy: 'pa_color',
            has_variations: true,
            terms: [
              { id: 10, name: 'Emerald', slug: 'emerald' },
              { id: 11, name: 'Ivory', slug: 'ivory' },
            ],
          },
        ],
      })
    );
    assert.equal(withColor.colors.length, 2);
    assert.equal(withColor.colors[0].name, 'Emerald');
    assert.equal(withColor.colors[1].name, 'Ivory');

    const withColour = mapWCProductToProduct(
      makeBaseWCProduct({
        attributes: [
          {
            id: 2,
            name: 'Colour',
            taxonomy: 'pa_colour',
            has_variations: true,
            terms: [{ id: 12, name: 'Maroon', slug: 'maroon' }],
          },
        ],
      })
    );
    assert.equal(withColour.colors.length, 1);
    assert.equal(withColour.colors[0].name, 'Maroon');
  });
});

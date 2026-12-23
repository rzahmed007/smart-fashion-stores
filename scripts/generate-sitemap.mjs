#!/usr/bin/env node
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const SITE_URL = (process.env.VITE_SITE_URL || 'https://smartfashionstores.in').replace(/\/+$/, '');
const STORE_API = (
  process.env.VITE_WC_STORE_URL || 'https://smartfashionstores.in/backend/wp-json/wc/store/v1'
).replace(/\/+$/, '');

const STATIC_URLS = [
  { loc: '/', changefreq: 'daily', priority: '1.0' },
  { loc: '/shop', changefreq: 'daily', priority: '0.9' },
  { loc: '/new-arrivals', changefreq: 'daily', priority: '0.9' },
  { loc: '/about', changefreq: 'monthly', priority: '0.6' },
  { loc: '/contact', changefreq: 'monthly', priority: '0.6' },
  { loc: '/faq', changefreq: 'monthly', priority: '0.5' },
  { loc: '/shipping-policy', changefreq: 'monthly', priority: '0.4' },
  { loc: '/returns-policy', changefreq: 'monthly', priority: '0.4' },
  { loc: '/privacy-policy', changefreq: 'monthly', priority: '0.4' },
  { loc: '/terms', changefreq: 'monthly', priority: '0.4' },
];

async function fetchJson(url) {
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function main() {
  try {
    const [products, categories] = await Promise.all([
      fetchJson(`${STORE_API}/products?per_page=100`),
      fetchJson(`${STORE_API}/categories?per_page=100&hide_empty=true`),
    ]);

    const urls = [...STATIC_URLS];
    for (const cat of categories) {
      if (cat?.slug) {
        urls.push({ loc: `/category/${cat.slug}`, changefreq: 'weekly', priority: '0.8' });
      }
    }
    for (const prod of products) {
      if (prod?.slug) {
        urls.push({ loc: `/product/${prod.slug}`, changefreq: 'weekly', priority: '0.8' });
      }
    }

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map(
        (u) =>
          `  <url><loc>${SITE_URL}${u.loc}</loc><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`
      ),
      '</urlset>',
      '',
    ].join('\n');

    writeFileSync(resolve('public/sitemap.xml'), xml, 'utf8');
    console.log(`Generated sitemap with ${urls.length} URLs.`);
  } catch (err) {
    console.warn('Sitemap generation skipped (API unavailable); existing sitemap preserved:', err.message);
    process.exitCode = 0;
  }
}

main();

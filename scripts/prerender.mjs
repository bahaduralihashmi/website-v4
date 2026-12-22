// Writes one ready-made HTML file per page, plus sitemap.xml, robots.txt and 404.html.
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';

// When a custom domain is connected in Vercel, VERCEL_PROJECT_PRODUCTION_URL becomes that
// domain on the next deployment. SITE_URL can be set to override it.
const host = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || 'website-v4-inky.vercel.app';
const site = new URL(host.startsWith('http') ? host : `https://${host}`).origin;

const {render, PAGES, BUSINESS_INFO} = await import(pathToFileURL(path.resolve('.ssr/entry-server.js')).href);
mkdirSync('dist/tyres', {recursive: true});
const template = readFileSync('dist/index.html', 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const shopId = `${site}/#shop`;

const shop = {
  '@type': 'TireShop', '@id': shopId,
  name: 'Haider Brothers Traders', alternateName: 'HBT', url: `${site}/`,
  logo: `${site}/icon-512.png`, image: `${site}/og-image.png`,
  telephone: BUSINESS_INFO.phoneRaw, currenciesAccepted: 'PKR',
  address: {'@type': 'PostalAddress', streetAddress: '36-C-1, Maulana Shaukat Ali Road, Block C-1 Faisal Town', addressLocality: 'Lahore', addressRegion: 'Punjab', postalCode: '54700', addressCountry: 'PK'},
  geo: {'@type': 'GeoCoordinates', latitude: 31.4764496, longitude: 74.3084687},
  hasMap: 'https://www.google.com/maps/search/?api=1&query=Haider%20Brothers%20Traders&query_place_id=ChIJL0avNwADGTkR1nF8MiXCecQ',
  openingHoursSpecification: {'@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59'},
  areaServed: ['Faisal Town', 'Model Town', 'Gulberg', 'Johar Town', 'Garden Town', 'Lahore'],
};
const services = {alignment: 'Wheel alignment and balancing', emergency: 'Tyre puncture repair and roadside tyre help'};

for (const [key, page] of Object.entries(PAGES)) {
  const url = site + page.path;
  const graph = [shop, {'@type': 'WebPage', '@id': url, url, name: page.title, description: page.description, inLanguage: 'en-PK', about: {'@id': shopId}}];
  if (key === 'home') graph.push({'@type': 'WebSite', name: 'Haider Brothers Traders', alternateName: 'HBT', url: `${site}/`});
  else graph.push({'@type': 'BreadcrumbList', itemListElement: [PAGES.home, ...(page.parent ? [PAGES[page.parent]] : []), page]
    .map((p, i) => ({'@type': 'ListItem', position: i + 1, name: p.label, item: site + p.path}))});
  if (page.image) graph[1].primaryImageOfPage = {'@type': 'ImageObject', url: site + page.image, width: 720, height: 540, caption: `${page.label} tyre (illustration)`};
  if (page.tyres) graph.push({'@type': 'ItemList', name: page.label, itemListElement: page.tyres.map((slug, i) => ({'@type': 'ListItem', position: i + 1, url: site + PAGES[`tyre:${slug}`].path, name: PAGES[`tyre:${slug}`].label}))});
  const og = page.image ? {src: page.image, w: 720, h: 540, alt: `${page.label} tyre`} : {src: '/og-image.png', w: 1200, h: 630, alt: 'Haider Brothers Traders, tyre shop in Faisal Town Lahore'};
  if (services[key]) graph.push({'@type': 'Service', name: services[key], serviceType: services[key], url, provider: {'@id': shopId}, areaServed: 'Lahore'});

  const head = `<title>${esc(page.title)}</title>
    <meta name="description" content="${esc(page.description)}" />
    <link rel="canonical" href="${url}" />
    <meta name="site-url" content="${site}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Haider Brothers Traders" />
    <meta property="og:locale" content="en_PK" />
    <meta property="og:title" content="${esc(page.title)}" />
    <meta property="og:description" content="${esc(page.description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${site}${og.src}" />
    <meta property="og:image:width" content="${og.w}" />
    <meta property="og:image:height" content="${og.h}" />
    <meta property="og:image:alt" content="${esc(og.alt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${JSON.stringify({'@context': 'https://schema.org', '@graph': graph}).replace(/</g, '\\u003c')}</script>`;
  const body = render(key);
  if (!body.includes('<h1')) throw new Error(`No <h1> on ${page.path}`);
  const html = template.replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, () => head).replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  if (!html.includes(url) || !html.includes(body)) throw new Error(`Template markers missing for ${page.path}`);
  writeFileSync(`dist/${page.path === '/' ? 'index' : page.path.slice(1)}.html`, html);
}

// Shell for tyres the owner adds in the admin page: vercel.json sends unknown /tyres/... addresses here,
// and the app fills in the tyre, its title and its canonical link (or "noindex" if there is no such tyre).
writeFileSync('dist/tyre-live.html', template.replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, `<title>Tyres in Lahore | Haider Brothers Traders</title>
    <meta name="description" content="Tyres in Faisal Town, Lahore. Get today's price and stock on WhatsApp." />
    <meta name="site-url" content="${site}" />`));

writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${Object.values(PAGES).map((p) => `  <url><loc>${site}${p.path}</loc><priority>${p.priority}</priority>${p.image ? `<image:image><image:loc>${site}${p.image}</image:loc></image:image>` : ''}</url>`).join('\n')}
</urlset>
`);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${site}/sitemap.xml\n`);
writeFileSync('dist/404.html', `<!doctype html><html lang="en-PK"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Haider Brothers Traders</title><style>body{font-family:system-ui,sans-serif;background:#1f1f21;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:16px;box-sizing:border-box}a{color:#ff6b70}</style></head><body><main><h1>Page not found</h1><p><a href="/">Home</a> &middot; <a href="/catalogue">Tyre catalogue</a> &middot; <a href="tel:${BUSINESS_INFO.phoneRaw}">Call ${BUSINESS_INFO.phone}</a></p></main></body></html>`);
console.log(`Prerendered ${Object.keys(PAGES).length} pages for ${site}`);
process.exit(0); // Firebase keeps sockets open

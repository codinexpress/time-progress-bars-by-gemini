import {
  buildDeepLinkUrl,
  buildOgImageUrl,
  escapeHtmlAttr,
  getRouteMeta,
  parseDeepLink,
} from '../utils/deepLinks';

export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request) {
  const url = new URL(req.url);
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || url.host;
  const proto = req.headers.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https');
  const origin = `${proto}://${host}`;

  // Vercel rewrite passes original path as ?__path=... when routed through /api/og-html
  const originalPath = url.searchParams.get('__path') || url.pathname;
  const cleanSearch = new URLSearchParams(url.searchParams);
  cleanSearch.delete('__path');

  const state = parseDeepLink(originalPath, cleanSearch.toString());
  const meta = getRouteMeta(state, Date.now());
  const canonicalUrl = buildDeepLinkUrl({ ...state, v: null }, origin);
  const ogImageUrl = buildOgImageUrl({ ...state, t: state.v ? null : Date.now() }, origin);

  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const safeCanonical = escapeHtmlAttr(canonicalUrl);
  const safeImg = escapeHtmlAttr(ogImageUrl);
  const safeAlt = escapeHtmlAttr(meta.ogImageAlt);

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Time Flux',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'All',
    url: canonicalUrl,
    description: meta.description,
    image: ogImageUrl,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  }).replace(/</g, '\\u003c');

  const html = `<!DOCTYPE html>
<html lang="en" class="${state.theme === 'light' ? '' : 'dark'}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDesc}">
  <meta name="theme-color" content="${state.theme === 'light' ? '#F8FAFC' : '#000000'}">
  <link rel="canonical" href="${safeCanonical}">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="apple-touch-icon" href="/apple-touch-icon.jpg">

  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Time Flux">
  <meta property="og:title" content="${safeTitle}">
  <meta property="og:description" content="${safeDesc}">
  <meta property="og:url" content="${safeCanonical}">
  <meta property="og:image" content="${safeImg}">
  <meta property="og:image:secure_url" content="${safeImg}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${safeAlt}">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${safeTitle}">
  <meta name="twitter:description" content="${safeDesc}">
  <meta name="twitter:image" content="${safeImg}">
  <meta name="twitter:image:alt" content="${safeAlt}">

  <script type="application/ld+json">${jsonLd}</script>
</head>
<body style="background:#000000;color:#F4F4F5;font-family:system-ui,-apple-system,sans-serif;padding:24px;">
  <h1>${safeTitle}</h1>
  <p>${safeDesc}</p>
  <a href="${safeCanonical}" style="color:#38BDF8;">Open Time Flux</a>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-cache, no-store, must-revalidate, max-age=0, s-maxage=0',
      pragma: 'no-cache',
      expires: '0',
      'x-robots-tag': 'all',
    },
  });
}

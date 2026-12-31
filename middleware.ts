import {
  buildDeepLinkUrl,
  buildOgImageUrl,
  escapeHtmlAttr,
  getRouteMeta,
  parseDeepLink,
} from './utils/deepLinks';

export const config = {
  matcher: [
    '/((?!api|_next|assets|static|.*\\..*).*)',
  ],
};

function injectMetaTags(html: string, reqUrl: URL, origin: string): string {
  const state = parseDeepLink(reqUrl.pathname, reqUrl.search);
  const meta = getRouteMeta(state, Date.now());
  const canonicalUrl = buildDeepLinkUrl({ ...state, v: null }, origin);
  const ogImageUrl = buildOgImageUrl({ ...state, t: state.v ? null : Date.now() }, origin);

  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const safeImg = escapeHtmlAttr(ogImageUrl);
  const safeCanonical = escapeHtmlAttr(canonicalUrl);
  const safeAlt = escapeHtmlAttr(meta.ogImageAlt);

  const replaceOrInsert = (source: string, regex: RegExp, replacement: string): string => {
    if (regex.test(source)) return source.replace(regex, replacement);
    return source.replace('</head>', `  ${replacement}\n</head>`);
  };

  let out = html;
  out = replaceOrInsert(out, /<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  out = replaceOrInsert(out, /<meta\s+name=["']description["'][^>]*>/i, `<meta name="description" content="${safeDesc}">`);
  out = replaceOrInsert(out, /<link\s+rel=["']canonical["'][^>]*>/i, `<link rel="canonical" href="${safeCanonical}">`);
  out = replaceOrInsert(out, /<meta\s+property=["']og:title["'][^>]*>/i, `<meta property="og:title" content="${safeTitle}">`);
  out = replaceOrInsert(out, /<meta\s+property=["']og:description["'][^>]*>/i, `<meta property="og:description" content="${safeDesc}">`);
  out = replaceOrInsert(out, /<meta\s+property=["']og:url["'][^>]*>/i, `<meta property="og:url" content="${safeCanonical}">`);
  out = replaceOrInsert(out, /<meta\s+property=["']og:image["'][^>]*>/i, `<meta property="og:image" content="${safeImg}">`);
  out = replaceOrInsert(out, /<meta\s+property=["']og:image:secure_url["'][^>]*>/i, `<meta property="og:image:secure_url" content="${safeImg}">`);
  out = replaceOrInsert(out, /<meta\s+property=["']og:image:type["'][^>]*>/i, `<meta property="og:image:type" content="image/png">`);
  out = replaceOrInsert(out, /<meta\s+property=["']og:image:alt["'][^>]*>/i, `<meta property="og:image:alt" content="${safeAlt}">`);
  out = replaceOrInsert(out, /<meta\s+name=["']twitter:title["'][^>]*>/i, `<meta name="twitter:title" content="${safeTitle}">`);
  out = replaceOrInsert(out, /<meta\s+name=["']twitter:description["'][^>]*>/i, `<meta name="twitter:description" content="${safeDesc}">`);
  out = replaceOrInsert(out, /<meta\s+name=["']twitter:image["'][^>]*>/i, `<meta name="twitter:image" content="${safeImg}">`);
  out = replaceOrInsert(out, /<meta\s+name=["']twitter:image:alt["'][^>]*>/i, `<meta name="twitter:image:alt" content="${safeAlt}">`);
  return out;
}

export default async function middleware(request: Request) {
  const url = new URL(request.url);

  try {
    const indexUrl = new URL('/index.html', request.url);
    const originResponse = await fetch(indexUrl);
    if (!originResponse.ok) return;

    const rawHtml = await originResponse.text();
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || url.host;
    const proto = request.headers.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https');
    const origin = `${proto}://${host}`;
    const html = injectMetaTags(rawHtml, url, origin);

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
  } catch {
    return;
  }
}

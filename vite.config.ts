import path from 'path';
import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { generateSvgOgImage } from './utils/svgOgGenerator';
import {
  buildDeepLinkUrl,
  buildOgImageUrl,
  escapeHtmlAttr,
  getRouteMeta,
  parseDeepLink,
} from './utils/deepLinks';

function ogDevPlugin(): Plugin {
  return {
    name: 'og-dev-plugin',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url || '';
        if (url.startsWith('/api/og')) {
          try {
            const parsed = new URL(url, 'http://localhost:3000');
            const sp = parsed.searchParams;
            const svg = generateSvgOgImage({
              item: sp.get('item') || sp.get('unit') || sp.get('card'),
              tab: sp.get('tab'),
              sub: sp.get('sub'),
              scale: sp.get('scale'),
              mode: sp.get('mode'),
              tz: sp.get('tz') || sp.get('offset') || sp.get('tzOffset'),
              weekStart: sp.get('weekStart') || sp.get('ws'),
              birth: sp.get('birth') || sp.get('birthDate'),
              color: sp.get('color'),
              theme: sp.get('theme'),
              focus: sp.get('focus') === '1' || sp.get('focus') === 'true',
              v: sp.get('v') || sp.get('nonce'),
              t: sp.get('t') || sp.get('ts'),
            });

            res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
            res.statusCode = 200;
            res.end(svg);
            return;
          } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : 'Unknown error';
            res.statusCode = 500;
            res.end(`Error generating OG image: ${msg}`);
            return;
          }
        }
        next();
      });
    },
    transformIndexHtml(html, ctx) {
      if (!ctx?.originalUrl) return html;
      try {
        const parsed = new URL(ctx.originalUrl, 'http://localhost:3000');
        const state = parseDeepLink(parsed.pathname, parsed.search);
        const meta = getRouteMeta(state, Date.now());
        const canonical = buildDeepLinkUrl({ ...state, v: null });
        const ogImage = buildOgImageUrl({ ...state, t: state.v ? null : Date.now() });

        const safeTitle = escapeHtmlAttr(meta.title);
        const safeDesc = escapeHtmlAttr(meta.description);
        const safeCanonical = escapeHtmlAttr(canonical);
        const safeImg = escapeHtmlAttr(ogImage);
        const safeAlt = escapeHtmlAttr(meta.ogImageAlt);

        return html
          .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
          .replace(/<meta\s+name=["']description["'][^>]*>/i, `<meta name="description" content="${safeDesc}">`)
          .replace(/<link\s+rel=["']canonical["'][^>]*>/i, `<link rel="canonical" href="${safeCanonical}">`)
          .replace(/<meta\s+property=["']og:title["'][^>]*>/i, `<meta property="og:title" content="${safeTitle}">`)
          .replace(/<meta\s+property=["']og:description["'][^>]*>/i, `<meta property="og:description" content="${safeDesc}">`)
          .replace(/<meta\s+property=["']og:url["'][^>]*>/i, `<meta property="og:url" content="${safeCanonical}">`)
          .replace(/<meta\s+property=["']og:image["'][^>]*>/i, `<meta property="og:image" content="${safeImg}">`)
          .replace(/<meta\s+property=["']og:image:alt["'][^>]*>/i, `<meta property="og:image:alt" content="${safeAlt}">`)
          .replace(/<meta\s+name=["']twitter:title["'][^>]*>/i, `<meta name="twitter:title" content="${safeTitle}">`)
          .replace(/<meta\s+name=["']twitter:description["'][^>]*>/i, `<meta name="twitter:description" content="${safeDesc}">`)
          .replace(/<meta\s+name=["']twitter:image["'][^>]*>/i, `<meta name="twitter:image" content="${safeImg}">`)
          .replace(/<meta\s+name=["']twitter:image:alt["'][^>]*>/i, `<meta name="twitter:image:alt" content="${safeAlt}">`);
      } catch {
        return html;
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [tailwindcss(), react(), ogDevPlugin()],
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
  };
});

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: 'https://www.relationsvarning.se',
  generateRobotsTxt: true,
  robotsTxtOptions: {
    additionalSitemaps: process.env.NORWAY_INDEXABLE === 'true' && process.env.VERCEL_ENV !== 'preview'
      ? ['https://www.relationsvarning.se/no/sitemap.xml'] : [],
  },
  sitemapSize: 5000,
  autoLastmod: false,
  changefreq: undefined,
  transform: async (_config, path) => {
    if (path.startsWith('/iq-test/ny') || path === '/iq-test/og' || path === '/iq-test/exempel') return null;
    if (path === '/iq-test/fordjupning' && process.env.IQ2_LAUNCH_APPROVED !== 'true') return null;
    if (path === '/du-tanker-sonder-dig-sjalv' && process.env.OVERTHINKING_BOOK_CHECKOUT_ENABLED !== 'true') return null;
    if (path === '/nar-du-borjar-tvivla-pa-dig-sjalv' && process.env.STEINLER_BOOK_CHECKOUT_ENABLED !== 'true') return null;
    if (path === '/lite-autism-har-val-ingen-dott-av' && process.env.LITE_AUTISM_BOOK_CHECKOUT_ENABLED !== 'true') return null;
    if (path === '/persona' && process.env.TEST_ACCOUNTS_PERSONA_CHECKOUT_ENABLED !== 'false') return { loc: path };
    if (/^\/persona(?:-v[\d.]+)?(?:\/|$)/i.test(path) || path === '/icon.png') return null;
    return { loc: path };
  },
  additionalPaths: async () => [
    // The homepage is rendered on demand for the weekly book.
    { loc: '/' },
    { loc: '/audhd-bok' },
    { loc: '/autism-bok' },
    { loc: '/adhd-deluxe' },
    { loc: '/adhd-playbook' },
    { loc: '/varfor-relationsvarning' },
    ...(process.env.IQ2_LAUNCH_APPROVED === 'true' ? [{ loc: '/iq-test/fordjupning' }] : []),
  ],
  exclude: [
    '/kontrollcenter',
    '/no', '/no/*',
    "/persona-v61", "/persona-v61/*",
    "/persona/*",
    '/juridisk-information',
    '/verktyg/opengraph-image',
    '/autism-bok/tack',
    '/autism-bok/tack/*',
    '/du-tanker-sonder-dig-sjalv/tack',
    '/nar-du-borjar-tvivla-pa-dig-sjalv/tack',
    '/adhd-playbook/tack',
    '/lite-autism-har-val-ingen-dott-av/tack',
    '/lite-autism-har-val-ingen-dott-av/utdrag',
    '/nyhetsbrev/bekrafta',
    '/nyhetsbrev/avsluta',
    '/angest-test/test',
    '/adhd-test/test',
    '/autism-test/test',
    '/audhd-test/test',
    '/adhd-test/exempel', '/autism-test/exempel', '/audhd-test/exempel',
    '/adhd-test/dev-kassa', '/autism-test/dev-kassa', '/audhd-test/dev-kassa', '/audhd-test/dev-rapport',
    '/mina-sidor', '/mina-sidor/*',
    '/iq-test/test',
    '/hsp-test/test',
    '/ptsd-test/test',
    '/anknytningstest/test',
    '/medberoendetest/test',
    '/narcissism-sjalvtest/test',
    '/adhd-deluxe/tack/fel',
  ],
};

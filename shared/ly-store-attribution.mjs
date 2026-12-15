// LY December campaign attribution for the approved Japanese product LPs.
const products = {
  'prompt-ready': { code: 'pr', apple: '6779955570', mt: '12', microsoft: '9pd31c5s8v7p' },
  'koesub': { code: 'koe', apple: '6784661010', mt: '12' },
};

export function attributedStoreLink(href, search, pathname) {
  const q = new URLSearchParams(search);
  if (q.get('utm_source') !== 'yahoo' || !['cpc', 'display'].includes(q.get('utm_medium'))) return null;
  const slug = pathname.split('/').filter(Boolean)[0];
  const product = products[slug];
  if (!product || q.get('utm_campaign') !== `ly_202612_${slug.replaceAll('-', '_')}_${q.get('utm_medium')}`) return null;
  let url;
  try { url = new URL(href); } catch { return null; }
  if (url.protocol !== 'https:') return null;
  const channel = q.get('utm_medium') === 'cpc' ? 'search' : 'display';
  const expectedOS = q.get('ly_os');
  const route = product.code === 'pr' && channel === 'display' && q.get('utm_content') === 'pr_video01' ? 'video01' : 'lp';
  const storeOS = url.hostname === 'apps.microsoft.com' ? 'windows' : product.code === 'ais' ? 'ios' : 'macos';
  const crossed = expectedOS && expectedOS !== storeOS;
  const campaign = `ly26dec_${product.code}_${channel}_${storeOS}_${route}${crossed ? '_cross' : ''}`;
  if (url.hostname === 'apps.apple.com' && new RegExp(`(?:^|/)id${product.apple}(?:/|$)`).test(url.pathname)) {
    url.searchParams.set('pt', '129012251');
    url.searchParams.set('ct', campaign);
    if (!url.searchParams.has('mt')) url.searchParams.set('mt', product.mt);
    return { href: url.href, campaign, product: product.code, store: 'apple' };
  }
  if (product.microsoft && url.hostname === 'apps.microsoft.com' && new RegExp(`^/detail/${product.microsoft}/?$`, 'i').test(url.pathname)) {
    url.searchParams.set('cid', campaign);
    return { href: url.href, campaign, product: product.code, store: 'microsoft' };
  }
  return null;
}

export function installAttribution(doc, location, analytics) {
  for (const anchor of doc.querySelectorAll('a[href]')) {
    const value = attributedStoreLink(anchor.href, location.search, location.pathname);
    if (!value) continue;
    anchor.href = value.href;
    anchor.addEventListener('click', () => {
      if (typeof analytics !== 'function') return;
      analytics('event', 'ly_store_click', {
        ly_product: value.product,
        ly_campaign: value.campaign,
        ly_store: value.store,
        ly_creative: new URLSearchParams(location.search).get('utm_content') || 'unknown',
        transport_type: 'beacon',
      });
    });
  }
}

// 既存サイトの同意管理に従う。個人情報・入力文章・保存領域を追加しない。
if (typeof document !== 'undefined') {
  const run = () => installAttribution(document, window.location, (...args) => {
    if (typeof window.gtag === 'function') window.gtag(...args);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
  else run();
}

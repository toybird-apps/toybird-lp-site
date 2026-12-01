(() => {
  'use strict';
  const scene = document.querySelector('.pc-scene');
  const caption = document.getElementById('pc-demo-caption');
  const badge = document.querySelector('.pc-scene-badge');
  const buttons = [...document.querySelectorAll('[data-demo-mode]')];
  const modes = {
    point: ['Commandキーで、ポインター位置を示す。', '無料'],
    click: ['クリックした場所を、その瞬間に見せる。', '無料'],
    focus: ['操作中のウインドウに、視線を集める。', '無料'],
    frame: ['見てほしい範囲を、ドラッグして囲む。', 'Pro'],
  };
  buttons.forEach(button => button.addEventListener('click', () => {
    const mode = button.dataset.demoMode;
    if (!scene || !caption || !badge || !modes[mode]) return;
    scene.dataset.mode = mode;
    caption.textContent = modes[mode][0];
    badge.textContent = modes[mode][1];
    buttons.forEach(item => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
  }));
  // Use the existing page analytics. Store transitions remain distinct from downloads.
  document.querySelectorAll('a[data-store-cta]').forEach(link => {
    link.addEventListener('click', () => {
      if (typeof window.gtag !== 'function') return;
      window.gtag('event', 'blog_store_click', {
        article_id: document.body.dataset.articleId || 'screenbrush-pointer-cue',
        product_group: 'Pointer Cue',
        page_language: document.documentElement.lang || 'ja',
        cta_position: link.dataset.storeCta,
        store: 'mac_app_store',
        transport_type: 'beacon',
      });
    });
  });
})();

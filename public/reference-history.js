// Save the position on the history entry that owns it, including nested scrollers.
(() => {
  function capture() {
    const detail = {};
    window.dispatchEvent(new CustomEvent('reference:capture', { detail }));
    history.replaceState({ ...history.state, returnView: {
      x: scrollX, y: scrollY, list: document.querySelector('.results')?.scrollTop || 0,
      open: Array.from(document.querySelectorAll('details')).map(el => el.open), ...detail,
    } }, '');
  }
  function restore() {
    const saved = history.state?.returnView;
    if (!saved) return;
    document.querySelectorAll('details').forEach((el,i) => { if (i < saved.open.length) el.open = saved.open[i]; });
    const results = document.querySelector('.results');
    if (results) results.scrollTop = saved.list;
    window.scrollTo({ left:saved.x, top:saved.y, behavior:'instant' });
  }
  function back(link) {
    if (history.length > 1 && (history.state?.inlineSnippet || (document.referrer && new URL(document.referrer).origin === location.origin))) {
      history.back();
    } else {
      location.assign(link.href);
    }
  }
  document.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.target || link.origin !== location.origin) return;
    if (link.hasAttribute('data-reference-back')) { event.preventDefault(); back(link); return; }
    if (link.pathname !== location.pathname || link.search !== location.search) capture();
  },true);
  window.addEventListener('reference:save',capture);
  window.addEventListener('reference:restore',restore);
  window.addEventListener('pageshow',()=>requestAnimationFrame(restore));
})();

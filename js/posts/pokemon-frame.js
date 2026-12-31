/* play.html: shows one of the pages, and keeps the address bar on whatever page that is, so reloading,
   bookmarking, the Back button and save links all work as if the page were open by itself. */
(() => {
  const PAGES = ['', 'index.html', 'game.html', 'top.html', 'out.html', 'minis.html'];
  const short = url => { const { pathname, search, hash } = new URL(url, location.href); return (pathname.split('/').pop() || './') + search + hash; };
  const asked = location.hash.slice(1), start = PAGES.includes(asked.split(/[?#]/)[0]) ? asked : 'game.html';
  const frame = document.createElement('iframe');
  frame.title = document.title;
  frame.allow = 'autoplay; clipboard-write; fullscreen; web-share';
  frame.src = start.startsWith('#') || !start ? './' + start : start;
  let seen = '';
  const showing = () => { try { const { href } = frame.contentWindow.location; return href.startsWith('http') ? short(href) : ''; } catch { return ''; } };
  function follow() {
    const page = showing();
    if (!page || page === seen) return;
    seen = page;
    history.replaceState(null, '', page);
  }
  history.replaceState(null, '', frame.src);
  document.body.append(frame);
  setInterval(follow, 300);
  frame.addEventListener('load', () => {
    follow();
    try {
      document.title = frame.title = frame.contentDocument.title;
      frame.contentWindow.focus();
      room();
    } catch { /* somewhere else */ }
  });
  // Someone put another link in the address bar, such as a save link, and only the part after the # is different.
  // The Back button also comes through here, but by then the page inside has gone back too.
  addEventListener('hashchange', () => setTimeout(() => { const to = short(location.href); if (showing() !== to) frame.contentWindow.location.replace(to); }, 250));

  // Space around the notch and the home bar. Pages leave it themselves, unless this browser doesn't tell a page inside another about it.
  const gaps = doc => {
    const el = doc.createElement('div');
    el.style.cssText = 'position: fixed; visibility: hidden; padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
    doc.body.append(el);
    const { paddingTop, paddingRight, paddingBottom, paddingLeft } = doc.defaultView.getComputedStyle(el), all = [paddingTop, paddingRight, paddingBottom, paddingLeft].map(parseFloat);
    el.remove();
    return all;
  };
  function room() {
    const outer = gaps(document), inner = gaps(frame.contentDocument), [t, r, b, l] = outer.map((n, i) => Math.max(0, n - inner[i]));
    Object.assign(frame.style, { inset: `${t}px ${r}px ${b}px ${l}px`, width: `calc(100% - ${l + r}px)`, height: `calc(100% - ${t + b}px)` });
  }
  addEventListener('resize', () => { try { room(); } catch { /* the next page does it */ } });
})();

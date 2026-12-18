// Red Cotton site Worker (OPTIONAL "edge mode").
// Serves your normal site files, but first applies the edits you made in Studio > Site,
// so Google, iMessage, Instagram and other link previews see your changes (they do not run page scripts).
// If anything goes wrong it simply serves the page exactly as uploaded.

const DATA_URL = 'https://feed.redcottonofficial.com/api/site';
const PAGES = { '/': 'home', '/index.html': 'home', '/story': 'story', '/story.html': 'story', '/contact': 'contact', '/contact.html': 'contact', '/music': 'music', '/music.html': 'music', '/beats': 'beats', '/beats.html': 'beats', '/shop': 'shop', '/shop.html': 'shop' };

const URL_OK = /^(https?:\/\/[^\s]+|mailto:[^\s]+|tel:[+0-9() -]+|#[A-Za-z0-9_-]+|[A-Za-z0-9_\-.\/]+(\.html)?(#[A-Za-z0-9_-]+)?)$/;
const IMG_OK = /^(https:\/\/(feed\.)?redcottonofficial\.com\/(media\/[a-f0-9-]{36}\.(jpg|png|webp|gif)|[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp))|[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp))$/;

function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function richHtml(v) {
  return v.split('\n').map(function (line) {
    return line.split('**').map(function (part, i) { return i % 2 ? '<b>' + esc(part) + '</b>' : esc(part); }).join('');
  }).join('<br>');
}
function has(d, k) { return Object.prototype.hasOwnProperty.call(d, k); }

export function buildRewriter(R, d, page) {
  const rw = new R();
  rw.on('[data-rc]', {
    element(el) {
      const k = el.getAttribute('data-rc');
      if (!has(d, k)) return;
      if (el.hasAttribute('data-rc-rich')) el.setInnerContent(richHtml(d[k]), { html: true });
      else el.setInnerContent(d[k]);
    }
  });
  rw.on('[data-rc-href]', {
    element(el) {
      const k = el.getAttribute('data-rc-href');
      if (has(d, k) && URL_OK.test(d[k])) {
        el.setAttribute('href', d[k]);
        if (/^https?:/.test(d[k]) && !/redcottonofficial\.com/.test(d[k])) { el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener'); }
      }
    }
  });
  rw.on('[data-rc-src]', { element(el) { const k = el.getAttribute('data-rc-src'); if (has(d, k) && IMG_OK.test(d[k])) el.setAttribute('src', d[k]); } });
  rw.on('[data-rc-alt]', { element(el) { const k = el.getAttribute('data-rc-alt'); if (has(d, k)) el.setAttribute('alt', d[k]); } });
  rw.on('[data-rc-end]', { element(el) { const k = el.getAttribute('data-rc-end'); if (has(d, k) && /^\d{4}-\d{2}-\d{2}$/.test(d[k])) el.setAttribute('data-end', d[k]); } });
  rw.on('[data-rc-hide]', { element(el) { const k = el.getAttribute('data-rc-hide'); el.setAttribute('data-rc-hidden', has(d, k) && d[k] === '1' ? '1' : '0'); } });
  rw.on('[data-rc-lines]', {
    element(el) {
      const k = el.getAttribute('data-rc-lines');
      if (!has(d, k)) return;
      const L = d[k].split('\n').filter(Boolean);
      if (!L.length) return;
      let h = '';
      for (let r = 0; r < (L.length < 4 ? 4 : 2); r++) L.forEach(function (t) { h += '<span>' + esc(t) + '</span><i>&#10022;</i>'; });
      el.setInnerContent(h, { html: true });
    }
  });
  rw.on('a.lbl', {
    element(el) {
      if (has(d, 'g.ticker')) {
        const L = d['g.ticker'].split('\n').filter(Boolean);
        if (L.length) el.setAttribute('aria-label', L.join('. ') + '.');
      }
    }
  });
  if (page) {
    const t = d[page + '.seo.title'], ds = d[page + '.seo.desc'];
    let im = d[page + '.seo.img'];
    if (typeof t === 'string') {
      rw.on('title', { element(el) { el.setInnerContent(t); } });
      rw.on('meta[property="og:title"]', { element(el) { el.setAttribute('content', t); } });
      rw.on('meta[name="twitter:title"]', { element(el) { el.setAttribute('content', t); } });
    }
    if (typeof ds === 'string') {
      rw.on('meta[name="description"]', { element(el) { el.setAttribute('content', ds); } });
      rw.on('meta[property="og:description"]', { element(el) { el.setAttribute('content', ds); } });
      rw.on('meta[name="twitter:description"]', { element(el) { el.setAttribute('content', ds); } });
    }
    if (typeof im === 'string' && IMG_OK.test(im)) {
      if (!/^https?:/.test(im)) im = 'https://redcottonofficial.com/' + im;
      rw.on('meta[property="og:image"]', { element(el) { el.setAttribute('content', im); } });
      rw.on('meta[name="twitter:image"]', { element(el) { el.setAttribute('content', im); } });
    }
  }
  return rw;
}

async function getData(ctx) {
  try {
    const r = await fetch(DATA_URL, { headers: { Origin: 'https://redcottonofficial.com' }, cf: { cacheTtl: 30, cacheEverything: true }, signal: AbortSignal.timeout(900) });
    if (!r.ok) return null;
    const j = await r.json();
    return j && j.d && Object.keys(j.d).length ? j.d : null;
  } catch (e) { return null; }
}

export default {
  async fetch(req, env, ctx) {
    const res = await env.ASSETS.fetch(req);
    try {
      if (req.method !== 'GET' || !(res.headers.get('content-type') || '').includes('text/html')) return res;
      const u = new URL(req.url);
      if (u.search.indexOf('rcprev=') !== -1) return res; // previews are handled by the page itself
      const d = await getData(ctx);
      if (!d) return res;
      const out = buildRewriter(HTMLRewriter, d, PAGES[u.pathname] || '').transform(res);
      const h = new Headers(out.headers);
      h.set('Cache-Control', 'public, max-age=0, must-revalidate');
      return new Response(out.body, { status: out.status, headers: h });
    } catch (e) { return res; }
  }
};

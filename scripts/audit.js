// Readability audit. Paste into the browser console on any page of the site (or run through a browser tool).
// Reports: horizontal overflow, text under 12px, text below WCAG contrast (4.5:1, or 3:1 for large text),
// and headlines that never became visible. Decorative canister art and the hero blend layer are skipped.
(() => {
  const parse = (c) => { const m = c.match(/[\d.]+/g); return m ? m.map(Number) : [0, 0, 0, 0]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const bgOf = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c.length < 4 || c[3] > 0.5) return c;
    }
    return [251, 250, 247];
  };
  const out = { page: location.pathname, width: innerWidth, overflowX: document.documentElement.scrollWidth - innerWidth, checked: 0, small: [], lowContrast: [], hiddenHeadlines: [] };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el || seen.has(el) || !n.textContent.trim()) continue;
    seen.add(el);
    if (el.closest('.can, .hero__blend, script, style, noscript, dialog:not([open]), .visually-hidden, .skip-link, astro-dev-toolbar')) continue;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (cs.display === 'none' || cs.visibility === 'hidden' || r.width === 0 || r.height === 0) continue;
    if (el.closest('details:not([open])') && !el.closest('summary')) continue;
    out.checked++;
    const size = parseFloat(cs.fontSize);
    const text = n.textContent.trim().slice(0, 40);
    if (size < 12) out.small.push({ text, size });
    const c = ratio(parse(cs.color), bgOf(el));
    const large = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700);
    if (c < (large ? 3 : 4.5)) out.lowContrast.push({ text, size, ratio: +c.toFixed(2), color: cs.color });
  }
  document.querySelectorAll('[data-reveal-lines]').forEach((h) => {
    if (getComputedStyle(h).visibility === 'hidden') out.hiddenHeadlines.push(h.textContent.trim().slice(0, 40));
  });
  return JSON.stringify(out);
})();

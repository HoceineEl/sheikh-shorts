import { W, H, out, ramp } from './base.js';
import cairo8 from '../assets/cairo-arabic-800-normal.woff2';
import cairo9 from '../assets/cairo-arabic-900-normal.woff2';
import amiri from '../assets/amiri-arabic-700-normal.woff2';
const CSS = `@font-face{font-family:Cairo;font-weight:800;src:url(${cairo8})}@font-face{font-family:Cairo;font-weight:900;src:url(${cairo9})}@font-face{font-family:Amiri;font-weight:700;src:url(${amiri})}
body{margin:0;background:#000;overflow:hidden}#f{position:relative;width:${W}px;height:${H}px;overflow:hidden;direction:rtl;font-family:Cairo;transform-origin:0 0}#f>*{position:absolute}canvas{left:0;top:0}
.shade{inset:0;background:linear-gradient(180deg,rgba(20,10,4,.34),transparent 20%,transparent 60%,rgba(20,10,4,.5) 82%,rgba(20,10,4,.62))}
.hook{left:60px;right:60px;top:200px;text-align:center;font-weight:900;font-size:112px;line-height:1.3;color:#fff;text-shadow:0 6px 0 rgba(60,25,5,.55),0 0 40px rgba(40,15,0,.6)}.hook em{font-style:normal;color:#ffce54}
.cap{left:70px;right:70px;top:1335px;text-align:center;text-wrap:balance;word-spacing:.06em;font-weight:900;font-size:86px;line-height:1.42;color:#fff;text-shadow:0 5px 0 rgba(40,18,4,.7),0 0 26px rgba(20,8,0,.85)}.cap span{white-space:nowrap}
.end{inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:rgba(28,13,5,.62);color:#fff}.end b{font-weight:900;font-size:104px;line-height:1.4;max-width:900px;color:#ffce54}.end p{margin:34px 0 0;font-weight:800;font-size:58px}`;

export async function overlay(film) {
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS + (film.css ?? '') }));
  await Promise.all(['800 40px Cairo', '900 40px Cairo', '700 40px Amiri'].map((x) => document.fonts.load(x, 'سلام')));
  const root = document.createElement('div'); root.id = 'f'; document.body.append(root);
  const div = (c, h = '') => { const e = document.createElement('div'); e.className = c; e.innerHTML = h; root.append(e); return e; };
  div('shade'); const hook = div('hook', film.hook), cap = div('cap'), end = div('end', film.end);
  const lines = film.caps.map((l) => l.trim().split(/\s+/).map((w) => { const [a, b] = w.split('@'); return [a.replaceAll('_', ' '), +b]; }));
  return { el: root, draw(v) { const t = v + film.from;
    const ho = 1 - ramp(v, film.hookTo - 0.25, 0.25); hook.style.opacity = ho; hook.style.transform = `translateY(${(1 - out(ramp(v + 0.25, 0, 0.6))) * 50}px)`;
    const n = lines.findLastIndex((w) => t >= w[0][1] - 0.05), w = lines[n], stop = n < 0 ? 0 : Math.min((lines[n + 1]?.[0][1] ?? 1e9) - 0.05, (film.hold?.[n] ?? w.at(-1)[1] + 1.5));
    const html = n >= 0 && t < stop ? w.map(([q, at]) => `<span style="color:${t >= at - 0.03 ? film.capOn ?? '#ffce54' : film.capOff ?? '#fff'}">${q}</span>`).join(' ') : '';
    if (cap.dataset.h !== html) cap.innerHTML = cap.dataset.h = html; if (html) { const p = out(ramp(t, w[0][1] - 0.05, 0.3)); cap.style.opacity = p; cap.style.transform = `translateY(${(1 - p) * 26}px)`; }
    const e = ramp(t, film.endAt, 0.5); end.style.opacity = e; end.style.display = e > 0 ? '' : 'none'; } };
}

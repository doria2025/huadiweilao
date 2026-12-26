/* 只在上线版用：先加载当前页附近，其余按顺序在后台加载（本地版不需要） */
(() => {
  const S = [...document.querySelectorAll('.slide')], q = new URLSearchParams(location.search), wake = k => {
    const s = S[k]; if (!s || !s.classList.contains('off')) return s;
    s.classList.remove('off');
    s.querySelectorAll('img').forEach(e => e.loading = 'eager');
    s.querySelectorAll('video').forEach(v => { v.preload = 'auto'; if (v.dataset.auto) { v.autoplay = true; v.play().catch(() => {}); } });
    return s;
  }, near = i => { for (const k of [i, i + 1, i - 1, i + 2, i + 3]) wake(k); };
  let cur = Math.max(0, Math.min(S.length - 1, +q.get('s') || 0)); near(cur);
  const old = window.onStep; window.onStep = (i, t, s) => { cur = i; near(i); if (old) old(i, t, s); };
  if (q.has('presenter') || q.has('preview')) return;
  const urls = s => { const u = new Set(); for (const e of [s, ...s.querySelectorAll('*')]) for (const p of [null, '::before', '::after']) { const c = getComputedStyle(e, p); for (const v of [c.backgroundImage, c.webkitMaskImage || c.maskImage]) for (const m of (v || '').matchAll(/url\("([^"]+)"\)/g)) if (!m[1].startsWith('data:')) u.add(m[1]); } s.querySelectorAll('img').forEach(e => u.add(e.src)); return [...u]; };
  const get = u => new Promise(r => { const m = new Image(); m.onload = m.onerror = r; m.src = u; setTimeout(r, 15000); });
  addEventListener('load', async () => {
    const left = new Set(S.keys());
    const work = async () => { while (left.size) { const k = [...left].sort((a, b) => ((a - cur + S.length) % S.length) - ((b - cur + S.length) % S.length))[0]; left.delete(k); await Promise.all(urls(wake(k)).map(get)); await new Promise(r => setTimeout(r, 60)); } };
    await Promise.all([work(), work(), work(), work()]);
    document.documentElement.dataset.ready = '1';
  });
})();

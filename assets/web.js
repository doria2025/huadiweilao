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
  const H = document.documentElement; const old = window.onStep; window.onStep = (i, t, s) => { cur = i; near(i); if (H.classList.contains('rot')) MM.i = -99; if (old) old(i, t, s); };
  if (q.has('presenter') || q.has('preview')) return;
  /* 手机：点右边 / 左滑 = 下一下，点左边 / 右滑 = 上一下；竖着拿时整页横放 */
  if (matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window) {
    const st = document.getElementById('stage'), css = document.createElement('style');
    css.textContent = 'body{position:fixed;inset:0;width:auto;height:auto}html #stage{transform:translate(-50%,-50%) scale(var(--rk))!important}html,body{touch-action:manipulation;overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}html.rot #stage{transform:translate(-50%,-50%) rotate(90deg) scale(var(--rk))!important}#tip{position:absolute;left:50%;bottom:90px;transform:translateX(-50%);z-index:90;padding:26px 48px;border-radius:99px;background:rgba(20,20,22,.88);color:#fff;font:600 40px/1.2 var(--sans);white-space:nowrap;pointer-events:none;transition:opacity .5s}';
    document.head.appendChild(css);
    let W = 1, Q = 1; const turn = () => { W = document.body.clientWidth; Q = document.body.clientHeight; const r = Q > W; H.classList.toggle('rot', r); H.style.setProperty('--rk', r ? Math.min(Q / 1920, W / 1080) : Math.min(W / 1920, Q / 1080)); };
    new ResizeObserver(turn).observe(document.body); addEventListener('resize', turn); turn();   // 按真实可见区域算，不用 innerWidth（手机上会被 1920 宽的画布撑大）
    const tip = document.createElement('div'); tip.id = 'tip'; tip.textContent = '点右边下一页　·　点左边上一页　·　也可以左右滑'; st.appendChild(tip);
    const hide = () => { tip.style.opacity = 0; }; setTimeout(hide, 9000);
    let a = null;
    document.addEventListener('touchstart', e => { const t = e.touches[0]; a = e.touches.length === 1 && !(window.visualViewport && visualViewport.scale > 1.05) ? { x: t.clientX, y: t.clientY } : null; }, { passive: true });
    document.addEventListener('touchend', e => {
      if (!a || e.touches.length || e.target.closest('a,button,textarea,input')) return;
      const t = e.changedTouches[0], dx = t.clientX - a.x, dy = t.clientY - a.y, r = H.classList.contains('rot'); a = null;
      let back;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 14) back = (r ? t.clientY / Q : t.clientX / W) < .33;
      else if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) back = dx > 0;
      else if (r && Math.abs(dy) > 36) back = dy > 0;
      else return;
      e.preventDefault(); hide(); dispatchEvent(new KeyboardEvent('keydown', { key: back ? 'ArrowLeft' : 'ArrowRight' }));
    }, { passive: false });
  }
  const urls = s => { const u = new Set(); for (const e of [s, ...s.querySelectorAll('*')]) for (const p of [null, '::before', '::after']) { const c = getComputedStyle(e, p); for (const v of [c.backgroundImage, c.webkitMaskImage || c.maskImage]) for (const m of (v || '').matchAll(/url\("([^"]+)"\)/g)) if (!m[1].startsWith('data:')) u.add(m[1]); } s.querySelectorAll('img').forEach(e => u.add(e.src)); return [...u]; };
  const get = u => new Promise(r => { const m = new Image(); m.onload = m.onerror = r; m.src = u; setTimeout(r, 15000); });
  addEventListener('load', async () => {
    const left = new Set(S.keys());
    const work = async () => { while (left.size) { const k = [...left].sort((a, b) => ((a - cur + S.length) % S.length) - ((b - cur + S.length) % S.length))[0]; left.delete(k); await Promise.all(urls(wake(k)).map(get)); await new Promise(r => setTimeout(r, 60)); } };
    await Promise.all([work(), work(), work(), work()]);
    document.documentElement.dataset.ready = '1';
  });
})();

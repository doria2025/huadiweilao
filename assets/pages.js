/* 页面脚本：每一下翻页时引擎会调 window.onStep(第几页, 第几下, 这页的 section)。
   这里只放所有页都要的东西（亮色页 / 大图页 logo / 标签滑块 / 桂冠）。某一页自己的脚本写在文件末尾，开头注释写清页号。 */
/* 神奇移动（Keynote 式）：翻到相邻页时，两页同名 data-mm 的东西从旧位置滑到新位置，其余内容淡出淡入，纸面不动 */
const MM = { i: -1, s: null, done: null };
function magic(i, s) {
  const old = MM.s, near = Math.abs(i - MM.i) === 1; if (old === s) return;
  if (MM.done) MM.done(); MM.i = i; MM.s = s; if (!old || !near) return;
  const inner = e => e.matches('[data-s]') ? e : e.querySelector('[data-s]') || e;
  const seen = e => { const t = inner(e); return (!t.matches('[data-s]') || t.classList.contains('on')) && (t === e && t.matches('[data-s]') || +getComputedStyle(e).opacity > .2); };
  const news = [...s.querySelectorAll('[data-mm]')], outer = news.filter(e => inner(e) !== e || !e.matches('[data-s]'));
  outer.forEach(e => e.classList.add('mmx'));
  const pairs = []; for (const o of old.querySelectorAll('[data-mm]')) { const n = news.find(e => e.dataset.mm === o.dataset.mm && !pairs.some(p => p[1] === e)); if (n && seen(o) && seen(n)) pairs.push([o, n]); }
  if (!pairs.length) { requestAnimationFrame(() => outer.forEach(e => e.classList.remove('mmx'))); return; }
  const from = pairs.map(([o]) => { const m = inner(o), im = o.querySelector('img'); return { r: m.getBoundingClientRect(), f: getComputedStyle(o).filter, p: getComputedStyle(o).opacity, a: im ? getComputedStyle(im).rotate : 'none' }; });
  const dk = old.querySelector('.dk'), dk0 = dk ? getComputedStyle(dk).opacity : 0;
  s.classList.add('mmin'); old.classList.add('mmout');
  pairs.forEach(([o, n]) => { o.classList.add('mmhide'); n.classList.add('mmx'); inner(n).classList.add('mmx'); });
  const ease = { duration: 1100, easing: 'cubic-bezier(.5,0,.1,1)' };
  const ndk = s.querySelector('.dk'); if (ndk) { const b = getComputedStyle(ndk).opacity; if (b !== dk0) ndk.animate({ opacity: [dk0, b] }, { duration: 900, easing: 'ease' }); }
  pairs.forEach(([o, n], k) => {
    const m = inner(n), a = from[k], b = m.getBoundingClientRect(), L = b.width / m.offsetWidth || 1, cs = getComputedStyle(n), im = n.querySelector('img');
    if (Math.abs(a.r.left - b.left) + Math.abs(a.r.top - b.top) + Math.abs(a.r.width - b.width) > 1.5)
      m.animate([{ transformOrigin: '0 0', transform: `translate(${(a.r.left - b.left) / L}px,${(a.r.top - b.top) / L}px) scale(${a.r.width / b.width},${a.r.height / b.height})` }, { transformOrigin: '0 0', transform: 'none' }], ease);
    if (a.f !== cs.filter) n.animate({ filter: [a.f, cs.filter] }, ease);
    if (n !== m && a.p !== cs.opacity) n.animate({ opacity: [a.p, cs.opacity] }, ease);
    if (im && a.a !== getComputedStyle(im).rotate) im.animate({ rotate: [a.a === 'none' ? '0deg' : a.a, getComputedStyle(im).rotate === 'none' ? '0deg' : getComputedStyle(im).rotate] }, ease);
  });
  const hf = s.querySelector('.hf'); if (hf && !pairs.some(p => p[1] === hf)) hf.animate({ transform: ['translateX(-1010px)', getComputedStyle(hf).transform] }, ease);   // 半边黑幕没有对应时，从左边推进来
  const t = setTimeout(() => MM.done && MM.done(), 880);
  MM.done = () => { clearTimeout(t); MM.done = null; s.classList.remove('mmin'); old.classList.remove('mmout'); pairs.forEach(([o]) => o.classList.remove('mmhide')); s.querySelectorAll('.mmx').forEach(e => e.classList.remove('mmx')); };
}
window.onStep = (i, step, s) => {
  if (s.closest('#stage')) magic(i, s);
  if (s.closest('#stage')) {
    const st = document.getElementById('stage'), hero = (s.dataset.hero || '').split(',').includes(String(step));
    st.dataset.theme = (s.dataset.dark || '').split(',').includes(String(step)) ? 'dark' : 'light';
    st.dataset.logo = hero ? 'bottom' : 'top';
  }
  s.querySelectorAll('.tabs').forEach(t => {            // 标签滑块按实际文字宽度滑过去
    const bs = t.querySelectorAll('b'), b = bs[Math.min(Math.max(step - 1, 0), bs.length - 1)], ind = t.querySelector('i');
    if (!b || !ind) return;
    ind.style.width = b.offsetWidth + 'px'; ind.style.transform = `translateX(${b.offsetLeft}px)`;
  });
};

// 桂冠：两侧叶片沿圆弧从下往上长（每片错 45ms，同一页里第 k 枚再晚 250ms）
document.querySelectorAll('.lr svg').forEach((svg, n) => {
  const box = svg.closest('.lr'), k = [...box.parentElement.querySelectorAll('.lr')].indexOf(box);
  const W = 270, H = 240, cx = W / 2, cy = 112, r = 108, N = 15, NS = 'http://www.w3.org/2000/svg', base = 300;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const t0 = 28, dt = 10, id = 'lrg' + n;
  const P = t => [cx - r * Math.sin(t * Math.PI / 180), cy + r * Math.cos(t * Math.PI / 180)];
  const [sx, sy] = P(t0), [ex, ey] = P(t0 + dt * (N - 1));
  svg.innerHTML = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--lr1)"/><stop offset=".55" style="stop-color:var(--lr2)"/><stop offset="1" style="stop-color:var(--lr3)"/></linearGradient></defs>
    <path class="lf" style="--ld:${base + k * 250}ms" d="M${sx} ${sy}A${r} ${r} 0 0 1 ${ex} ${ey}" fill="none" stroke="url(#${id})" stroke-width="2" stroke-linecap="round"/>
    <path class="lf" style="--ld:${base + k * 250}ms" d="M${W - sx} ${sy}A${r} ${r} 0 0 0 ${W - ex} ${ey}" fill="none" stroke="url(#${id})" stroke-width="2" stroke-linecap="round"/>`;
  for (let j = 0; j < N; j++) {
    const t = t0 + j * dt, [x, y] = P(t), tr = t * Math.PI / 180;
    const dir = Math.atan2(-Math.sin(tr), -Math.cos(tr)) * 180 / Math.PI, size = 1 - j / N * .45;
    for (const side of [-1, 1]) for (const off of [-1, 1]) {
      const ang = dir + off * 52, rad = ang * Math.PI / 180;
      let lx = x + Math.cos(rad) * 13 * size, ly = y + Math.sin(rad) * 13 * size, la = ang;
      if (side > 0) { lx = W - lx; la = 180 - ang; }
      const e = document.createElementNS(NS, 'ellipse');
      e.setAttribute('cx', lx.toFixed(1)); e.setAttribute('cy', ly.toFixed(1));
      e.setAttribute('rx', (16 * size).toFixed(1)); e.setAttribute('ry', (5.4 * size).toFixed(1));
      e.setAttribute('transform', `rotate(${la.toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)})`);
      e.setAttribute('fill', `url(#${id})`);
      const g = document.createElementNS(NS, 'g');      // 动画挂在外层，免得盖掉叶片自己的旋转
      g.setAttribute('class', 'lf'); g.style.setProperty('--ld', (base + k * 250 + j * 45) + 'ms');
      g.appendChild(e); svg.appendChild(g);
    }
  }
});

/* ---------- 各页自己的脚本写在下面（开头注释写页号） ---------- */

/* P76 青花碗：一段连续视频。进页转着停下（到 HOLD 秒停住），第 1 下接着升到碗口上方；往回翻停回 HOLD */
(() => {
  const v = document.querySelector('.c76 .bw video'); if (!v) return;
  const HOLD = 1.6; let want = 0, last = -1;
  const tick = () => { if (!want && v.currentTime >= HOLD - .012) { v.pause(); return; } if (!v.paused && !v.ended) requestAnimationFrame(tick); };
  const old = window.onStep;
  window.onStep = (i, step, s) => {
    if (old) old(i, step, s);
    if (!s.classList.contains('c76')) { v.pause(); last = -1; return; }
    if (s !== v.closest('.slide')) return;                 // 预览用的克隆页不管
    const back = last > step, fresh = last < 0; last = step; want = step >= 1;
    if (want) { if (fresh) v.currentTime = 99; else { if (v.currentTime < HOLD - .1) v.currentTime = HOLD; v.play().catch(() => {}); } }
    else if (back) { v.pause(); v.currentTime = HOLD; }
    else { v.currentTime = 0; v.play().then(() => requestAnimationFrame(tick)).catch(() => {}); }
  };
})();

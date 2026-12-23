(() => {
  const root = document.documentElement, $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  root.classList.add('js');

  // 1400pxより狭い画面ではデザイン比率のまま全体を縮小
  const fit = () => { root.style.zoom = 1; const w = root.clientWidth; root.style.zoom = w < 1400 ? w / 1400 : 1; };
  fit(); addEventListener('resize', fit);

  // 要素を p 番目の位置へ循環配置（端から端への移動はアニメなし）
  const place = (els, cur, min) => els.forEach((el, i) => {
    const n = els.length, p = ((i - cur - min) % n + n) % n + min, old = +el.dataset.p;
    el.classList.toggle('jump', el.dataset.p === undefined || Math.abs(p - old) > n / 2);
    el.dataset.p = p; el.style.setProperty('--p', p); el.classList.toggle('on', p === 0);
  });

  // c2 事業内容スライダー（自動・ドット・ドラッグ）
  const sl = document.querySelector('.c2_slider');
  if (sl) {
    const s = $$('.c2_slide', sl), dots = $$('.c2_dots button'); let cur = 0, t, x0 = null, dx = 0;
    const auto = () => { clearInterval(t); if (!reduce) t = setInterval(() => go(cur + 1), 2700) /* 静止1.5秒＋移動1.2秒 */; };
    const go = i => {
      cur = (i + s.length) % s.length; place(s, cur, 0);
      s.forEach((e, k) => { e.inert = k !== cur; });
      dots.forEach((d, k) => { d.classList.toggle('on', k === cur); d.setAttribute('aria-current', k === cur); });
    };
    dots.forEach((d, i) => d.addEventListener('click', () => { go(i); auto(); }));
    const shift = v => s.forEach(e => e.style.setProperty('--d', v + 'px'));
    sl.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; clearInterval(t); });
    addEventListener('pointermove', e => { if (x0 === null) return; dx = e.clientX - x0; if (Math.abs(dx) > 5) { sl.classList.add('drag'); shift(dx); } });
    const end = () => { if (x0 === null) return; x0 = null; sl.classList.remove('drag'); shift(0); if (Math.abs(dx) > 80) go(cur + (dx < 0 ? 1 : -1)); auto(); };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    sl.addEventListener('click', e => { if (Math.abs(dx) > 5) e.preventDefault(); });
    // ボタンを押しやすいよう、ボタン上だけ停止
    $$('.btn', sl).forEach(b => { b.addEventListener('mouseenter', () => clearInterval(t)); b.addEventListener('mouseleave', () => { if (x0 === null) auto(); }); });
    go(0); auto();
  }

  // MV キャッチコピー（画像の読み込み後に開始）
  const mc = document.querySelector('.mv_catch');
  if (mc) { const im = new Image(), run = () => mc.classList.add('go'); im.onload = im.onerror = run; im.src = getComputedStyle(mc.querySelector('span')).backgroundImage.slice(5, -2); }

  // c5 設備の横流れ（画面幅を埋めるため複製）
  const eq = document.querySelector('.c5_list');
  if (eq) {
    const o = [...eq.children];
    for (let k = 0; k < 3; k++) o.forEach(e => { const c = e.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.firstElementChild.tabIndex = -1; eq.append(c); });
  }

  // c7 写真の横流れ
  $$('.c7_row').forEach(r => { for (let k = 0; k < 2; k++) { const c = r.firstElementChild.cloneNode(true); c.setAttribute('aria-hidden', 'true'); r.append(c); } });

  // c8 お知らせの絞り込み
  const news = $$('.c8_list li'), f = $$('.c8_filter button');
  const filter = b => {
    let first = true;
    f.forEach(e => { e.classList.toggle('on', e === b); e.setAttribute('aria-pressed', e === b); });
    news.forEach(n => { n.hidden = b.dataset.cat !== 'ALL' && n.dataset.cat !== b.dataset.cat; n.classList.toggle('first', !n.hidden && first); if (!n.hidden) first = false; });
  };
  f.forEach(b => b.addEventListener('click', () => filter(b)));

  // スクロール表示・c4 数字のカウントアップ
  const count = el => {
    const n = +el.dataset.count, s = performance.now();
    el.style.minWidth = el.offsetWidth + 'px'; el.style.textAlign = 'right';
    const step = now => { const p = Math.min((now - s) / 1200, 1); el.textContent = Math.round(n * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    e.target.dataset.count && !reduce ? count(e.target) : e.target.classList.add('show');
  }), { threshold: .2 });
  $$('.fade,.c1_photos,[data-count]').forEach(e => io.observe(e));
})();

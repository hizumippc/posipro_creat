// ==========================================================================
// POSIPRO CREATE v3 の動き
// ページにその部品があるときだけ動く（ない部品は何もしない）
// ==========================================================================

// --------------------------------------------------------------------------
// ヘッダー：スクロールで背景をつける／下にスクロールしたら隠す
// --------------------------------------------------------------------------
(function () {
  const header = document.getElementById('header');
  if (!header) return;
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);
    header.classList.toggle('is-hidden', y > 400 && y > lastY && !document.body.classList.contains('is-nav-open'));
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 今いるページのメニューに印をつける
  const page = location.pathname.split('/').pop() || 'index.html';
  header.querySelectorAll('.gnav__link').forEach((a) => {
    if (a.getAttribute('href') === page) {
      a.classList.add('is-current');
      a.setAttribute('aria-current', 'page');
    }
  });
})();

// --------------------------------------------------------------------------
// ハンバーガーメニュー（スマホ）
// --------------------------------------------------------------------------
(function () {
  const hamburger = document.getElementById('hamburger');
  const gnav = document.getElementById('gnav');
  if (!hamburger || !gnav) return;
  const setOpen = (isOpen) => {
    gnav.classList.toggle('is-open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    hamburger.setAttribute('aria-label', isOpen ? 'メニューを閉じる' : 'メニューを開く');
    document.body.classList.toggle('is-nav-open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };
  hamburger.addEventListener('click', () => setOpen(!gnav.classList.contains('is-open')));
  // メニューの外（暗くなっているところ）を押しても閉じる
  const backdrop = document.createElement('div');
  backdrop.className = 'nav-backdrop';
  document.body.appendChild(backdrop);
  backdrop.addEventListener('click', () => setOpen(false));
  gnav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  window.addEventListener('resize', () => { if (window.innerWidth > 900) setOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
})();

// --------------------------------------------------------------------------
// 下層ページの大きな英字を1文字ずつ出す
// --------------------------------------------------------------------------
(function () {
  document.querySelectorAll('[data-split]').forEach((el) => {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    [...text].forEach((c, i) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = c === ' ' ? ' ' : c;
      s.style.animationDelay = `${0.1 + i * 0.05}s`;
      el.appendChild(s);
    });
  });
})();

// --------------------------------------------------------------------------
// TOP：重ねたカードがマウスに合わせて少し動く
// --------------------------------------------------------------------------
(function () {
  const stack = document.querySelector('[data-stack]');
  if (!stack || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cards = stack.querySelectorAll('.stack__card');
  window.addEventListener('mousemove', (e) => {
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;
    cards.forEach((card, i) => {
      const depth = (i + 1) * 8;
      card.style.setProperty('--mx', `${x * depth}px`);
      card.style.setProperty('--my', `${y * depth}px`);
    });
  });
})();

// --------------------------------------------------------------------------
// TOP：カードの中の画像を、1枚ずつ順番に切りかえる（約2秒ごとにどれかが変わる）
// --------------------------------------------------------------------------
(function () {
  const stack = document.querySelector('[data-stack]');
  if (!stack || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cards = [...stack.querySelectorAll('.stack__card')].filter((c) => c.querySelectorAll('img').length > 1);
  if (!cards.length) return;
  let turn = 0;
  setInterval(() => {
    const imgs = cards[turn % cards.length].querySelectorAll('img');
    const now = [...imgs].findIndex((img) => img.classList.contains('is-show'));
    imgs[now].classList.remove('is-show');
    imgs[(now + 1) % imgs.length].classList.add('is-show');
    turn++;
  }, 2200);
})();

// --------------------------------------------------------------------------
// 数字：運用日数を自動で数える＋画面に入ったら数字がカウントアップ
// ※ 数字の元は data/ig-data.js の IG_STATS
// --------------------------------------------------------------------------
(function () {
  if (typeof IG_STATS !== 'undefined') {
    const start = new Date(`${IG_STATS.startDate}T00:00:00`);
    const days = Math.max(1, Math.floor((Date.now() - start.getTime()) / 86400000) + 1);
    const values = {
      days,
      perWeek: IG_STATS.postsPerWeek,
      pages: IG_STATS.pagesPerPost,
      images: IG_STATS.totalImages,
      posted: IG_STATS.posted,
      asOf: IG_STATS.asOf.replace(/-/g, '.'),
    };
    document.querySelectorAll('[data-stat]').forEach((el) => {
      const v = values[el.dataset.stat];
      if (v === undefined) return;
      if (typeof v === 'number') el.dataset.count = v;
      el.textContent = v;
    });
  }

  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const to = Number(el.dataset.count);
      const t0 = performance.now();
      const dur = 1400;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      io.unobserve(el);
    });
  }, { threshold: 0.6 });
  counters.forEach((el) => { el.textContent = '0'; io.observe(el); });
})();

// --------------------------------------------------------------------------
// MARKETING：投稿画像を横に流す帯（data/ig-data.js の SNS_WALL を1段で右から左へ）
// 1投稿ぶん（表紙→2枚目→3枚目）は同じ段に左から順に並べる
// --------------------------------------------------------------------------
(function () {
  const strip = document.querySelector('[data-feed-strip]');
  if (!strip || typeof SNS_WALL === 'undefined') return;
  const ROWS = 1;
  for (let r = 0; r < ROWS; r++) {
    const row = document.createElement('div');
    row.className = 'feed-strip__row';
    const track = document.createElement('div');
    track.className = 'feed-strip__track';
    const list = SNS_WALL.filter((_, i) => i % ROWS === r).flat();
    track.style.setProperty('--dur', `${list.length * 4}s`);
    // 途切れずにループするよう2回入れる
    [...list, ...list].forEach((src, i) => {
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.loading = 'lazy';
      img.width = 400;
      img.height = 533;
      if (i >= list.length) img.setAttribute('aria-hidden', 'true');
      track.appendChild(img);
    });
    row.appendChild(track);
    strip.appendChild(row);
  }
})();

// --------------------------------------------------------------------------
// MARKETING：スマホ枠の中で投稿がめくれる（右の説明と連動）
// --------------------------------------------------------------------------
(function () {
  const phone = document.querySelector('[data-phone]');
  if (!phone) return;
  const slides = [...phone.querySelectorAll('.phone__slides img')];
  const dotsWrap = phone.querySelector('.phone__dots');
  const steps = [...document.querySelectorAll('[data-steps] li')];
  const dots = slides.map(() => dotsWrap.appendChild(document.createElement('span')));
  let current = 0;
  let timer;
  const show = (n) => {
    current = (n + slides.length) % slides.length;
    slides.forEach((s, i) => { s.style.transform = `translateX(${(i - current) * 100}%)`; });
    dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
    steps.forEach((s, i) => s.classList.toggle('is-active', i === current));
  };
  const play = () => {
    clearInterval(timer);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => show(current + 1), 5000);
  };
  steps.forEach((s, i) => {
    s.tabIndex = 0;
    const go = () => { show(i); play(); };
    s.addEventListener('click', go);
    s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  // ＜＞ボタンでもめくれる（押したら自動めくりの時間をリセット）
  phone.querySelector('[data-phone-prev]')?.addEventListener('click', () => { show(current - 1); play(); });
  phone.querySelector('[data-phone-next]')?.addEventListener('click', () => { show(current + 1); play(); });
  show(0);
  play();
})();

// --------------------------------------------------------------------------
// サムネイルを押すと大きい画像が切りかわる（事例・受注書類アプリ）
// --------------------------------------------------------------------------
(function () {
  document.querySelectorAll('[data-gallery]').forEach((g) => {
    const main = g.querySelector('[data-gallery-main]');
    const thumbs = g.querySelectorAll('[data-gallery-thumbs] img');
    thumbs.forEach((t) => {
      t.tabIndex = 0;
      const go = () => {
        main.src = t.src;
        main.alt = t.alt;
        thumbs.forEach((x) => x.classList.toggle('is-active', x === t));
      };
      t.addEventListener('click', go);
      t.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    });
  });
})();

// --------------------------------------------------------------------------
// DEVELOPMENT：ターミナル風の一行を打ちこむ
// --------------------------------------------------------------------------
(function () {
  const el = document.querySelector('[data-type]');
  if (!el) return;
  const text = el.dataset.type;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = text; return; }
  let i = 0;
  const tick = () => {
    el.textContent = text.slice(0, ++i);
    if (i < text.length) setTimeout(tick, 55);
  };
  setTimeout(tick, 900);
})();

// --------------------------------------------------------------------------
// DESIGN：作品カード・絞り込み・ポップアップ・拡大表示
// ※ 作品のデータは data/works-data.js（WORKS_DATA / WORKS_TAGS）
// --------------------------------------------------------------------------
(function () {
  const grid = document.getElementById('worksGrid');
  if (!grid || typeof WORKS_DATA === 'undefined') return;
  const pad2 = (n) => String(n).padStart(2, '0');
  const workImages = (w) => Array.from({ length: w.imageCount }, (_, i) => `images/works/${w.date}/${pad2(i + 1)}.jpg`);
  const WORKS = [...WORKS_DATA].sort((a, b) => (a.date < b.date ? 1 : -1));
  const filter = document.getElementById('worksFilter');
  let active = '';

  const cards = WORKS.map((work, index) => {
    const li = document.createElement('li');
    li.className = 'works__card reveal';
    li.tabIndex = 0;
    li.setAttribute('role', 'button');
    li.setAttribute('aria-label', `${work.title}の詳細を見る`);
    li.innerHTML = `<div class="works__card-media"><img src="${workImages(work)[0]}" alt="" loading="lazy"></div>
      <p class="works__card-title"></p><ul class="works__card-tags"></ul>`;
    li.querySelector('.works__card-title').textContent = work.title;
    const tags = li.querySelector('.works__card-tags');
    work.tags.forEach((t) => {
      const c = document.createElement('li');
      c.className = 'chip chip--line';
      c.textContent = t;
      tags.appendChild(c);
    });
    li.addEventListener('click', () => open(index));
    li.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(index); } });
    grid.appendChild(li);
    return li;
  });

  // 使われているタグだけボタンにする
  if (filter) {
    const used = WORKS_TAGS.filter((t) => WORKS.some((w) => w.tags.includes(t)));
    ['ALL', ...used].forEach((t, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'works-filter__btn' + (i === 0 ? ' is-active' : '');
      b.textContent = t;
      b.dataset.tag = i === 0 ? '' : t;
      filter.appendChild(b);
    });
    filter.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      active = b.dataset.tag;
      filter.querySelectorAll('button').forEach((x) => x.classList.toggle('is-active', x === b));
      cards.forEach((c, i) => { c.hidden = !!active && !WORKS[i].tags.includes(active); });
    });
  }

  const modal = document.getElementById('worksModal');
  if (!modal) return;
  const imgs = document.getElementById('worksModalImages');
  const tagsEl = document.getElementById('worksModalTags');
  const title = document.getElementById('worksModalTitle');
  const desc = document.getElementById('worksModalDesc');
  const close = document.getElementById('worksModalClose');
  let lastFocus = null;

  const linkify = (el, text) => {
    el.textContent = '';
    const re = /(https?:\/\/[^\s]+)/g;
    let last = 0;
    let m;
    while ((m = re.exec(text)) !== null) {
      el.appendChild(document.createTextNode(text.slice(last, m.index)));
      const a = document.createElement('a');
      a.href = m[0];
      a.textContent = m[0];
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      el.appendChild(a);
      last = m.index + m[0].length;
    }
    el.appendChild(document.createTextNode(text.slice(last)));
  };

  function open(index) {
    const w = WORKS[index];
    lastFocus = document.activeElement;
    imgs.textContent = '';
    workImages(w).forEach((src) => {
      const img = document.createElement('img');
      img.src = src;
      img.alt = w.title;
      imgs.appendChild(img);
    });
    tagsEl.textContent = '';
    w.tags.forEach((t) => {
      const li = document.createElement('li');
      li.className = 'chip';
      li.textContent = t;
      tagsEl.appendChild(li);
    });
    title.textContent = w.title;
    linkify(desc, w.description);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    close.focus();
  }
  const shut = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };
  document.getElementById('worksModalOverlay').addEventListener('click', shut);
  close.addEventListener('click', shut);

  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImage');
  const lbClose = () => { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); };
  imgs.addEventListener('click', (e) => {
    const img = e.target.closest('img');
    if (!img) return;
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
  });
  document.getElementById('lightboxOverlay').addEventListener('click', lbClose);
  document.getElementById('lightboxClose').addEventListener('click', lbClose);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (lb.classList.contains('is-open')) lbClose();
    else if (modal.classList.contains('is-open')) shut();
  });
})();

// --------------------------------------------------------------------------
// スクロールでふわっと出す（.reveal / .reveal-img）
// --------------------------------------------------------------------------
(function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('js-reveal');
  const io = new IntersectionObserver((entries) => {
    let delay = 0;
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.style.transitionDelay = `${delay}ms`;
      entry.target.classList.add('is-in');
      delay += 90;
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
  const watch = () => document.querySelectorAll('.reveal:not(.is-in), .reveal-img:not(.is-in)').forEach((el) => io.observe(el));
  watch();
  new MutationObserver(watch).observe(document.body, { childList: true, subtree: true });
})();

// --------------------------------------------------------------------------
// ABOUT：屋号の歩み（その場で止まって、スクロールでカードを1枚ずつめくる）
// ・ある位置を越えたら、1枚が一気にめくれる（途中では止まらない）
// ・下の年を押すと、そのカードがいちばん前に来る位置までスクロール
// --------------------------------------------------------------------------
(function () {
  const pin = document.querySelector('[data-story]');
  if (!pin || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cards = [...pin.querySelectorAll('.story__item')];
  const steps = [...pin.querySelectorAll('.story__progress button')];
  const last = cards.length - 1;
  document.documentElement.classList.add('is-deck');
  cards.forEach((card, i) => { card.style.zIndex = cards.length - i; });
  let current = -1;
  const show = (now) => {
    if (now === current) return;
    current = now;
    cards.forEach((card, i) => {
      card.classList.toggle('is-flipped', i < now);
      const d = Math.max(i - now, 0); // 下で待っているカードは、少し小さく少し下にずらして重ねる
      card.style.setProperty('--d', d);
    });
    steps.forEach((s, i) => { s.classList.toggle('is-current', i === now); s.setAttribute('aria-current', i === now ? 'step' : 'false'); });
  };
  const room = () => pin.offsetHeight - window.innerHeight;
  let ticking = false;
  const update = () => {
    ticking = false;
    const done = Math.min(Math.max(-pin.getBoundingClientRect().top / room(), 0), 1);
    // 区切りの真ん中を越えたら次のカードへ
    show(Math.min(Math.round(done * last), last));
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  steps.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      const top = pin.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + room() * (i / last), behavior: 'smooth' });
    });
  });
  update();
})();

// --------------------------------------------------------------------------
// フッターの年
// --------------------------------------------------------------------------
document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

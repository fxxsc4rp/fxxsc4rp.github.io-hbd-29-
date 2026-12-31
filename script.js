(function () {
  const STORAGE_WISHES = 'leap_bday_wishes_en_v1';
  const STORAGE_THEME = 'leap_bday_theme_en_v1';
  const STORAGE_COUPONS = 'leap_bday_coupons_en_v1';

  function loadStore(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveStore(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      // ignore storage errors
    }
  }

  // ---------- toast ----------
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // ---------- floating svg sparkles ----------
  function buildSparkles() {
    const wrap = document.getElementById('bgSparkles');
    if (!wrap) return;
    wrap.innerHTML = '';
    const palette = ['#f9a8d4', '#fde68a', '#bae6fd', '#bbf7d0', '#fbcfe8'];
    for (let i = 0; i < 14; i++) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const size = 14 + Math.random() * 14;
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('width', String(size));
      svg.setAttribute('height', String(size));
      svg.classList.add('sparkle-svg');
      svg.style.left = Math.random() * 96 + 'vw';
      svg.style.top = Math.random() * 94 + 'vh';
      svg.style.color = palette[i % palette.length];
      svg.style.animationDuration = 5 + Math.random() * 5 + 's';
      svg.style.animationDelay = -Math.random() * 6 + 's';
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('fill', 'currentColor');
      path.setAttribute('d', 'M12 2l2.4 6.1L20.5 10.5l-6.1 2.4L12 19l-2.4-6.1L3.5 10.5l6.1-2.4z');
      svg.appendChild(path);
      wrap.appendChild(svg);
    }
  }

  // ---------- confetti ----------
  function popConfetti(count = 95) {
    if (typeof confetti !== 'function') return;
    confetti({
      particleCount: count,
      spread: 78,
      origin: { y: 0.62 },
      colors: ['#f472b6', '#fbcfe8', '#fde68a', '#bae6fd', '#bbf7d0', '#ffffff']
    });
  }

  // ---------- slides ----------
  const slides = Array.from(document.querySelectorAll('.slide'));
  const dotBtns = Array.from(document.querySelectorAll('.dot-btn'));
  let currentSlide = 0;

  function goToSlide(idx) {
    if (idx < 0 || idx >= slides.length) return;
    currentSlide = idx;
    slides.forEach((s, i) => s.classList.toggle('active', i === idx));
    dotBtns.forEach((d, i) => d.classList.toggle('active', i === idx));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('[data-goto]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = Number(btn.getAttribute('data-goto'));
      goToSlide(target);
      if (target === 2) popConfetti(105);
    });
  });

  // ---------- theme switcher ----------
  const themeBtns = Array.from(document.querySelectorAll('[data-theme-set]'));
  function applyTheme(t) {
    const valid = ['milk', 'peach', 'sakura'].includes(t) ? t : 'milk';
    document.body.setAttribute('data-theme', valid);
    themeBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-theme-set') === valid));
    saveStore(STORAGE_THEME, valid);
  }
  themeBtns.forEach((b) => {
    b.addEventListener('click', () => applyTheme(b.getAttribute('data-theme-set')));
  });
  applyTheme(loadStore(STORAGE_THEME, 'milk'));

  // ---------- music (assets/happy_birthday.mp3) ----------
  const bgMusic = document.getElementById('bgMusic');
  const musicToggle = document.getElementById('musicToggle');
  const musicLabel = document.getElementById('musicLabel');
  let musicOn = false;

  function setMusicUi(on) {
    musicOn = on;
    musicToggle.classList.toggle('playing', on);
    musicLabel.textContent = on ? 'music on' : 'music off';
  }

  function tryPlayMusic() {
    if (!bgMusic) return;
    bgMusic.volume = 0.55;
    bgMusic.play()
      .then(() => setMusicUi(true))
      .catch(() => {
        setMusicUi(false);
        showToast('put happy_birthday.mp3 inside assets/ to play music');
      });
  }

  musicToggle.addEventListener('click', () => {
    if (!musicOn) {
      tryPlayMusic();
    } else {
      bgMusic.pause();
      setMusicUi(false);
    }
  });

  // ---------- slide 1 buttons ----------
  const yesBtn = document.getElementById('yesBtn');
  const noBtn = document.getElementById('noBtn');
  const noReply = document.getElementById('noReply');
  const noMessages = [
    'nah try again, u gotta open it',
    'bro pls just click yes',
    'ok fine i’m shrinking this button now',
    'no escaping ur bday gift lol'
  ];
  let noClicks = 0;

  yesBtn.addEventListener('click', () => {
    goToSlide(1);
    popConfetti(90);
    tryPlayMusic();
  });

  noBtn.addEventListener('click', () => {
    noReply.textContent = noMessages[noClicks % noMessages.length];
    noClicks += 1;
    const scale = Math.max(0.68, 1 - noClicks * 0.08);
    noBtn.style.transform = `scale(${scale})`;
  });

  // ---------- slide 2 gift box & candles ----------
  const giftBoxBtn = document.getElementById('giftBoxBtn');
  const giftClosedView = document.getElementById('giftClosedView');
  const cakeView = document.getElementById('cakeView');
  const candleBtns = Array.from(document.querySelectorAll('.candle-item'));
  const candleStatus = document.getElementById('candleStatus');
  const wishUnlocked = document.getElementById('wishUnlocked');
  let lit = [true, true, true, true, true];

  giftBoxBtn.addEventListener('click', () => {
    giftClosedView.classList.add('hidden');
    cakeView.classList.remove('hidden');
    popConfetti(110);
    showToast('make a wish & blow the candles');
  });

  function spawnSmoke(btn) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.classList.add('smoke-svg');
    const c1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c1.setAttribute('cx', '12');
    c1.setAttribute('cy', '14');
    c1.setAttribute('r', '5');
    c1.setAttribute('fill', '#cbd5e1');
    const c2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c2.setAttribute('cx', '9');
    c2.setAttribute('cy', '9');
    c2.setAttribute('r', '3.5');
    c2.setAttribute('fill', '#e2e8f0');
    svg.appendChild(c1);
    svg.appendChild(c2);
    btn.appendChild(svg);
    setTimeout(() => svg.remove(), 920);
  }

  function renderCandles() {
    const left = lit.filter(Boolean).length;
    candleBtns.forEach((b, i) => b.classList.toggle('out', !lit[i]));
    if (left > 0) {
      candleStatus.textContent = `${left} candle${left === 1 ? '' : 's'} still lit`;
      wishUnlocked.classList.add('hidden');
    } else {
      candleStatus.textContent = 'all candles blown out!';
      wishUnlocked.classList.remove('hidden');
    }
  }

  candleBtns.forEach((b, i) => {
    b.addEventListener('click', () => {
      if (!lit[i]) return;
      lit[i] = false;
      spawnSmoke(b);
      renderCandles();
      if (lit.every((v) => !v)) {
        popConfetti(140);
        showToast('happy bday fr!!');
      }
    });
  });

  document.getElementById('blowAllBtn').addEventListener('click', () => {
    if (!lit.some(Boolean)) {
      showToast('already out — tap relight to go again');
      return;
    }
    candleBtns.forEach((b, i) => {
      if (lit[i]) {
        lit[i] = false;
        spawnSmoke(b);
      }
    });
    renderCandles();
    popConfetti(140);
    showToast('happy bday fr!!');
  });

  document.getElementById('relightBtn').addEventListener('click', () => {
    lit = [true, true, true, true, true];
    renderCandles();
    showToast('candles relit — wish again');
  });

  document.getElementById('popConfettiBtn').addEventListener('click', () => {
    popConfetti(120);
  });

  // ---------- slide 4 coupons (with svg icons) ----------
  const couponIcons = {
    rest: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    snack: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M12 7v4"/><path d="M12 3c1 1 1.5 2 0 3-1.5-1-1-2 0-3z"/></svg>',
    hype: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 21s-7-4.5-9.2-9C1.1 8.4 3.4 5 7 5c2 0 3.7 1.1 5 2.8C13.3 6.1 15 5 17 5c3.6 0 5.9 3.4 4.2 7-2.2 4.5-9.2 9-9.2 9z"/></svg>',
    luck: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6z"/></svg>'
  };

  const coupons = [
    {
      id: 'rest',
      title: 'guilt-free rest pass',
      desc: 'u owe nobody productivity today. chill, nap, doomscroll, zero guilt fr.'
    },
    {
      id: 'snack',
      title: 'sweet treat quota',
      desc: 'go grab ur fave snack or drink on feb 28. u deserve a lil bday treat.'
    },
    {
      id: 'hype',
      title: 'annual hype note',
      desc: 'u survived another tough yr & kept going. lowkey proud of u sm.'
    },
    {
      id: 'luck',
      title: 'secret luck ticket',
      desc: 'manifesting soft days, random wins & real friends who actually check in.'
    }
  ];

  let openCoupons = loadStore(STORAGE_COUPONS, []);
  if (!Array.isArray(openCoupons)) openCoupons = [];

  function renderCoupons() {
    const grid = document.getElementById('couponsGrid');
    const countEl = document.getElementById('couponCount');
    if (!grid || !countEl) return;
    countEl.textContent = `${openCoupons.length} / ${coupons.length}`;
    grid.innerHTML = '';

    coupons.forEach((c) => {
      const isOpen = openCoupons.includes(c.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'coupon-card' + (isOpen ? ' open' : '');

      if (isOpen) {
        btn.innerHTML = `
          <div style="color:var(--accent-deep); margin-bottom:4px;">${couponIcons[c.id]}</div>
          <p class="coupon-title">${c.title}</p>
          <p class="coupon-desc">${c.desc}</p>
        `;
      } else {
        btn.innerHTML = `
          <div class="coupon-closed">
            <span style="color:var(--accent);">${couponIcons.luck}</span>
            <p class="coupon-title">${c.title}</p>
            <span class="coupon-desc" style="margin:0;">tap to unwrap</span>
          </div>
        `;
      }

      btn.addEventListener('click', () => {
        if (!openCoupons.includes(c.id)) {
          openCoupons.push(c.id);
          saveStore(STORAGE_COUPONS, openCoupons);
          popConfetti(40);
          renderCoupons();
        }
      });
      grid.appendChild(btn);
    });
  }
  renderCoupons();

  // ---------- slide 5 countdowns ----------
  function formatCountdown(targetMs) {
    const diff = targetMs - Date.now();
    if (diff <= 0) return 'it’s ur day!!';
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
  }

  function tickCountdowns() {
    const c27 = document.getElementById('cd2027');
    const c28 = document.getElementById('cd2028');
    if (c27) c27.textContent = formatCountdown(new Date('2027-02-28T00:00:00+07:00').getTime());
    if (c28) c28.textContent = formatCountdown(new Date('2028-02-29T00:00:00+07:00').getTime());
  }
  tickCountdowns();
  setInterval(tickCountdowns, 1000);

  // ---------- slide 5 wish jar ----------
  let wishes = loadStore(STORAGE_WISHES, []);
  if (!Array.isArray(wishes)) wishes = [];

  function renderWishes() {
    const list = document.getElementById('wishList');
    const empty = document.getElementById('wishEmpty');
    if (!list || !empty) return;
    list.innerHTML = '';
    if (wishes.length === 0) {
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');
    wishes.forEach((w) => {
      const row = document.createElement('div');
      row.className = 'wish-item';

      const left = document.createElement('div');
      left.className = 'wish-item-left';
      left.innerHTML = '<span style="color:var(--accent-deep); margin-top:2px; flex-shrink:0;"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6z"/></svg></span>';

      const textBox = document.createElement('div');
      textBox.style.minWidth = '0';
      const p = document.createElement('p');
      p.className = 'wish-text';
      p.textContent = w.text;
      const dt = document.createElement('span');
      dt.className = 'wish-date';
      dt.textContent = w.date;
      textBox.appendChild(p);
      textBox.appendChild(dt);
      left.appendChild(textBox);

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'wish-del';
      del.setAttribute('aria-label', 'delete wish');
      del.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';
      del.addEventListener('click', () => {
        wishes = wishes.filter((x) => x.id !== w.id);
        saveStore(STORAGE_WISHES, wishes);
        renderWishes();
      });

      row.appendChild(left);
      row.appendChild(del);
      list.appendChild(row);
    });
  }

  document.getElementById('wishForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('wishInput');
    const txt = input.value.trim();
    if (!txt) {
      showToast('type a lil wish first');
      return;
    }
    const dateStr = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).toLowerCase();
    wishes.unshift({
      id: Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      text: txt,
      date: dateStr
    });
    saveStore(STORAGE_WISHES, wishes);
    input.value = '';
    renderWishes();
    showToast('wish saved in the jar');
  });

  renderWishes();
  buildSparkles();
})();

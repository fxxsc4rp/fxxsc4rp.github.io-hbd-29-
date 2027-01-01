(function () {
  const pixelWin = document.getElementById('pixelWin');
  const scenes = Array.from(document.querySelectorAll('.scene'));
  function showScene(i) {
    scenes.forEach((s, idx) => s.classList.toggle('active', idx === i));
    if (pixelWin) pixelWin.classList.toggle('win-wide', i === 4);
    if (i === 1) startDialogue(0);
    if (i === 4) startLetterTyping();
  }

  function boom(n = 90) {
    if (typeof confetti !== 'function') return;
    const isBlue = document.body.getAttribute('data-pixel-theme') === 'blue';
    confetti({
      particleCount: n,
      spread: 75,
      origin: { y: 0.62 },
      colors: isBlue
        ? ['#3b82f6', '#93c5fd', '#dbeafe', '#fde68a', '#ffffff']
        : ['#ec4899', '#f9a8d4', '#fbcfe8', '#fde68a', '#ffffff']
    });
  }

  // Theme toggle
  document.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.getAttribute('data-set-theme');
      document.body.setAttribute('data-pixel-theme', t);
      document.querySelectorAll('[data-set-theme]').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  // Music toggle
  const bgMusic = document.getElementById('bgMusic');
  const musicBtn = document.getElementById('musicBtn');
  let musicOn = false;

  function updateMusicUi(on) {
    musicOn = on;
    musicBtn.classList.toggle('playing', on);
    musicBtn.textContent = on ? 'music on' : 'music off';
  }

  function tryPlayMusic() {
    if (!bgMusic) return;
    bgMusic.volume = 0.55;
    bgMusic.play()
      .then(() => updateMusicUi(true))
      .catch(() => updateMusicUi(false));
  }

  musicBtn.addEventListener('click', () => {
    if (!musicOn) {
      tryPlayMusic();
    } else {
      bgMusic.pause();
      updateMusicUi(false);
    }
  });

  document.getElementById('startBtn').addEventListener('click', () => {
    boom(70);
    tryPlayMusic();
    showScene(1);
  });

  document.querySelectorAll('[data-go]').forEach((b) => {
    b.addEventListener('click', () => {
      const idx = Number(b.getAttribute('data-go'));
      showScene(idx);
      if (idx === 3) boom(100);
    });
  });

  // Dialogue typewriter
  const lines = [
    'i got a lil surprise for u. wanna see it?',
    'no feb 29 this yr? nah we’re still celebrating u',
    'thanks for being with me this whole time, even if it hasn’t been that long',
    'i really like being around u, ur voice, ur smile, how bright u are',
    'ready to open ur gift? tap below!'
  ];
  let dIdx = 0;
  let dTimer = null;
  const dialogText = document.getElementById('dialogText');
  const dialogStep = document.getElementById('dialogStep');
  const dialogNextBtn = document.getElementById('dialogNextBtn');

  function startDialogue(idx) {
    dIdx = idx;
    if (dTimer) clearInterval(dTimer);
    const msg = lines[dIdx];
    dialogStep.textContent = `${dIdx + 1} / ${lines.length}`;
    dialogNextBtn.textContent = dIdx === lines.length - 1 ? 'open gift ▸' : 'next ▸';
    dialogText.textContent = '';
    let pos = 0;
    dTimer = setInterval(() => {
      dialogText.textContent += msg[pos];
      pos++;
      if (pos >= msg.length) clearInterval(dTimer);
    }, 26);
  }

  function advanceDialogue() {
    const msg = lines[dIdx];
    if (dialogText.textContent.length < msg.length) {
      clearInterval(dTimer);
      dialogText.textContent = msg;
      return;
    }
    if (dIdx < lines.length - 1) {
      startDialogue(dIdx + 1);
    } else {
      boom(90);
      showScene(2);
    }
  }
  dialogNextBtn.addEventListener('click', advanceDialogue);

  // Gift box -> cake
  document.getElementById('openBoxBtn').addEventListener('click', () => {
    document.getElementById('boxStage').classList.add('hidden');
    document.getElementById('cakeStage').classList.remove('hidden');
    boom(110);
  });
  document.getElementById('cakeBtn').addEventListener('click', () => boom(120));
  document.getElementById('wishPopBtn').addEventListener('click', () => boom(120));
  document.getElementById('moreConfetti').addEventListener('click', () => boom(120));

  // Letter typewriter
  const fullLetter = [
    'happy early bday',
    'thanks for being with me this whole time',
    'even if it hasn’t been that long',
    '',
    'i really like being around u',
    'i like everything about u',
    'ur voice, ur smile, how bright u are',
    'ur good in ur own way',
    'u don’t need to compare urself to anyone',
    '',
    'ngl being born on feb 29 is pretty rare',
    'so even if the calendar skips ur day this yr',
    'that doesn’t mean u get skipped too',
    '',
    'u made it thru another whole year',
    'im glad ur still here',
    'hope 2027 is softer on u',
    '',
    'happy bday'
  ].join('\n');

  let lTimer = null;
  const letterPaper = document.getElementById('letterPaper');
  function startLetterTyping() {
    if (lTimer) clearInterval(lTimer);
    letterPaper.textContent = '';
    letterPaper.scrollTop = 0;
    let i = 0;
    lTimer = setInterval(() => {
      letterPaper.textContent += fullLetter[i];
      letterPaper.scrollTop = letterPaper.scrollHeight;
      i++;
      if (i >= fullLetter.length) clearInterval(lTimer);
    }, 18);
  }
  document.getElementById('skipTypeBtn').addEventListener('click', () => {
    if (lTimer) clearInterval(lTimer);
    letterPaper.textContent = fullLetter;
    letterPaper.scrollTop = 0;
  });

  // Coupons
  const coupons = [
    ['rest', 'guilt-free rest pass', 'u don’t owe anyone productivity today. chill, nap, scroll, zero guilt'],
    ['treat', 'sweet treat quota', 'go get ur favorite snack or drink on the 28th. u deserve a lil treat'],
    ['hype', 'annual hype note', 'u made it thru another tough year. kept going anyway. lowkey proud of u'],
    ['luck', 'secret luck ticket', 'hoping for soft days, random little wins, and friends who actually check in']
  ];
  let opened = [];
  const cg = document.getElementById('couponsGrid');
  function renderCoupons() {
    cg.innerHTML = '';
    coupons.forEach(([id, title, desc]) => {
      const isOpen = opened.includes(id);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'coupon' + (isOpen ? ' open' : '');
      b.innerHTML = isOpen
        ? `<b>${title}</b><small>${desc}</small>`
        : `<b>${title}</b><small>tap to unwrap</small>`;
      b.addEventListener('click', () => {
        if (!opened.includes(id)) {
          opened.push(id);
          boom(40);
          renderCoupons();
        }
      });
      cg.appendChild(b);
    });
  }
  renderCoupons();

  // Countdowns
  function fmt(ms) {
    const diff = ms - Date.now();
    if (diff <= 0) return 'its ur day!!';
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
  }
  function tick() {
    document.getElementById('cd27').textContent = fmt(new Date('2027-02-28T00:00:00+07:00').getTime());
    document.getElementById('cd28').textContent = fmt(new Date('2028-02-29T00:00:00+07:00').getTime());
  }
  tick();
  setInterval(tick, 1000);

  // Wish jar
  const WKEY = 'pixel_bday_wishes_v1';
  let wishes = [];
  try { wishes = JSON.parse(localStorage.getItem(WKEY) || '[]'); } catch (e) { wishes = []; }
  function saveWishes() { try { localStorage.setItem(WKEY, JSON.stringify(wishes)); } catch (e) {} }
  function renderWishes() {
    const list = document.getElementById('wishList');
    const empty = document.getElementById('wishEmpty');
    list.innerHTML = '';
    if (!wishes.length) { empty.classList.remove('hidden'); return; }
    empty.classList.add('hidden');
    wishes.forEach((w, idx) => {
      const row = document.createElement('div');
      row.className = 'wish-item';
      const sp = document.createElement('span');
      sp.textContent = w;
      const del = document.createElement('button');
      del.type = 'button';
      del.textContent = 'x';
      del.style.cssText = 'border:none;background:transparent;cursor:pointer;font-weight:700;color:inherit;';
      del.addEventListener('click', () => {
        wishes.splice(idx, 1);
        saveWishes();
        renderWishes();
      });
      row.appendChild(sp);
      row.appendChild(del);
      list.appendChild(row);
    });
  }
  document.getElementById('wishForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = document.getElementById('wishInput');
    const v = inp.value.trim();
    if (!v) return;
    wishes.unshift(v);
    saveWishes();
    inp.value = '';
    renderWishes();
    boom(45);
  });
  renderWishes();
})();
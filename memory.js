// Memory Match — Crisp SVG Icon Pair Matching

const ICONS = [
  { name: 'Star', col: '#fbbf24', svg: '<polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3" fill="currentColor"/>' },
  { name: 'Heart', col: '#fb7185', svg: '<path d="M12 21s-7.5-4.6-9.5-9.2C.9 8 3.2 4 7 4c2.1 0 3.9 1.2 5 2.8C13.1 5.2 14.9 4 17 4c3.8 0 6.1 4 4.5 7.8C19.5 16.4 12 21 12 21z" fill="currentColor"/>' },
  { name: 'Bolt', col: '#38bdf8', svg: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10" fill="currentColor"/>' },
  { name: 'Leaf', col: '#34d399', svg: '<path d="M12 2C7 5 4 10 5 15c1 4 4 7 7 7s6-3 7-7c1-5-2-10-7-13z" fill="currentColor" opacity="0.9"/><path d="M12 6v14" stroke="#0d1219" stroke-width="2" stroke-linecap="round"/>' },
  { name: 'Moon', col: '#a78bfa', svg: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z" fill="currentColor"/>' },
  { name: 'Crown', col: '#fb923c', svg: '<path d="M3 18l3-10 6 5 6-5 3 10H3z" fill="currentColor"/><rect x="3" y="19" width="18" height="2.2" rx="1" fill="currentColor"/>' },
  { name: 'Hexagon', col: '#2dd4bf', svg: '<polygon points="12 2 21 7 21 17 12 22 3 17 3 7" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/>' },
  { name: 'Target', col: '#f472b6', svg: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>' },
  { name: 'Diamond', col: '#60a5fa', svg: '<polygon points="12 2 22 12 12 22 2 12" fill="currentColor"/>' },
  { name: 'Sun', col: '#facc15', svg: '<circle cx="12" cy="12" r="5" fill="currentColor"/><g stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></g>' },
  { name: 'Triangle', col: '#4ade80', svg: '<polygon points="12 3 22 20 2 20" fill="currentColor"/>' },
  { name: 'Square', col: '#c084fc', svg: '<rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="8.5" y="8.5" width="7" height="7" rx="1.5" fill="currentColor"/>' },
];

const SIZES = {
  easy: { cols: 4, rows: 3, pairs: 6, label: '4×3' },
  classic: { cols: 4, rows: 4, pairs: 8, label: '4×4' },
  pro: { cols: 6, rows: 4, pairs: 12, label: '6×4' },
};

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const memoryGame = {
  id: 'memory',
  name: 'Memory Match',
  category: 'puzzle',
  accent: '#60a5fa',
  desc: 'Flip crisp geometric cards, chain matches, and clear the board in the fewest moves.',
  controlsHint: 'Click or tap cards to reveal matching pairs',
  bestLabel: 'Best (4×4)',
  bestMode: 'min',
  formatBest: (v) => (v == null ? '—' : `${v} moves`),
  rulesHtml: `
    <p>Uncover matching pairs of geometric icons with as few moves as possible.</p>
    <ul>
      <li><strong>Board Sizes:</strong> Choose <strong>4×3</strong> (Easy), <strong>4×4</strong> (Classic), or <strong>6×4</strong> (Pro).</li>
      <li><strong>Best Record:</strong> Saved for the fewest moves on the <strong>4×4 Classic</strong> board.</li>
      <li><strong>Focus:</strong> Only two cards stay face-up at a time—memorize positions as you flip!</li>
    </ul>
  `,
  thumbnailSvg: `
    <svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="180" fill="#101520"/>
      <g transform="translate(64, 24)">
        <rect x="0" y="0" width="54" height="60" rx="10" fill="#1e293b" stroke="#334155" stroke-width="2"/>
        <text x="27" y="38" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="24" fill="#64748b">?</text>
        <rect x="69" y="0" width="54" height="60" rx="10" fill="#1e3a5f" stroke="#60a5fa" stroke-width="2"/>
        <polygon points="96,15 101,25 112,26 104,34 106,45 96,40 86,45 88,34 80,26 91,25" fill="#fbbf24"/>
        <rect x="138" y="0" width="54" height="60" rx="10" fill="#1e293b" stroke="#334155" stroke-width="2"/>
        <text x="165" y="38" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="24" fill="#64748b">?</text>
        <rect x="0" y="72" width="54" height="60" rx="10" fill="#1e3a5f" stroke="#60a5fa" stroke-width="2"/>
        <polygon points="27,87 32,97 43,98 35,106 37,117 27,112 17,117 19,106 11,98 22,97" fill="#fbbf24"/>
        <rect x="69" y="72" width="54" height="60" rx="10" fill="#1e293b" stroke="#334155" stroke-width="2"/>
        <text x="96" y="110" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="24" fill="#64748b">?</text>
        <rect x="138" y="72" width="54" height="60" rx="10" fill="#1e3342" stroke="#2dd4bf" stroke-width="2"/>
        <polygon points="165,86 181,102 165,118 149,102" fill="#2dd4bf"/>
      </g>
    </svg>
  `,

  mount(container, api) {
    let mode = 'classic';
    let deck = [];
    let first = null;
    let second = null;
    let lock = false;
    let moves = 0;
    let matched = 0;
    let seconds = 0;
    let timerId = null;
    let flipTimeout = null;
    let started = false;

    container.innerHTML = `
      <div class="game-toolbar">
        <div class="seg-group" role="group" aria-label="Board size">
          <button type="button" class="seg-btn" data-size="easy">4×3</button>
          <button type="button" class="seg-btn active" data-size="classic">4×4</button>
          <button type="button" class="seg-btn" data-size="pro">6×4</button>
        </div>
      </div>
      <div style="position:relative; width:100%; display:flex; justify-content:center;">
        <div class="mem-grid" id="mem-grid" role="grid" aria-label="Memory Match board"></div>
        <div class="game-overlay" id="mem-overlay" hidden style="border-radius:16px;">
          <h3 class="overlay-title" id="mem-ov-title">Board Cleared!</h3>
          <div class="overlay-score" id="mem-ov-score">0 moves</div>
          <p class="overlay-sub" id="mem-ov-sub"></p>
          <div class="overlay-actions">
            <button type="button" class="btn btn-primary" id="mem-again">Play Again</button>
          </div>
        </div>
      </div>
    `;

    const gridEl = container.querySelector('#mem-grid');
    const overlay = container.querySelector('#mem-overlay');
    const ovTitle = container.querySelector('#mem-ov-title');
    const ovScore = container.querySelector('#mem-ov-score');
    const ovSub = container.querySelector('#mem-ov-sub');
    const againBtn = container.querySelector('#mem-again');

    function formatTime(s) {
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${m}:${String(r).padStart(2, '0')}`;
    }

    function updateHud() {
      const cfg = SIZES[mode];
      api.setHud([
        { label: 'Moves', value: moves },
        { label: 'Pairs', value: `${matched}/${cfg.pairs}` },
        { label: 'Time', value: formatTime(seconds) },
        { label: 'Best 4×4', value: api.getBest() ?? '—' },
      ]);
    }

    function stopTimers() {
      if (timerId) { clearInterval(timerId); timerId = null; }
      if (flipTimeout) { clearTimeout(flipTimeout); flipTimeout = null; }
    }

    function startTimer() {
      if (timerId) return;
      timerId = setInterval(() => {
        seconds += 1;
        updateHud();
      }, 1000);
    }

    function handleFlip(btn, idx) {
      if (lock || btn.classList.contains('flipped') || btn.classList.contains('matched')) return;
      if (!started) {
        started = true;
        startTimer();
      }

      api.sfx.flip();
      btn.classList.add('flipped');
      btn.setAttribute('aria-label', `Card ${idx + 1}, ${ICONS[deck[idx]].name}`);

      if (first == null) {
        first = { btn, idx };
        return;
      }

      second = { btn, idx };
      moves += 1;
      lock = true;

      if (deck[first.idx] === deck[second.idx]) {
        const iconName = ICONS[deck[first.idx]].name;
        first.btn.classList.add('matched');
        second.btn.classList.add('matched');
        first.btn.setAttribute('aria-label', `Card ${first.idx + 1}, matched ${iconName}`);
        second.btn.setAttribute('aria-label', `Card ${second.idx + 1}, matched ${iconName}`);
        matched += 1;
        api.sfx.match();
        first = null;
        second = null;
        lock = false;
        updateHud();

        const cfg = SIZES[mode];
        if (matched === cfg.pairs) {
          stopTimers();
          api.sfx.win();
          let isRecord = false;
          if (mode === 'classic') {
            isRecord = api.saveBest(moves, 'min');
            if (isRecord) api.toast(`New 4×4 record: ${moves} moves!`);
          }
          ovTitle.textContent = isRecord ? 'New Record!' : 'All Pairs Matched!';
          ovScore.textContent = `${moves} moves`;
          ovSub.textContent = `Completed ${cfg.label} in ${formatTime(seconds)}.`;
          overlay.hidden = false;
          updateHud();
        }
      } else {
        updateHud();
        flipTimeout = setTimeout(() => {
          first.btn.classList.remove('flipped');
          second.btn.classList.remove('flipped');
          first.btn.setAttribute('aria-label', `Card ${first.idx + 1}, hidden`);
          second.btn.setAttribute('aria-label', `Card ${second.idx + 1}, hidden`);
          first = null;
          second = null;
          lock = false;
        }, 620);
      }
    }

    function buildBoard() {
      stopTimers();
      const cfg = SIZES[mode];
      const chosen = ICONS.slice(0, cfg.pairs).map((_, i) => i);
      deck = shuffle([...chosen, ...chosen]);
      first = null;
      second = null;
      lock = false;
      moves = 0;
      matched = 0;
      seconds = 0;
      started = false;
      overlay.hidden = true;

      gridEl.style.gridTemplateColumns = `repeat(${cfg.cols}, minmax(0, 1fr))`;
      gridEl.style.width = mode === 'pro' ? 'min(600px, 100%)' : 'min(460px, 100%)';
      gridEl.innerHTML = '';

      deck.forEach((iconIdx, i) => {
        const icon = ICONS[iconIdx];
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'mem-card';
        card.style.setProperty('--card-col', icon.col);
        card.setAttribute('aria-label', `Card ${i + 1}, hidden`);
        card.innerHTML = `
          <span class="mem-face mem-front" aria-hidden="true">?</span>
          <span class="mem-face mem-back" aria-hidden="true">
            <svg viewBox="0 0 24 24" aria-hidden="true">${icon.svg}</svg>
          </span>
        `;
        card.addEventListener('click', () => handleFlip(card, i));
        gridEl.appendChild(card);
      });

      api.recordPlay();
      updateHud();
    }

    container.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        mode = btn.dataset.size;
        api.sfx.click();
        buildBoard();
      });
    });

    againBtn.addEventListener('click', () => {
      api.sfx.click();
      buildBoard();
    });

    buildBoard();

    return {
      restart: buildBoard,
      unmount: stopTimers,
    };
  },
};

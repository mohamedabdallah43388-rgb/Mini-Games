// Minesweeper — First-Click-Safe Classic Logic Puzzle

const PRESETS = {
  easy: { rows: 9, cols: 9, mines: 10, cell: 38, label: '9×9' },
  medium: { rows: 12, cols: 12, mines: 22, cell: 34, label: '12×12' },
  hard: { rows: 12, cols: 16, mines: 36, cell: 32, label: '16×12' },
};

export const minesweeperGame = {
  id: 'minesweeper',
  name: 'Minesweeper',
  category: 'strategy',
  accent: '#a78bfa',
  desc: 'Deduce hidden mines with guaranteed-safe openings, right-click flags, and chord reveals.',
  controlsHint: 'Click to reveal · Right-click (or Flag Mode) to flag',
  bestLabel: 'Best (9×9)',
  bestMode: 'min',
  formatBest: (v) => (v == null ? '—' : `${v}s`),
  rulesHtml: `
    <p>Clear every safe square on the board without triggering a mine.</p>
    <ul>
      <li><strong>Safe Start:</strong> Your very first click is always guaranteed to be safe.</li>
      <li><strong>Flagging:</strong> Right-click a cell (or enable <strong>Flag Mode</strong> on touchscreens) to mark a mine.</li>
      <li><strong>Chord Reveal:</strong> Click a revealed number once you've placed that many flags around it to reveal its remaining neighbors!</li>
      <li><strong>Best Time:</strong> Recorded on the <strong>9×9</strong> board.</li>
    </ul>
  `,
  thumbnailSvg: `
    <svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="180" fill="#13111c"/>
      <g transform="translate(86, 20)" font-family="monospace" font-weight="700" font-size="16" text-anchor="middle">
        <rect x="0" y="0" width="32" height="32" rx="5" fill="#171422"/>
        <rect x="36" y="0" width="32" height="32" rx="5" fill="#171422"/>
        <text x="52" y="22" fill="#60a5fa">1</text>
        <rect x="72" y="0" width="32" height="32" rx="5" fill="#2a243d" stroke="#4c436b"/>
        <text x="88" y="22" fill="#fbbf24">⚑</text>
        <rect x="108" y="0" width="32" height="32" rx="5" fill="#262235"/>
        <rect x="0" y="36" width="32" height="32" rx="5" fill="#171422"/>
        <text x="16" y="58" fill="#60a5fa">1</text>
        <rect x="36" y="36" width="32" height="32" rx="5" fill="#171422"/>
        <text x="52" y="58" fill="#34d399">2</text>
        <rect x="72" y="36" width="32" height="32" rx="5" fill="#171422"/>
        <text x="88" y="58" fill="#fb7185">3</text>
        <rect x="108" y="36" width="32" height="32" rx="5" fill="#262235"/>
        <rect x="0" y="72" width="32" height="32" rx="5" fill="#262235"/>
        <rect x="36" y="72" width="32" height="32" rx="5" fill="#2a243d" stroke="#a78bfa"/>
        <circle cx="52" cy="88" r="7" fill="#a78bfa"/>
        <rect x="72" y="72" width="32" height="32" rx="5" fill="#171422"/>
        <text x="88" y="94" fill="#34d399">2</text>
        <rect x="108" y="72" width="32" height="32" rx="5" fill="#171422"/>
        <text x="124" y="94" fill="#60a5fa">1</text>
        <rect x="0" y="108" width="32" height="32" rx="5" fill="#262235"/>
        <rect x="36" y="108" width="32" height="32" rx="5" fill="#262235"/>
        <rect x="72" y="108" width="32" height="32" rx="5" fill="#262235"/>
        <rect x="108" y="108" width="32" height="32" rx="5" fill="#171422"/>
      </g>
    </svg>
  `,

  mount(container, api) {
    let presetKey = 'easy';
    let flagMode = false;
    let grid = [];
    let generated = false;
    let ended = false;
    let seconds = 0;
    let timerId = null;

    container.innerHTML = `
      <div class="game-toolbar">
        <div class="seg-group" role="group" aria-label="Difficulty">
          <button type="button" class="seg-btn active" data-preset="easy">9×9</button>
          <button type="button" class="seg-btn" data-preset="medium">12×12</button>
          <button type="button" class="seg-btn" data-preset="hard">16×12</button>
        </div>
        <button type="button" class="toggle-chip" id="mine-flag-toggle" aria-pressed="false">⚑ Flag Mode</button>
      </div>
      <div class="mine-board-wrap">
        <div class="mine-board" id="mine-board" aria-label="Minesweeper board"></div>
        <div class="game-overlay" id="mine-overlay" hidden style="border-radius:14px;">
          <h3 class="overlay-title" id="mine-ov-title">Boom!</h3>
          <div class="overlay-score" id="mine-ov-score" hidden>0s</div>
          <p class="overlay-sub" id="mine-ov-sub"></p>
          <div class="overlay-actions">
            <button type="button" class="btn btn-primary" id="mine-again">Play Again</button>
          </div>
        </div>
      </div>
    `;

    const boardEl = container.querySelector('#mine-board');
    const flagToggle = container.querySelector('#mine-flag-toggle');
    const overlay = container.querySelector('#mine-overlay');
    const ovTitle = container.querySelector('#mine-ov-title');
    const ovScore = container.querySelector('#mine-ov-score');
    const ovSub = container.querySelector('#mine-ov-sub');
    const againBtn = container.querySelector('#mine-again');

    function cfg() { return PRESETS[presetKey]; }

    function neighbors(r, c) {
      const { rows, cols } = cfg();
      const out = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) out.push([nr, nc]);
        }
      }
      return out;
    }

    function stopTimer() {
      if (timerId) { clearInterval(timerId); timerId = null; }
    }

    function updateHud() {
      const flags = grid.flat().filter((c) => c.flagged).length;
      api.setHud([
        { label: 'Mines', value: Math.max(0, cfg().mines - flags) },
        { label: 'Time', value: `${seconds}s` },
        { label: 'Best 9×9', value: api.getBest() != null ? `${api.getBest()}s` : '—' },
      ]);
    }

    function placeMines(safeR, safeC) {
      const { rows, cols, mines } = cfg();
      const forbidden = new Set([`${safeR},${safeC}`]);
      neighbors(safeR, safeC).forEach(([nr, nc]) => forbidden.add(`${nr},${nc}`));

      let placed = 0;
      while (placed < mines) {
        const r = Math.floor(Math.random() * rows);
        const c = Math.floor(Math.random() * cols);
        if (forbidden.has(`${r},${c}`) || grid[r][c].mine) continue;
        grid[r][c].mine = true;
        placed += 1;
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c].mine) continue;
          grid[r][c].adj = neighbors(r, c).filter(([nr, nc]) => grid[nr][nc].mine).length;
        }
      }
      generated = true;
      timerId = setInterval(() => {
        seconds += 1;
        updateHud();
      }, 1000);
    }

    function renderCell(r, c) {
      const cell = grid[r][c];
      const el = cell.el;
      el.className = 'mine-cell';
      el.removeAttribute('data-n');
      el.textContent = '';

      if (cell.revealed) {
        el.classList.add('revealed');
        if (cell.mine) {
          el.textContent = '●';
          if (cell.boom) el.classList.add('boom');
        } else if (cell.adj > 0) {
          el.textContent = cell.adj;
          el.dataset.n = cell.adj;
        }
      } else if (cell.flagged) {
        el.classList.add('flagged');
        el.textContent = '⚑';
      }
    }

    function revealAllMines() {
      const { rows, cols } = cfg();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c].mine) {
            grid[r][c].revealed = true;
            renderCell(r, c);
          }
        }
      }
    }

    function checkWin() {
      const { rows, cols, mines } = cfg();
      const revealedCount = grid.flat().filter((c) => c.revealed).length;
      if (revealedCount === rows * cols - mines) {
        ended = true;
        stopTimer();
        api.sfx.win();
        let isNew = false;
        if (presetKey === 'easy') {
          isNew = api.saveBest(seconds, 'min');
          if (isNew) api.toast(`New 9×9 best time: ${seconds}s!`);
        }
        ovTitle.textContent = isNew ? 'New Record!' : 'Board Cleared!';
        ovScore.textContent = `${seconds}s`;
        ovScore.hidden = false;
        ovSub.textContent = `Every safe tile uncovered on ${cfg().label}.`;
        overlay.hidden = false;
        updateHud();
      }
    }

    function reveal(startR, startC) {
      if (ended) return;
      const start = grid[startR][startC];
      if (start.flagged) return;

      if (!generated) placeMines(startR, startC);

      // Chord reveal when clicking an already revealed number
      if (start.revealed && start.adj > 0) {
        const nbrs = neighbors(startR, startC);
        const flagCount = nbrs.filter(([nr, nc]) => grid[nr][nc].flagged).length;
        if (flagCount === start.adj) {
          nbrs.forEach(([nr, nc]) => {
            if (!grid[nr][nc].revealed && !grid[nr][nc].flagged) reveal(nr, nc);
          });
        }
        return;
      }

      if (start.revealed) return;

      if (start.mine) {
        ended = true;
        start.boom = true;
        stopTimer();
        revealAllMines();
        api.sfx.lose();
        ovTitle.textContent = 'Detonated!';
        ovScore.hidden = true;
        ovSub.textContent = 'You clipped a mine. Give that field another sweep.';
        overlay.hidden = false;
        return;
      }

      // BFS flood fill
      const stack = [[startR, startC]];
      let count = 0;
      while (stack.length) {
        const [r, c] = stack.pop();
        const cell = grid[r][c];
        if (cell.revealed || cell.flagged || cell.mine) continue;
        cell.revealed = true;
        renderCell(r, c);
        count += 1;
        if (cell.adj === 0) {
          neighbors(r, c).forEach(([nr, nc]) => {
            if (!grid[nr][nc].revealed) stack.push([nr, nc]);
          });
        }
      }
      if (count > 0) api.sfx.reveal();
      checkWin();
    }

    function toggleFlag(r, c) {
      if (ended) return;
      const cell = grid[r][c];
      if (cell.revealed) return;
      cell.flagged = !cell.flagged;
      api.sfx.flag();
      renderCell(r, c);
      updateHud();
    }

    function buildBoard() {
      stopTimer();
      generated = false;
      ended = false;
      seconds = 0;
      overlay.hidden = true;
      const { rows, cols, cell: cellSize } = cfg();
      boardEl.style.setProperty('--cell-size', `${cellSize}px`);
      boardEl.style.gridTemplateColumns = `repeat(${cols}, ${cellSize}px)`;
      boardEl.innerHTML = '';

      grid = Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => {
          const el = document.createElement('button');
          el.type = 'button';
          el.className = 'mine-cell';
          el.setAttribute('aria-label', `Row ${r + 1}, Column ${c + 1}`);
          el.addEventListener('click', () => {
            if (flagMode && !grid[r][c].revealed) toggleFlag(r, c);
            else reveal(r, c);
          });
          el.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            toggleFlag(r, c);
          });
          boardEl.appendChild(el);
          return { mine: false, revealed: false, flagged: false, boom: false, adj: 0, el };
        })
      );

      api.recordPlay();
      updateHud();
    }

    container.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        presetKey = btn.dataset.preset;
        api.sfx.click();
        buildBoard();
      });
    });

    flagToggle.addEventListener('click', () => {
      flagMode = !flagMode;
      flagToggle.classList.toggle('active', flagMode);
      flagToggle.setAttribute('aria-pressed', String(flagMode));
      api.sfx.click();
    });

    againBtn.addEventListener('click', () => {
      api.sfx.click();
      buildBoard();
    });

    buildBoard();

    return {
      restart: buildBoard,
      unmount: stopTimer,
    };
  },
};

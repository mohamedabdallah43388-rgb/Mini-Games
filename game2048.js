// 2048 — Sliding Tile Puzzle

export const game2048 = {
  id: '2048',
  name: '2048',
  category: 'puzzle',
  accent: '#fbbf24',
  desc: 'Slide numbered tiles to merge matching pairs and forge the legendary 2048 tile.',
  controlsHint: 'Arrow keys, WASD, or swipe to slide tiles',
  bestLabel: 'Best',
  bestMode: 'max',
  formatBest: (v) => (v == null ? '—' : `${v}`),
  rulesHtml: `
    <p>Combine matching numbers by sliding the entire board in one direction.</p>
    <ul>
      <li><strong>Controls:</strong> Arrow keys, WASD, swipe gestures, or the on-screen D-Pad.</li>
      <li><strong>Merging:</strong> Two tiles with the same value merge into their sum (2 + 2 → 4).</li>
      <li><strong>Undo:</strong> Use the Undo button to revert your previous move.</li>
      <li><strong>Goal:</strong> Reach <strong>2048</strong> — or keep playing for an even higher score!</li>
    </ul>
  `,
  thumbnailSvg: `
    <svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="180" fill="#171411"/>
      <g transform="translate(86, 18)">
        <rect width="148" height="144" rx="14" fill="#26211c"/>
        <rect x="10" y="10" width="38" height="38" rx="7" fill="#e8eef5"/>
        <text x="29" y="35" text-anchor="middle" font-family="monospace" font-weight="700" font-size="18" fill="#1e293b">2</text>
        <rect x="55" y="10" width="38" height="38" rx="7" fill="#fde68a"/>
        <text x="74" y="35" text-anchor="middle" font-family="monospace" font-weight="700" font-size="18" fill="#451a03">4</text>
        <rect x="100" y="10" width="38" height="38" rx="7" fill="#3a322b"/>
        <rect x="10" y="55" width="38" height="38" rx="7" fill="#fdba74"/>
        <text x="29" y="80" text-anchor="middle" font-family="monospace" font-weight="700" font-size="18" fill="#431407">8</text>
        <rect x="55" y="55" width="38" height="38" rx="7" fill="#fb923c"/>
        <text x="74" y="80" text-anchor="middle" font-family="monospace" font-weight="700" font-size="16" fill="#fff">16</text>
        <rect x="100" y="55" width="38" height="38" rx="7" fill="#fb7185"/>
        <text x="119" y="80" text-anchor="middle" font-family="monospace" font-weight="700" font-size="16" fill="#fff">64</text>
        <rect x="10" y="100" width="83" height="34" rx="7" fill="#2dd4bf"/>
        <text x="51.5" y="123" text-anchor="middle" font-family="monospace" font-weight="700" font-size="16" fill="#042f2e">2048</text>
        <rect x="100" y="100" width="38" height="34" rx="7" fill="#fbbf24"/>
        <text x="119" y="122" text-anchor="middle" font-family="monospace" font-weight="700" font-size="13" fill="#1e1b18">128</text>
      </g>
    </svg>
  `,

  mount(container, api) {
    container.innerHTML = `
      <div class="game-toolbar">
        <button type="button" class="toggle-chip" id="g2048-undo" disabled>Undo</button>
        <button type="button" class="toggle-chip" id="g2048-new">New Board</button>
      </div>
      <div class="g2048-wrap" id="g2048-wrap">
        <div class="g2048-board" id="g2048-board" aria-label="2048 game board"></div>
        <div class="game-overlay" id="g2048-overlay" hidden>
          <h3 class="overlay-title" id="g2048-ov-title">Game Over</h3>
          <div class="overlay-score" id="g2048-ov-score">0</div>
          <p class="overlay-sub" id="g2048-ov-sub"></p>
          <div class="overlay-actions">
            <button type="button" class="btn btn-secondary" id="g2048-keep" hidden>Keep Playing</button>
            <button type="button" class="btn btn-primary" id="g2048-retry">New Game</button>
          </div>
        </div>
      </div>
      <div class="dpad" aria-label="Directional controls">
        <button type="button" class="dpad-btn up" data-dir="up" aria-label="Slide Up">▲</button>
        <button type="button" class="dpad-btn left" data-dir="left" aria-label="Slide Left">◀</button>
        <button type="button" class="dpad-btn down" data-dir="down" aria-label="Slide Down">▼</button>
        <button type="button" class="dpad-btn right" data-dir="right" aria-label="Slide Right">▶</button>
      </div>
    `;

    const boardEl = container.querySelector('#g2048-board');
    const wrapEl = container.querySelector('#g2048-wrap');
    const undoBtn = container.querySelector('#g2048-undo');
    const newBtn = container.querySelector('#g2048-new');
    const overlay = container.querySelector('#g2048-overlay');
    const ovTitle = container.querySelector('#g2048-ov-title');
    const ovScore = container.querySelector('#g2048-ov-score');
    const ovSub = container.querySelector('#g2048-ov-sub');
    const keepBtn = container.querySelector('#g2048-keep');
    const retryBtn = container.querySelector('#g2048-retry');

    let grid = [];
    let score = 0;
    let best = api.getBest() || 0;
    let undoState = null;
    let wonOnce = false;
    let locked = false;

    function emptyGrid() {
      return Array.from({ length: 4 }, () => [0, 0, 0, 0]);
    }

    function addRandomTile() {
      const empties = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (grid[r][c] === 0) empties.push([r, c]);
        }
      }
      if (!empties.length) return null;
      const [r, c] = empties[Math.floor(Math.random() * empties.length)];
      grid[r][c] = Math.random() < 0.9 ? 2 : 4;
      return `${r},${c}`;
    }

    function render(popKey = null, mergedKeys = new Set()) {
      boardEl.innerHTML = '';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const val = grid[r][c];
          const cell = document.createElement('div');
          cell.className = 'g2048-cell';
          if (val > 0) {
            cell.dataset.v = val;
            cell.textContent = val;
            const key = `${r},${c}`;
            if (key === popKey) cell.classList.add('pop');
            else if (mergedKeys.has(key)) cell.classList.add('merge');
          }
          boardEl.appendChild(cell);
        }
      }
      undoBtn.disabled = !undoState;
      const maxTile = Math.max(...grid.flat());
      api.setHud([
        { label: 'Score', value: score },
        { label: 'Best', value: best },
        { label: 'Peak', value: maxTile || 0 },
      ]);
    }

    function slideRowLeft(row) {
      const nums = row.filter((n) => n !== 0);
      const result = [];
      const mergedIdx = [];
      let gained = 0;
      for (let i = 0; i < nums.length; i++) {
        if (i + 1 < nums.length && nums[i] === nums[i + 1]) {
          const sum = nums[i] * 2;
          result.push(sum);
          mergedIdx.push(result.length - 1);
          gained += sum;
          i++;
        } else {
          result.push(nums[i]);
        }
      }
      while (result.length < 4) result.push(0);
      const changed = result.some((v, idx) => v !== row[idx]);
      return { result, gained, mergedIdx, changed };
    }

    function canMove() {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const v = grid[r][c];
          if (v === 0) return true;
          if (c < 3 && grid[r][c + 1] === v) return true;
          if (r < 3 && grid[r + 1][c] === v) return true;
        }
      }
      return false;
    }

    function move(dir) {
      if (locked) return;
      const prevGrid = grid.map((r) => r.slice());
      const prevScore = score;
      let anyChanged = false;
      let totalGain = 0;
      let maxMerge = 0;
      const mergedKeys = new Set();

      if (dir === 'left' || dir === 'right') {
        for (let r = 0; r < 4; r++) {
          const input = dir === 'left' ? grid[r].slice() : grid[r].slice().reverse();
          const { result, gained, mergedIdx, changed } = slideRowLeft(input);
          if (changed) anyChanged = true;
          totalGain += gained;
          const finalRow = dir === 'left' ? result : result.reverse();
          mergedIdx.forEach((ci) => {
            const fc = dir === 'left' ? ci : 3 - ci;
            mergedKeys.add(`${r},${fc}`);
            maxMerge = Math.max(maxMerge, finalRow[fc]);
          });
          grid[r] = finalRow;
        }
      } else {
        for (let c = 0; c < 4; c++) {
          const col = [0, 1, 2, 3].map((r) => grid[r][c]);
          const input = dir === 'up' ? col : col.slice().reverse();
          const { result, gained, mergedIdx, changed } = slideRowLeft(input);
          if (changed) anyChanged = true;
          totalGain += gained;
          const finalCol = dir === 'up' ? result : result.reverse();
          mergedIdx.forEach((ri) => {
            const fr = dir === 'up' ? ri : 3 - ri;
            mergedKeys.add(`${fr},${c}`);
            maxMerge = Math.max(maxMerge, finalCol[fr]);
          });
          for (let r = 0; r < 4; r++) grid[r][c] = finalCol[r];
        }
      }

      if (!anyChanged) return;

      undoState = { grid: prevGrid, score: prevScore };
      score += totalGain;

      if (maxMerge > 0) api.sfx.merge(maxMerge);
      else api.sfx.move();

      const popKey = addRandomTile();

      if (score > best) {
        best = score;
        api.saveBest(score, 'max');
      }

      render(popKey, mergedKeys);

      if (!wonOnce && grid.flat().includes(2048)) {
        wonOnce = true;
        locked = true;
        api.sfx.win();
        ovTitle.textContent = 'You reached 2048!';
        ovScore.textContent = `${score}`;
        ovSub.textContent = 'Masterful merging. Keep going or start fresh?';
        keepBtn.hidden = false;
        overlay.hidden = false;
        return;
      }

      if (!canMove()) {
        locked = true;
        api.sfx.lose();
        const isRecord = api.saveBest(score, 'max');
        if (isRecord) api.toast(`New 2048 best: ${score}!`);
        ovTitle.textContent = 'No moves left';
        ovScore.textContent = `${score}`;
        ovSub.textContent = 'The board is locked. Give it another shot!';
        keepBtn.hidden = true;
        overlay.hidden = false;
      }
    }

    function resetGame() {
      grid = emptyGrid();
      score = 0;
      best = api.getBest() || 0;
      undoState = null;
      wonOnce = false;
      locked = false;
      overlay.hidden = true;
      addRandomTile();
      const popKey = addRandomTile();
      api.recordPlay();
      render(popKey);
    }

    function onKeyDown(e) {
      const map = {
        ArrowLeft: 'left', a: 'left', A: 'left',
        ArrowRight: 'right', d: 'right', D: 'right',
        ArrowUp: 'up', w: 'up', W: 'up',
        ArrowDown: 'down', s: 'down', S: 'down',
      };
      if (map[e.key]) {
        e.preventDefault();
        move(map[e.key]);
      }
    }

    let touchStart = null;
    function onTouchStart(e) {
      if (e.touches.length !== 1) return;
      touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
    function onTouchEnd(e) {
      if (!touchStart || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStart.x;
      const dy = e.changedTouches[0].clientY - touchStart.y;
      touchStart = null;
      if (Math.hypot(dx, dy) < 22) return;
      move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    }

    undoBtn.addEventListener('click', () => {
      if (!undoState) return;
      grid = undoState.grid;
      score = undoState.score;
      undoState = null;
      locked = false;
      overlay.hidden = true;
      api.sfx.click();
      render();
    });
    newBtn.addEventListener('click', () => {
      api.sfx.click();
      resetGame();
    });
    retryBtn.addEventListener('click', () => {
      api.sfx.click();
      resetGame();
    });
    keepBtn.addEventListener('click', () => {
      locked = false;
      overlay.hidden = true;
      api.sfx.click();
    });
    container.querySelectorAll('.dpad-btn').forEach((btn) => {
      btn.addEventListener('click', () => move(btn.dataset.dir));
    });

    window.addEventListener('keydown', onKeyDown);
    wrapEl.addEventListener('touchstart', onTouchStart, { passive: true });
    wrapEl.addEventListener('touchend', onTouchEnd, { passive: true });

    resetGame();

    return {
      restart: resetGame,
      unmount() {
        window.removeEventListener('keydown', onKeyDown);
        wrapEl.removeEventListener('touchstart', onTouchStart);
        wrapEl.removeEventListener('touchend', onTouchEnd);
      },
    };
  },
};

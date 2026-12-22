// Tic-Tac-Toe — Unbeatable Minimax AI, Casual AI, or 2-Player Local

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const SVG_X = '<svg class="ttt-mark" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"><line x1="16" y1="16" x2="48" y2="48"/><line x1="48" y1="16" x2="16" y2="48"/></svg>';
const SVG_O = '<svg class="ttt-mark" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="8"><circle cx="32" cy="32" r="19"/></svg>';

function checkWinner(board) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every(Boolean)) return { winner: 'draw', line: null };
  return null;
}

function minimax(board, isMax, depth) {
  const res = checkWinner(board);
  if (res) {
    if (res.winner === 'O') return 10 - depth;
    if (res.winner === 'X') return depth - 10;
    return 0;
  }
  let best = isMax ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (board[i]) continue;
    board[i] = isMax ? 'O' : 'X';
    const score = minimax(board, !isMax, depth + 1);
    board[i] = null;
    best = isMax ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

function bestMove(board, unbeatable) {
  const empties = board.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
  if (!unbeatable && Math.random() < 0.35) {
    return empties[Math.floor(Math.random() * empties.length)];
  }
  let chosen = empties[0];
  let bestScore = -Infinity;
  for (const i of empties) {
    board[i] = 'O';
    const score = minimax(board, false, 0);
    board[i] = null;
    if (score > bestScore) {
      bestScore = score;
      chosen = i;
    }
  }
  return chosen;
}

export const tictactoeGame = {
  id: 'tictactoe',
  name: 'Tic-Tac-Toe',
  category: 'strategy',
  accent: '#34d399',
  desc: 'Test your wits against an unbeatable minimax AI, a casual bot, or a friend on one screen.',
  controlsHint: 'Click any open square to place your mark',
  bestLabel: 'Wins',
  bestMode: 'max',
  formatBest: (v) => (v == null ? '—' : `${v} wins`),
  rulesHtml: `
    <p>Line up three of your marks horizontally, vertically, or diagonally before your opponent does.</p>
    <ul>
      <li><strong>Unbeatable:</strong> Perfect minimax AI — the best you can do is force a draw!</li>
      <li><strong>Casual:</strong> Smart bot that occasionally leaves an opening.</li>
      <li><strong>2 Players:</strong> Classic local pass-and-play.</li>
    </ul>
  `,
  thumbnailSvg: `
    <svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="180" fill="#0e1714"/>
      <g transform="translate(94, 24)" stroke-linecap="round">
        <line x1="44" y1="0" x2="44" y2="132" stroke="#34d399" stroke-opacity="0.28" stroke-width="4"/>
        <line x1="88" y1="0" x2="88" y2="132" stroke="#34d399" stroke-opacity="0.28" stroke-width="4"/>
        <line x1="0" y1="44" x2="132" y2="44" stroke="#34d399" stroke-opacity="0.28" stroke-width="4"/>
        <line x1="0" y1="88" x2="132" y2="88" stroke="#34d399" stroke-opacity="0.28" stroke-width="4"/>
        <path d="M12 12L32 32M32 12L12 32" stroke="#34d399" stroke-width="6"/>
        <path d="M56 56L76 76M76 56L56 76" stroke="#34d399" stroke-width="6"/>
        <path d="M100 100L120 120M120 100L100 120" stroke="#34d399" stroke-width="6"/>
        <circle cx="110" cy="22" r="11" fill="none" stroke="#fb7185" stroke-width="5"/>
        <circle cx="22" cy="110" r="11" fill="none" stroke="#fb7185" stroke-width="5"/>
        <line x1="12" y1="12" x2="120" y2="120" stroke="#34d399" stroke-opacity="0.55" stroke-width="4" stroke-dasharray="6 6"/>
      </g>
    </svg>
  `,

  mount(container, api) {
    let mode = 'hard'; // 'hard' | 'casual' | 'pvp'
    let board = Array(9).fill(null);
    let turn = 'X';
    let over = false;
    let aiTimer = null;
    let scores = { X: 0, D: 0, O: 0 };

    container.innerHTML = `
      <div class="game-toolbar">
        <div class="seg-group" role="group" aria-label="Opponent mode">
          <button type="button" class="seg-btn active" data-mode="hard">Unbeatable AI</button>
          <button type="button" class="seg-btn" data-mode="casual">Casual AI</button>
          <button type="button" class="seg-btn" data-mode="pvp">2 Players</button>
        </div>
      </div>
      <div class="ttt-wrap">
        <div class="ttt-status" id="ttt-status">Your turn (X)</div>
        <div class="ttt-board-wrap">
          <div class="ttt-board" id="ttt-board" role="grid" aria-label="Tic-Tac-Toe board"></div>
        </div>
        <div class="ttt-scorebar">
          <div class="ttt-score-box">
            <div class="ttt-score-label" id="ttt-lbl-x">You (X)</div>
            <div class="ttt-score-val" id="ttt-sc-x" style="color:#34d399;">0</div>
          </div>
          <div class="ttt-score-box">
            <div class="ttt-score-label">Draws</div>
            <div class="ttt-score-val" id="ttt-sc-d">0</div>
          </div>
          <div class="ttt-score-box">
            <div class="ttt-score-label" id="ttt-lbl-o">AI (O)</div>
            <div class="ttt-score-val" id="ttt-sc-o" style="color:#fb7185;">0</div>
          </div>
        </div>
        <button type="button" class="btn btn-primary" id="ttt-next" hidden>Next Round</button>
      </div>
    `;

    const boardEl = container.querySelector('#ttt-board');
    const statusEl = container.querySelector('#ttt-status');
    const lblX = container.querySelector('#ttt-lbl-x');
    const lblO = container.querySelector('#ttt-lbl-o');
    const scX = container.querySelector('#ttt-sc-x');
    const scD = container.querySelector('#ttt-sc-d');
    const scO = container.querySelector('#ttt-sc-o');
    const nextBtn = container.querySelector('#ttt-next');

    function updateHud() {
      lblX.textContent = mode === 'pvp' ? 'Player X' : 'You (X)';
      lblO.textContent = mode === 'pvp' ? 'Player O' : 'AI (O)';
      scX.textContent = scores.X;
      scD.textContent = scores.D;
      scO.textContent = scores.O;
      api.setHud([
        { label: 'X Wins', value: scores.X },
        { label: 'Draws', value: scores.D },
        { label: 'O Wins', value: scores.O },
      ]);
    }

    function render(winLine = null) {
      boardEl.innerHTML = '';
      const winSet = new Set(winLine || []);
      for (let i = 0; i < 9; i++) {
        const val = board[i];
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'ttt-cell';
        if (val) cell.classList.add(val.toLowerCase());
        if (winSet.has(i)) cell.classList.add('win');
        cell.disabled = Boolean(val) || over || (mode !== 'pvp' && turn === 'O');
        cell.setAttribute('aria-label', `Square ${i + 1}${val ? `, ${val}` : ''}`);
        cell.innerHTML = val === 'X' ? SVG_X : val === 'O' ? SVG_O : '';
        cell.addEventListener('click', () => handleMove(i));
        boardEl.appendChild(cell);
      }
    }

    function finish(res) {
      over = true;
      nextBtn.hidden = false;
      if (res.winner === 'draw') {
        scores.D += 1;
        statusEl.textContent = "It's a draw!";
        api.sfx.miss();
      } else if (res.winner === 'X') {
        scores.X += 1;
        statusEl.textContent = mode === 'pvp' ? 'Player X wins!' : 'You win!';
        api.sfx.win();
        if (mode !== 'pvp') {
          const prev = api.getBest() || 0;
          api.saveBest(Math.max(prev, scores.X), 'max');
        }
      } else {
        scores.O += 1;
        statusEl.textContent = mode === 'pvp' ? 'Player O wins!' : 'AI wins!';
        api.sfx.lose();
      }
      render(res.line);
      updateHud();
    }

    function handleMove(i) {
      if (over || board[i]) return;
      board[i] = turn;
      api.sfx.flip();

      const res = checkWinner(board);
      if (res) { finish(res); return; }

      turn = turn === 'X' ? 'O' : 'X';

      if (mode !== 'pvp' && turn === 'O') {
        statusEl.textContent = 'AI thinking…';
        render();
        aiTimer = setTimeout(() => {
          const pick = bestMove(board, mode === 'hard');
          board[pick] = 'O';
          api.sfx.flip();
          const aiRes = checkWinner(board);
          if (aiRes) { finish(aiRes); return; }
          turn = 'X';
          statusEl.textContent = 'Your turn (X)';
          render();
        }, 280);
      } else {
        statusEl.textContent = mode === 'pvp' ? `Player ${turn}'s turn` : 'Your turn (X)';
        render();
      }
    }

    function newRound() {
      if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; }
      board = Array(9).fill(null);
      turn = 'X';
      over = false;
      nextBtn.hidden = true;
      statusEl.textContent = mode === 'pvp' ? "Player X's turn" : 'Your turn (X)';
      api.recordPlay();
      render();
      updateHud();
    }

    container.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        mode = btn.dataset.mode;
        scores = { X: 0, D: 0, O: 0 };
        api.sfx.click();
        newRound();
      });
    });

    nextBtn.addEventListener('click', () => {
      api.sfx.click();
      newRound();
    });

    newRound();

    return {
      restart: newRound,
      unmount() {
        if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; }
      },
    };
  },
};

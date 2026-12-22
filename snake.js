// Snake — Neon Serpent

const COLS = 20;
const ROWS = 20;
const BASE_STEP = 140;
const MIN_STEP = 64;

export const snakeGame = {
  id: 'snake',
  name: 'Snake',
  category: 'arcade',
  accent: '#2dd4bf',
  desc: 'Guide the serpent, snag golden bonus apples, and dodge your tail as speed ramps up.',
  controlsHint: 'Arrow keys or WASD to steer · Space to pause',
  bestLabel: 'Best',
  bestMode: 'max',
  formatBest: (v) => (v == null ? '—' : `${v}`),
  rulesHtml: `
    <p>Grow as long as you can by eating glowing food orbs without hitting your own body (or the walls in Walls mode).</p>
    <ul>
      <li><strong>Controls:</strong> Arrow keys, WASD, or the on-screen D-Pad.</li>
      <li><strong>Golden Apple:</strong> Appears periodically for <strong>+30 pts</strong> before its timer ring empties.</li>
      <li><strong>Wrap Mode:</strong> Toggle between classic walls and wrap-around portals.</li>
      <li><strong>Pause:</strong> Press <kbd>Space</kbd> or <kbd>P</kbd>.</li>
    </ul>
  `,
  thumbnailSvg: `
    <svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="180" fill="#0d1418"/>
      <g stroke="#2dd4bf" stroke-opacity="0.09" stroke-width="1">
        <path d="M0 30h320M0 60h320M0 90h320M0 120h320M0 150h320"/>
        <path d="M40 0v180M80 0v180M120 0v180M160 0v180M200 0v180M240 0v180M280 0v180"/>
      </g>
      <path d="M72 118 H152 V76 H212" fill="none" stroke="#2dd4bf" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" opacity="0.25"/>
      <path d="M72 118 H152 V76 H212" fill="none" stroke="#2dd4bf" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="212" cy="76" r="9" fill="#99f6e4"/>
      <circle cx="215" cy="73" r="1.8" fill="#0d1418"/>
      <circle cx="215" cy="79" r="1.8" fill="#0d1418"/>
      <circle cx="256" cy="116" r="14" fill="#fb7185" opacity="0.2"/>
      <circle cx="256" cy="116" r="8" fill="#fb7185"/>
      <circle cx="116" cy="48" r="12" fill="#fbbf24" opacity="0.22"/>
      <circle cx="116" cy="48" r="6.5" fill="#fbbf24"/>
    </svg>
  `,

  mount(container, api) {
    const size = 460;
    let wrapMode = false;

    container.innerHTML = `
      <div class="game-toolbar">
        <div class="seg-group" role="group" aria-label="Border mode">
          <button type="button" class="seg-btn active" data-mode="walls">Walls</button>
          <button type="button" class="seg-btn" data-mode="wrap">Wrap</button>
        </div>
        <button type="button" class="toggle-chip" id="snake-pause-btn">Pause</button>
      </div>
      <div class="canvas-frame">
        <canvas id="snake-canvas" width="${size}" height="${size}" aria-label="Snake game board"></canvas>
        <div class="game-overlay" id="snake-overlay">
          <h3 class="overlay-title" id="snake-ov-title">Ready to slither?</h3>
          <div class="overlay-score" id="snake-ov-score" hidden>0</div>
          <p class="overlay-sub" id="snake-ov-sub">Press any arrow key, WASD, or tap Play to begin.</p>
          <div class="overlay-actions">
            <button type="button" class="btn btn-primary" id="snake-start-btn">Play</button>
          </div>
        </div>
      </div>
      <div class="dpad" aria-label="Directional controls">
        <button type="button" class="dpad-btn up" data-dir="up" aria-label="Up">▲</button>
        <button type="button" class="dpad-btn left" data-dir="left" aria-label="Left">◀</button>
        <button type="button" class="dpad-btn down" data-dir="down" aria-label="Down">▼</button>
        <button type="button" class="dpad-btn right" data-dir="right" aria-label="Right">▶</button>
      </div>
    `;

    const canvas = container.querySelector('#snake-canvas');
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.scale(dpr, dpr);

    const cell = size / COLS;
    const overlay = container.querySelector('#snake-overlay');
    const ovTitle = container.querySelector('#snake-ov-title');
    const ovScore = container.querySelector('#snake-ov-score');
    const ovSub = container.querySelector('#snake-ov-sub');
    const startBtn = container.querySelector('#snake-start-btn');
    const pauseBtn = container.querySelector('#snake-pause-btn');

    let snake = [];
    let dir = { x: 1, y: 0 };
    let queue = [];
    let food = null;
    let bonus = null;
    let score = 0;
    let state = 'idle'; // 'idle' | 'playing' | 'paused' | 'over'
    let rafId = 0;
    let lastTime = 0;
    let acc = 0;
    let stepMs = BASE_STEP;
    let particles = [];
    let bestLocal = api.getBest() || 0;
    let roundRecorded = false;

    function updateHud() {
      api.setHud([
        { label: 'Score', value: score },
        { label: 'Best', value: bestLocal },
        { label: 'Length', value: snake.length || 3 },
      ]);
    }

    function randomFreeCell() {
      const taken = new Set(snake.map((s) => `${s.x},${s.y}`));
      if (food) taken.add(`${food.x},${food.y}`);
      if (bonus) taken.add(`${bonus.x},${bonus.y}`);
      for (let i = 0; i < 400; i++) {
        const x = Math.floor(Math.random() * COLS);
        const y = Math.floor(Math.random() * ROWS);
        if (!taken.has(`${x},${y}`)) return { x, y };
      }
      return { x: 0, y: 0 };
    }

    function spawnBurst(cx, cy, color) {
      for (let i = 0; i < 10; i++) {
        const ang = (Math.PI * 2 * i) / 10 + Math.random() * 0.4;
        const spd = 40 + Math.random() * 90;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          color,
        });
      }
    }

    function resetState() {
      snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 },
      ];
      dir = { x: 1, y: 0 };
      queue = [];
      score = 0;
      stepMs = BASE_STEP;
      particles = [];
      bonus = null;
      food = randomFreeCell();
      acc = 0;
      roundRecorded = false;
      bestLocal = api.getBest() || 0;
      pauseBtn.textContent = 'Pause';
      pauseBtn.classList.remove('active');
      updateHud();
    }

    function showOverlay(title, sub, btnText, showScore = false) {
      ovTitle.textContent = title;
      ovSub.textContent = sub;
      startBtn.textContent = btnText;
      ovScore.hidden = !showScore;
      if (showScore) ovScore.textContent = `${score}`;
      overlay.hidden = false;
    }

    function startPlay() {
      if (state === 'over' || state === 'idle') {
        resetState();
      }
      state = 'playing';
      overlay.hidden = true;
      pauseBtn.textContent = 'Pause';
      pauseBtn.classList.remove('active');
      if (!roundRecorded) {
        api.recordPlay();
        roundRecorded = true;
      }
      lastTime = performance.now();
    }

    function togglePause() {
      if (state === 'playing') {
        state = 'paused';
        pauseBtn.textContent = 'Resume';
        pauseBtn.classList.add('active');
        showOverlay('Paused', 'Take a breath. Press Space or Resume to keep going.', 'Resume', false);
      } else if (state === 'paused') {
        startPlay();
      }
    }

    function gameOver() {
      state = 'over';
      api.sfx.lose();
      const isNew = score > 0 && api.saveBest(score, 'max');
      if (isNew) {
        bestLocal = score;
        api.toast(`New Snake record: ${score}!`);
      }
      updateHud();
      showOverlay(
        isNew ? 'New High Score!' : 'Game Over',
        isNew ? 'Crisp run! Can you push it even higher?' : `You reached length ${snake.length}. Ready for another run?`,
        'Play Again',
        true
      );
    }

    function queueDir(next) {
      if (state === 'idle') {
        startPlay();
      }
      if (state !== 'playing') return;
      const last = queue.length > 0 ? queue[queue.length - 1] : dir;
      if (next.x === -last.x && next.y === -last.y) return;
      if (next.x === last.x && next.y === last.y) return;
      if (queue.length < 2) queue.push(next);
    }

    function step() {
      if (queue.length > 0) dir = queue.shift();
      let nx = snake[0].x + dir.x;
      let ny = snake[0].y + dir.y;

      if (wrapMode) {
        nx = (nx + COLS) % COLS;
        ny = (ny + ROWS) % ROWS;
      } else if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) {
        gameOver();
        return;
      }

      const willEat = food && nx === food.x && ny === food.y;
      const willBonus = bonus && nx === bonus.x && ny === bonus.y;
      const bodyToCheck = willEat || willBonus ? snake : snake.slice(0, -1);

      if (bodyToCheck.some((s) => s.x === nx && s.y === ny)) {
        gameOver();
        return;
      }

      snake.unshift({ x: nx, y: ny });

      if (willEat) {
        score += 10;
        api.sfx.eat();
        spawnBurst((nx + 0.5) * cell, (ny + 0.5) * cell, '#fb7185');
        stepMs = Math.max(MIN_STEP, BASE_STEP - Math.floor(score / 40) * 6);
        food = randomFreeCell();
        if (!bonus && score >= 40 && Math.random() < 0.28) {
          bonus = { ...randomFreeCell(), ttl: 6500, maxTtl: 6500 };
        }
        if (score > bestLocal) bestLocal = score;
        updateHud();
      } else if (willBonus) {
        score += 30;
        api.sfx.bonus();
        spawnBurst((nx + 0.5) * cell, (ny + 0.5) * cell, '#fbbf24');
        bonus = null;
        if (score > bestLocal) bestLocal = score;
        updateHud();
      } else {
        snake.pop();
      }
    }

    function render(dt) {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      ctx.fillStyle = isLight ? '#e8e2d7' : '#0d1219';
      ctx.fillRect(0, 0, size, size);

      // Subtle grid
      ctx.strokeStyle = isLight ? 'rgba(20,24,33,0.06)' : 'rgba(255,255,255,0.045)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < COLS; i++) {
        const p = Math.round(i * cell) + 0.5;
        ctx.moveTo(p, 0); ctx.lineTo(p, size);
        ctx.moveTo(0, p); ctx.lineTo(size, p);
      }
      ctx.stroke();

      // Food
      if (food) {
        const cx = (food.x + 0.5) * cell;
        const cy = (food.y + 0.5) * cell;
        ctx.fillStyle = 'rgba(251, 113, 133, 0.24)';
        ctx.beginPath();
        ctx.arc(cx, cy, cell * 0.46, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.arc(cx, cy, cell * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bonus golden apple
      if (bonus) {
        const cx = (bonus.x + 0.5) * cell;
        const cy = (bonus.y + 0.5) * cell;
        const ratio = Math.max(0, bonus.ttl / bonus.maxTtl);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, cell * 0.46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
        ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(cx, cy, cell * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }

      // Snake body
      for (let i = snake.length - 1; i >= 0; i--) {
        const seg = snake[i];
        const x = seg.x * cell + 2;
        const y = seg.y * cell + 2;
        const w = cell - 4;
        const t = i / Math.max(1, snake.length - 1);
        ctx.fillStyle = i === 0 ? '#5eead4' : `rgba(45, 212, 191, ${0.96 - t * 0.45})`;
        ctx.beginPath();
        ctx.roundRect(x, y, w, w, i === 0 ? 7 : 5);
        ctx.fill();

        if (i === 0) {
          // Eyes
          const ex = x + w / 2 + dir.x * 4;
          const ey = y + w / 2 + dir.y * 4;
          const px = -dir.y * 4;
          const py = dir.x * 4;
          ctx.fillStyle = '#0d1219';
          ctx.beginPath();
          ctx.arc(ex + px, ey + py, 2.2, 0, Math.PI * 2);
          ctx.arc(ex - px, ey - py, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * (dt / 1000);
        p.y += p.vy * (dt / 1000);
        p.life -= dt / 380;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3 * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function loop(now) {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;

      if (state === 'playing') {
        acc += dt;
        if (bonus) {
          bonus.ttl -= dt;
          if (bonus.ttl <= 0) bonus = null;
        }
        while (acc >= stepMs && state === 'playing') {
          acc -= stepMs;
          step();
        }
      }

      render(dt);
      rafId = requestAnimationFrame(loop);
    }

    const dirMap = {
      ArrowUp: { x: 0, y: -1 }, w: { x: 0, y: -1 }, W: { x: 0, y: -1 }, up: { x: 0, y: -1 },
      ArrowDown: { x: 0, y: 1 }, s: { x: 0, y: 1 }, S: { x: 0, y: 1 }, down: { x: 0, y: 1 },
      ArrowLeft: { x: -1, y: 0 }, a: { x: -1, y: 0 }, A: { x: -1, y: 0 }, left: { x: -1, y: 0 },
      ArrowRight: { x: 1, y: 0 }, d: { x: 1, y: 0 }, D: { x: 1, y: 0 }, right: { x: 1, y: 0 },
    };

    function onKeyDown(e) {
      if (e.key === ' ' || e.key === 'p' || e.key === 'P') {
        if (e.key === ' ') e.preventDefault();
        if (state === 'idle' || state === 'over') startPlay();
        else togglePause();
        return;
      }
      const next = dirMap[e.key];
      if (next) {
        e.preventDefault();
        queueDir(next);
      }
    }

    // Touch swipe support on canvas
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
      if (Math.hypot(dx, dy) < 20) return;
      if (Math.abs(dx) > Math.abs(dy)) {
        queueDir(dx > 0 ? { x: 1, y: 0 } : { x: -1, y: 0 });
      } else {
        queueDir(dy > 0 ? { x: 0, y: 1 } : { x: 0, y: -1 });
      }
    }

    container.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        wrapMode = btn.dataset.mode === 'wrap';
        api.sfx.click();
        resetState();
        startPlay();
      });
    });

    container.querySelectorAll('.dpad-btn').forEach((btn) => {
      btn.addEventListener('click', () => queueDir(dirMap[btn.dataset.dir]));
    });

    startBtn.addEventListener('click', () => {
      api.sfx.click();
      startPlay();
    });
    pauseBtn.addEventListener('click', togglePause);
    window.addEventListener('keydown', onKeyDown);
    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    canvas.addEventListener('touchend', onTouchEnd, { passive: true });

    resetState();
    lastTime = performance.now();
    rafId = requestAnimationFrame(loop);

    return {
      restart() {
        resetState();
        startPlay();
      },
      unmount() {
        cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKeyDown);
        canvas.removeEventListener('touchstart', onTouchStart);
        canvas.removeEventListener('touchend', onTouchEnd);
      },
    };
  },
};

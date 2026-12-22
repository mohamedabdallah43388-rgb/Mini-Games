// Brick Breaker — Breakout with Power-Ups & Levels

export const breakoutGame = {
  id: 'breakout',
  name: 'Brick Breaker',
  category: 'arcade',
  accent: '#fb7185',
  desc: 'Shatter layered walls of bricks, catch multi-ball power-ups, and clear every stage.',
  controlsHint: 'Move mouse, drag touch, or Arrow / A-D keys · Click or Space to launch',
  bestLabel: 'Best',
  bestMode: 'max',
  formatBest: (v) => (v == null ? '—' : `${v}`),
  rulesHtml: `
    <p>Bounce the ball off your paddle to shatter every brick on the board.</p>
    <ul>
      <li><strong>Paddle:</strong> Move your mouse, drag on touchscreens, or hold <kbd>←</kbd> / <kbd>→</kbd> (or A/D).</li>
      <li><strong>Spin/Angle:</strong> Hitting near the paddle edges sends the ball at a sharper angle.</li>
      <li><strong>Power-Ups:</strong> Catch falling pills for <strong>Wide Paddle</strong>, <strong>Multi-Ball</strong>, or <strong>Slow Ball</strong>.</li>
      <li><strong>Lives:</strong> You start with 3 lives; clearing a wall advances to the next pattern.</li>
    </ul>
  `,
  thumbnailSvg: `
    <svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="180" fill="#171015"/>
      <g>
        <rect x="28" y="24" width="48" height="14" rx="4" fill="#fb7185"/>
        <rect x="82" y="24" width="48" height="14" rx="4" fill="#fb7185"/>
        <rect x="136" y="24" width="48" height="14" rx="4" fill="#fb7185"/>
        <rect x="190" y="24" width="48" height="14" rx="4" fill="#fb7185"/>
        <rect x="244" y="24" width="48" height="14" rx="4" fill="#fb7185"/>
        <rect x="28" y="44" width="48" height="14" rx="4" fill="#fbbf24"/>
        <rect x="82" y="44" width="48" height="14" rx="4" fill="#fbbf24"/>
        <rect x="190" y="44" width="48" height="14" rx="4" fill="#fbbf24"/>
        <rect x="244" y="44" width="48" height="14" rx="4" fill="#fbbf24"/>
        <rect x="28" y="64" width="48" height="14" rx="4" fill="#2dd4bf"/>
        <rect x="136" y="64" width="48" height="14" rx="4" fill="#2dd4bf"/>
        <rect x="244" y="64" width="48" height="14" rx="4" fill="#2dd4bf"/>
      </g>
      <path d="M160 148 L194 94 L162 56" fill="none" stroke="#fff" stroke-opacity="0.2" stroke-width="2" stroke-dasharray="4 4"/>
      <circle cx="162" cy="56" r="7" fill="#fff"/>
      <rect x="116" y="148" width="88" height="11" rx="5.5" fill="#fb7185"/>
      <rect x="128" y="150" width="64" height="3" rx="1.5" fill="#fecdd3" opacity="0.7"/>
    </svg>
  `,

  mount(container, api) {
    const W = 560;
    const H = 400;

    container.innerHTML = `
      <div class="canvas-frame">
        <canvas id="brk-canvas" width="${W}" height="${H}" aria-label="Brick Breaker game"></canvas>
        <div class="game-overlay" id="brk-overlay">
          <h3 class="overlay-title" id="brk-ov-title">Brick Breaker</h3>
          <div class="overlay-score" id="brk-ov-score" hidden>0</div>
          <p class="overlay-sub" id="brk-ov-sub">Click or press Space to launch the ball.</p>
          <div class="overlay-actions">
            <button type="button" class="btn btn-primary" id="brk-btn">Launch</button>
          </div>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#brk-canvas');
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.scale(dpr, dpr);

    const overlay = container.querySelector('#brk-overlay');
    const ovTitle = container.querySelector('#brk-ov-title');
    const ovScore = container.querySelector('#brk-ov-score');
    const ovSub = container.querySelector('#brk-ov-sub');
    const ovBtn = container.querySelector('#brk-btn');

    const ROW_COLORS = ['#fb7185', '#fb923c', '#fbbf24', '#34d399', '#60a5fa'];

    let paddle = { x: W / 2 - 48, y: H - 28, w: 96, h: 12, baseW: 96, wideTimer: 0 };
    let balls = [];
    let bricks = [];
    let powerUps = [];
    let particles = [];
    let keys = { left: false, right: false };
    let score = 0;
    let best = api.getBest() || 0;
    let lives = 3;
    let level = 1;
    let combo = 0;
    let shake = 0;
    let state = 'ready'; // 'ready' | 'playing' | 'over'
    let rafId = 0;
    let lastTime = 0;
    let slowTimer = 0;

    function updateHud() {
      api.setHud([
        { label: 'Score', value: score },
        { label: 'Level', value: level },
        { label: 'Lives', value: '♥'.repeat(Math.max(0, lives)) || '0' },
        { label: 'Best', value: best },
      ]);
    }

    function buildBricks(lvl) {
      bricks = [];
      const cols = 9;
      const rows = 5;
      const pad = 6;
      const marginX = 26;
      const marginTop = 44;
      const bw = (W - marginX * 2 - pad * (cols - 1)) / cols;
      const bh = 20;
      const pattern = (lvl - 1) % 3;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (pattern === 1 && (r + c) % 2 === 1 && r > 0 && r < rows - 1) continue;
          if (pattern === 2 && (c === 2 || c === 6) && r >= 1 && r <= 3) continue;
          const hp = r === 0 && lvl >= 2 ? 2 : 1;
          bricks.push({
            x: marginX + c * (bw + pad),
            y: marginTop + r * (bh + pad),
            w: bw,
            h: bh,
            hp,
            maxHp: hp,
            color: ROW_COLORS[r % ROW_COLORS.length],
          });
        }
      }
    }

    function spawnBallOnPaddle() {
      balls = [
        {
          x: paddle.x + paddle.w / 2,
          y: paddle.y - 9,
          vx: 0,
          vy: 0,
          r: 7,
          speed: 310 + Math.min(level - 1, 5) * 24,
        },
      ];
      state = 'ready';
    }

    function launch() {
      if (state === 'over') {
        resetGame();
        return;
      }
      if (state === 'ready' && balls.length) {
        const b = balls[0];
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.45;
        b.vx = Math.cos(angle) * b.speed;
        b.vy = Math.sin(angle) * b.speed;
        state = 'playing';
        overlay.hidden = true;
        api.sfx.bounce();
      }
    }

    function resetGame() {
      score = 0;
      best = api.getBest() || 0;
      lives = 3;
      level = 1;
      combo = 0;
      slowTimer = 0;
      paddle.w = paddle.baseW;
      paddle.x = W / 2 - paddle.w / 2;
      paddle.wideTimer = 0;
      powerUps = [];
      particles = [];
      buildBricks(level);
      spawnBallOnPaddle();
      api.recordPlay();
      updateHud();
      ovTitle.textContent = 'Brick Breaker';
      ovSub.textContent = 'Click or press Space to launch the ball.';
      ovScore.hidden = true;
      ovBtn.textContent = 'Launch';
      overlay.hidden = false;
    }

    function burst(x, y, color, count = 8) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 140;
        particles.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          color,
        });
      }
    }

    function applyPower(type) {
      api.sfx.bonus();
      if (type === 'WIDE') {
        paddle.w = 144;
        paddle.wideTimer = 10000;
        paddle.x = Math.min(paddle.x, W - paddle.w);
        api.toast('Wide Paddle!');
      } else if (type === 'SLOW') {
        slowTimer = 8000;
        api.toast('Slow Ball!');
      } else if (type === 'MULTI' && balls.length > 0) {
        const base = balls[0];
        const spd = Math.hypot(base.vx, base.vy) || base.speed;
        [-0.35, 0.35].forEach((offset) => {
          if (balls.length >= 5) return;
          const ang = Math.atan2(base.vy, base.vx) + offset;
          balls.push({
            x: base.x,
            y: base.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            r: 7,
            speed: base.speed,
          });
        });
        api.toast('Multi-Ball!');
      }
    }

    function update(dt) {
      const sec = dt / 1000;

      // Keyboard paddle move
      const pSpeed = 460;
      if (keys.left) paddle.x -= pSpeed * sec;
      if (keys.right) paddle.x += pSpeed * sec;
      paddle.x = Math.max(4, Math.min(W - paddle.w - 4, paddle.x));

      if (paddle.wideTimer > 0) {
        paddle.wideTimer -= dt;
        if (paddle.wideTimer <= 0) {
          paddle.w = paddle.baseW;
          paddle.x = Math.min(paddle.x, W - paddle.w - 4);
        }
      }
      if (slowTimer > 0) slowTimer -= dt;
      if (shake > 0) shake = Math.max(0, shake - dt * 0.04);

      if (state === 'ready' && balls.length) {
        balls[0].x = paddle.x + paddle.w / 2;
        balls[0].y = paddle.y - 9;
      }

      const speedScale = slowTimer > 0 ? 0.68 : 1;

      if (state === 'playing') {
        for (let bi = balls.length - 1; bi >= 0; bi--) {
          const b = balls[bi];
          b.x += b.vx * sec * speedScale;
          b.y += b.vy * sec * speedScale;

          if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx); api.sfx.bounce(); }
          if (b.x + b.r > W) { b.x = W - b.r; b.vx = -Math.abs(b.vx); api.sfx.bounce(); }
          if (b.y - b.r < 0) { b.y = b.r; b.vy = Math.abs(b.vy); api.sfx.bounce(); }

          // Paddle collision
          if (
            b.vy > 0 &&
            b.y + b.r >= paddle.y &&
            b.y - b.r <= paddle.y + paddle.h &&
            b.x >= paddle.x - 4 &&
            b.x <= paddle.x + paddle.w + 4
          ) {
            const hit = (b.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
            const clamped = Math.max(-0.92, Math.min(0.92, hit));
            const angle = -Math.PI / 2 + clamped * 1.05;
            const spd = b.speed;
            b.vx = Math.cos(angle) * spd;
            b.vy = Math.min(-120, Math.sin(angle) * spd);
            b.y = paddle.y - b.r;
            combo = 0;
            api.sfx.bounce();
          }

          // Brick collision
          for (let i = bricks.length - 1; i >= 0; i--) {
            const br = bricks[i];
            if (
              b.x + b.r > br.x &&
              b.x - b.r < br.x + br.w &&
              b.y + b.r > br.y &&
              b.y - b.r < br.y + br.h
            ) {
              const overlapX = Math.min(b.x + b.r - br.x, br.x + br.w - (b.x - b.r));
              const overlapY = Math.min(b.y + b.r - br.y, br.y + br.h - (b.y - b.r));
              if (overlapX < overlapY) b.vx = -b.vx;
              else b.vy = -b.vy;

              br.hp -= 1;
              if (br.hp <= 0) {
                bricks.splice(i, 1);
                combo += 1;
                score += 15 * Math.min(combo, 4);
                burst(br.x + br.w / 2, br.y + br.h / 2, br.color, 9);
                api.sfx.brick(combo);
                if (Math.random() < 0.16) {
                  const types = ['WIDE', 'MULTI', 'SLOW'];
                  powerUps.push({
                    x: br.x + br.w / 2,
                    y: br.y + br.h / 2,
                    vy: 120,
                    type: types[Math.floor(Math.random() * types.length)],
                  });
                }
              } else {
                score += 5;
                shake = 3;
                api.sfx.bounce();
              }
              if (score > best) best = score;
              updateHud();
              break;
            }
          }

          // Bottom miss
          if (b.y - b.r > H) {
            balls.splice(bi, 1);
          }
        }

        if (balls.length === 0) {
          lives -= 1;
          shake = 6;
          combo = 0;
          powerUps = [];
          if (lives <= 0) {
            state = 'over';
            api.sfx.lose();
            const isNew = score > 0 && api.saveBest(score, 'max');
            if (isNew) {
              best = score;
              api.toast(`New Brick Breaker record: ${score}!`);
            }
            ovTitle.textContent = isNew ? 'New High Score!' : 'Game Over';
            ovScore.textContent = `${score}`;
            ovScore.hidden = false;
            ovSub.textContent = `Reached Level ${level}. Ready to smash again?`;
            ovBtn.textContent = 'Play Again';
            overlay.hidden = false;
          } else {
            api.sfx.miss();
            spawnBallOnPaddle();
            ovTitle.textContent = `${lives} ${lives === 1 ? 'life' : 'lives'} left`;
            ovScore.hidden = true;
            ovSub.textContent = 'Click or press Space to launch.';
            ovBtn.textContent = 'Launch';
            overlay.hidden = false;
          }
          updateHud();
        }

        if (bricks.length === 0 && state === 'playing') {
          level += 1;
          score += 100;
          if (score > best) best = score;
          api.saveBest(score, 'max');
          api.sfx.win();
          api.toast(`Level ${level - 1} cleared! +100`);
          buildBricks(level);
          powerUps = [];
          spawnBallOnPaddle();
          ovTitle.textContent = `Level ${level}`;
          ovScore.hidden = true;
          ovSub.textContent = 'Nice clear! Click or press Space to launch.';
          ovBtn.textContent = 'Continue';
          overlay.hidden = false;
          updateHud();
        }
      }

      // Power-ups fall
      for (let i = powerUps.length - 1; i >= 0; i--) {
        const p = powerUps[i];
        p.y += p.vy * sec;
        if (p.y > H + 20) { powerUps.splice(i, 1); continue; }
        if (
          p.y + 10 >= paddle.y &&
          p.y - 10 <= paddle.y + paddle.h &&
          p.x >= paddle.x &&
          p.x <= paddle.x + paddle.w
        ) {
          applyPower(p.type);
          powerUps.splice(i, 1);
        }
      }

      // Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * sec;
        p.y += p.vy * sec;
        p.vy += 180 * sec;
        p.life -= sec * 2.4;
        if (p.life <= 0) particles.splice(i, 1);
      }
    }

    function render() {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      ctx.save();
      if (shake > 0) {
        ctx.translate((Math.random() - 0.5) * shake * 2, (Math.random() - 0.5) * shake * 2);
      }
      ctx.fillStyle = isLight ? '#ece6db' : '#0f1219';
      ctx.fillRect(0, 0, W, H);

      // Bricks
      bricks.forEach((br) => {
        ctx.fillStyle = br.color;
        ctx.globalAlpha = br.hp < br.maxHp ? 0.6 : 1;
        ctx.beginPath();
        ctx.roundRect(br.x, br.y, br.w, br.h, 5);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.24)';
        ctx.fillRect(br.x + 4, br.y + 2, br.w - 8, 3);
        if (br.hp > 1) {
          ctx.strokeStyle = 'rgba(255,255,255,0.75)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(br.x + 1, br.y + 1, br.w - 2, br.h - 2, 5);
          ctx.stroke();
        }
      });
      ctx.globalAlpha = 1;

      // Power-ups
      powerUps.forEach((p) => {
        const col = p.type === 'WIDE' ? '#2dd4bf' : p.type === 'MULTI' ? '#fbbf24' : '#60a5fa';
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.roundRect(p.x - 22, p.y - 9, 44, 18, 9);
        ctx.fill();
        ctx.fillStyle = '#0f1219';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.type, p.x, p.y + 0.5);
      });

      // Paddle
      ctx.fillStyle = paddle.wideTimer > 0 ? '#2dd4bf' : '#fb7185';
      ctx.beginPath();
      ctx.roundRect(paddle.x, paddle.y, paddle.w, paddle.h, 6);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillRect(paddle.x + 10, paddle.y + 2, paddle.w - 20, 3);

      // Balls
      balls.forEach((b) => {
        ctx.fillStyle = isLight ? '#1e293b' : '#f8fafc';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Particles
      particles.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3 * p.life, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    function loop(now) {
      const dt = Math.min(40, now - lastTime);
      lastTime = now;
      update(dt);
      render();
      rafId = requestAnimationFrame(loop);
    }

    function movePaddleToClientX(clientX) {
      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * W;
      paddle.x = Math.max(4, Math.min(W - paddle.w - 4, x - paddle.w / 2));
    }

    const onPointerMove = (e) => movePaddleToClientX(e.clientX);
    const onTouchMove = (e) => {
      if (e.touches.length) movePaddleToClientX(e.touches[0].clientX);
    };
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); keys.left = true; }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); keys.right = true; }
      if (e.key === ' ') { e.preventDefault(); launch(); }
    };
    const onKeyUp = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('touchmove', onTouchMove, { passive: true });
    canvas.addEventListener('click', launch);
    ovBtn.addEventListener('click', launch);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    resetGame();
    lastTime = performance.now();
    rafId = requestAnimationFrame(loop);

    return {
      restart: resetGame,
      unmount() {
        cancelAnimationFrame(rafId);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('touchmove', onTouchMove);
        canvas.removeEventListener('click', launch);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
      },
    };
  },
};

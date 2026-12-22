// Pocket Arcade — Main Hub Controller

import { SITE_CONFIG } from './config.js';
import { storage } from './storage.js';
import { sfx } from './audio.js';
import { snakeGame } from './snake.js';
import { game2048 } from './game2048.js';
import { breakoutGame } from './breakout.js';
import { memoryGame } from './memory.js';
import { minesweeperGame } from './minesweeper.js';
import { tictactoeGame } from './tictactoe.js';

const GAMES = [
  snakeGame,
  game2048,
  breakoutGame,
  memoryGame,
  minesweeperGame,
  tictactoeGame,
];

const $ = (sel) => document.querySelector(sel);

const lobbyView = $('#view-lobby');
const stageView = $('#view-stage');
const gamesGrid = $('#games-grid');
const lobbyCount = $('#lobby-count');
const totalPlayedEl = $('#total-played');
const stageTitle = $('#stage-title');
const stageHud = $('#stage-hud');
const stageHint = $('#stage-hint');
const gameMount = $('#game-mount');
const btnSound = $('#btn-sound');
const btnTheme = $('#btn-theme');
const btnHome = $('#btn-home');
const btnBack = $('#btn-back');
const btnRandom = $('#btn-random');
const btnRestart = $('#btn-restart');
const btnHelp = $('#btn-help');
const helpModal = $('#help-modal');
const helpTitle = $('#help-title');
const helpBody = $('#help-body');
const btnCloseHelp = $('#btn-close-help');
const btnHelpOk = $('#btn-help-ok');
const btnSupport = $('#btn-support');
const btnCreatorSupport = $('#btn-creator-support');
const supportModal = $('#support-modal');
const supportBrand = $('#support-brand');
const supportBody = $('#support-body');
const btnCloseSupport = $('#btn-close-support');
const btnSupportOk = $('#btn-support-ok');
const adLobbyWrap = $('#ad-lobby-wrap');
const adStageWrap = $('#ad-stage-wrap');
const btnResetData = $('#btn-reset-data');
const toastEl = $('#toast');

let activeFilter = 'all';
let activeGame = null;
let activeInstance = null;
let toastTimer = null;

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  storage.setTheme(theme);
}

function applySound(on) {
  btnSound.setAttribute('aria-pressed', String(on));
  btnSound.title = on ? 'Mute sound' : 'Unmute sound';
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2400);
}

function updateTotalPlayed() {
  totalPlayedEl.textContent = String(storage.getTotalPlayed());
}

function renderLobby() {
  const filtered = activeFilter === 'all'
    ? GAMES
    : GAMES.filter((g) => g.category === activeFilter);

  lobbyCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'game' : 'games'} ready`;
  gamesGrid.innerHTML = '';

  filtered.forEach((game) => {
    const best = storage.getBest(game.id);
    const plays = storage.getPlays(game.id);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'game-card';
    card.setAttribute('role', 'listitem');
    card.style.setProperty('--card-accent', game.accent);
    card.innerHTML = `
      <div class="card-art">
        ${game.thumbnailSvg}
        <span class="card-badge">${game.category}</span>
      </div>
      <div class="card-body">
        <div class="card-title-row">
          <h3 class="card-title">${game.name}</h3>
          <span class="card-play">Play →</span>
        </div>
        <p class="card-desc">${game.desc}</p>
        <div class="card-foot">
          <span class="card-best">${game.bestLabel}: <strong class="mono">${game.formatBest(best)}</strong></span>
          <span class="mono">${plays} ${plays === 1 ? 'play' : 'plays'}</span>
        </div>
      </div>
    `;
    card.addEventListener('click', () => {
      sfx.click();
      openGame(game.id);
    });
    gamesGrid.appendChild(card);
  });

  updateTotalPlayed();
}

function setHud(items) {
  stageHud.innerHTML = items
    .map(
      (item) => `
        <div class="hud-pill">
          <span class="hud-k">${item.label}</span>
          <span class="hud-v">${item.value}</span>
        </div>
      `
    )
    .join('');
}

function unmountCurrent() {
  if (activeInstance && typeof activeInstance.unmount === 'function') {
    activeInstance.unmount();
  }
  activeInstance = null;
  gameMount.innerHTML = '';
}

function openGame(gameId) {
  const game = GAMES.find((g) => g.id === gameId);
  if (!game) return;

  unmountCurrent();
  activeGame = game;

  document.documentElement.style.setProperty('--accent', game.accent);
  stageTitle.textContent = game.name;
  stageHint.textContent = game.controlsHint;
  stageHud.innerHTML = '';

  lobbyView.hidden = true;
  stageView.hidden = false;
  window.scrollTo({ top: 0, behavior: 'instant' });

  const api = {
    setHud,
    recordPlay() {
      storage.recordPlay(game.id);
      updateTotalPlayed();
    },
    getBest() {
      return storage.getBest(game.id);
    },
    saveBest(val, mode = game.bestMode || 'max') {
      return storage.setBestIfBetter(game.id, val, mode);
    },
    toast: showToast,
    sfx,
  };

  activeInstance = game.mount(gameMount, api);
}

function goLobby() {
  unmountCurrent();
  activeGame = null;
  helpModal.hidden = true;
  document.documentElement.style.setProperty('--accent', '#2dd4bf');
  stageView.hidden = true;
  lobbyView.hidden = false;
  renderLobby();
}

function openHelp() {
  if (!activeGame) return;
  helpTitle.textContent = `${activeGame.name} — Rules`;
  helpBody.innerHTML = activeGame.rulesHtml;
  helpModal.hidden = false;
  btnHelpOk.focus();
}

function closeHelp() {
  helpModal.hidden = true;
}

function getInitials(name) {
  const clean = (name || 'PA').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}

function applyBranding() {
  const displayName = SITE_CONFIG.ownerNameEn && SITE_CONFIG.ownerNameEn !== 'Your Name'
    ? (SITE_CONFIG.ownerName && SITE_CONFIG.ownerName !== 'اسمك هنا'
      ? `${SITE_CONFIG.ownerName} (${SITE_CONFIG.ownerNameEn})`
      : SITE_CONFIG.ownerNameEn)
    : (SITE_CONFIG.ownerName || 'Your Name');

  const brandEl = document.querySelector('.brand-name');
  if (brandEl) brandEl.textContent = SITE_CONFIG.brandName;
  document.title = `${SITE_CONFIG.brandName} — ${SITE_CONFIG.ownerNameEn} | ألعاب مجانية`;

  const creatorName = $('#creator-name');
  const creatorBio = $('#creator-bio');
  const creatorAvatar = $('#creator-avatar');
  const creatorLinks = $('#creator-links');
  const footerBrand = $('#footer-brand');
  const footerOwner = $('#footer-owner');

  if (creatorName) creatorName.textContent = displayName;
  if (creatorBio) creatorBio.textContent = SITE_CONFIG.bio;
  if (creatorAvatar) creatorAvatar.textContent = getInitials(SITE_CONFIG.ownerNameEn || SITE_CONFIG.brandName);
  if (footerBrand) footerBrand.textContent = SITE_CONFIG.brandName;
  if (footerOwner) footerOwner.textContent = SITE_CONFIG.ownerNameEn || SITE_CONFIG.ownerName;
  if (supportBrand) supportBrand.textContent = SITE_CONFIG.brandName;

  if (creatorLinks) {
    creatorLinks.innerHTML = '';
    const labels = {
      youtube: 'YouTube',
      tiktok: 'TikTok',
      instagram: 'Instagram',
      github: 'GitHub',
      linkedin: 'LinkedIn',
      website: 'Website',
    };
    Object.entries(SITE_CONFIG.socials || {}).forEach(([key, url]) => {
      if (!url) return;
      const a = document.createElement('a');
      a.className = 'social-pill';
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = labels[key] || key;
      creatorLinks.appendChild(a);
    });
    if (SITE_CONFIG.contactEmail) {
      const a = document.createElement('a');
      a.className = 'social-pill';
      a.href = `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(`${SITE_CONFIG.brandName} — Contact`)}`;
      a.textContent = `✉ ${SITE_CONFIG.contactEmail}`;
      a.title = 'Send an email';
      creatorLinks.appendChild(a);
    }
  }

  // Show/hide Support buttons based on config
  const showSupport = Boolean(SITE_CONFIG.support?.enabled);
  if (btnSupport) btnSupport.hidden = !showSupport;
  if (btnCreatorSupport) btnCreatorSupport.hidden = !showSupport;
}

function setupAdSlots() {
  const ads = SITE_CONFIG.ads || {};
  const targets = [
    { el: adLobbyWrap, slot: ads.slots?.lobbyBanner, label: 'Lobby Ad Slot (Responsive)' },
    { el: adStageWrap, slot: ads.slots?.stageBanner, label: 'Game Stage Ad Slot (Responsive)' },
  ];

  if (ads.enabled && ads.publisherId && !ads.publisherId.includes('XXXX')) {
    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ads.publisherId)}`;
    document.head.appendChild(script);

    targets.forEach(({ el, slot }) => {
      if (!el || !slot) return;
      el.hidden = false;
      el.innerHTML = `<ins class="adsbygoogle" style="display:block;width:100%" data-ad-client="${ads.publisherId}" data-ad-slot="${slot}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch {}
    });
  } else if (ads.showPlaceholders) {
    targets.forEach(({ el, label }) => {
      if (!el) return;
      el.hidden = false;
      el.innerHTML = `<div class="ad-placeholder"><strong>Ad Space</strong><span>${label} — Configure in js/config.js after Google AdSense approval</span></div>`;
    });
  } else {
    targets.forEach(({ el }) => { if (el) el.hidden = true; });
  }
}

function openSupport() {
  const sup = SITE_CONFIG.support || {};
  const items = [];
  if (sup.buyMeACoffee) {
    items.push(`<a class="support-item" href="${sup.buyMeACoffee}" target="_blank" rel="noopener noreferrer"><span>☕ Buy Me a Coffee</span><span>→</span></a>`);
  }
  if (sup.paypal) {
    items.push(`<a class="support-item" href="${sup.paypal}" target="_blank" rel="noopener noreferrer"><span>💳 PayPal</span><span>→</span></a>`);
  }
  if (sup.instapayOrWallet || sup.instapayLink) {
    const addr = sup.instapayOrWallet || '';
    const link = sup.instapayLink || '';
    items.push(`
      <div class="support-item" style="flex-direction:column;align-items:stretch;gap:10px;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <span>📱 InstaPay</span>
          ${addr ? `
            <span style="display:inline-flex;align-items:center;gap:8px;max-width:100%;">
              <span class="mono" id="instapay-addr" style="font-size:0.82rem;word-break:break-all;">${addr}</span>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-instapay">Copy</button>
            </span>
          ` : ''}
        </div>
        ${link
          ? `<a class="btn btn-primary" href="${link}" target="_blank" rel="noopener noreferrer" style="width:100%;">Open InstaPay →</a>`
          : `<button type="button" class="btn btn-primary" id="btn-open-instapay" style="width:100%;">Open InstaPay →</button>
             <div style="font-size:0.78rem;color:var(--text-muted);text-align:center;">
               اضغط لنسخ العنوان ثم افتح تطبيق InstaPay (ولفتح الحساب مباشرة أضف رابط <code>ipn.eg</code> في <code>js/config.js</code>)
             </div>`
        }
      </div>
    `);
  }

  if (SITE_CONFIG.contactEmail) {
    const mailHref = `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(`${SITE_CONFIG.brandName} — Support & Contact`)}`;
    items.push(`
      <a class="support-item" href="${mailHref}" style="flex-wrap:wrap;">
        <span>✉️ Email</span>
        <span class="mono" style="font-size:0.82rem;word-break:break-all;color:var(--accent);">${SITE_CONFIG.contactEmail} →</span>
      </a>
    `);
  }

  supportBody.innerHTML = items.length
    ? `<p>شكراً لدعمك لـ <strong>${SITE_CONFIG.ownerNameEn}</strong>! أي مساهمة بتساعدني أطور ألعاب جديدة وأحافظ على الموقع مجاني للجميع:</p><div class="support-list">${items.join('')}</div>`
    : `<div class="support-note">ادعم <strong>${SITE_CONFIG.ownerNameEn}</strong> عبر <strong>InstaPay</strong> — لإضافة عنوان الدفع الفعلي، ضعه في حقل <code>support.instapayOrWallet</code> داخل ملف <code>js/config.js</code> (مثال: <code>mohamed@instapay</code>).</div>`;

  const copyInstapay = (btnEl) => {
    const val = sup.instapayOrWallet;
    if (!val) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(val).then(() => {
        if (btnEl) {
          const prev = btnEl.textContent;
          btnEl.textContent = 'Copied!';
          setTimeout(() => { btnEl.textContent = prev; }, 1800);
        }
        showToast('تم نسخ عنوان InstaPay — افتح التطبيق وحوّل');
      }).catch(() => showToast(val));
    } else {
      showToast(val);
    }
  };

  supportBody.querySelector('#btn-copy-instapay')?.addEventListener('click', (e) => {
    copyInstapay(e.currentTarget);
  });
  supportBody.querySelector('#btn-open-instapay')?.addEventListener('click', (e) => {
    copyInstapay(e.currentTarget);
  });

  supportModal.hidden = false;
  btnSupportOk.focus();
}

function closeSupport() {
  supportModal.hidden = true;
}

// Event bindings
document.querySelectorAll('.filter-tabs .tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.filter-tabs .tab').forEach((t) => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    activeFilter = tab.dataset.filter;
    sfx.click();
    renderLobby();
  });
});

btnSound.addEventListener('click', () => {
  const next = !sfx.isEnabled();
  sfx.setEnabled(next);
  applySound(next);
  showToast(next ? 'Sound on' : 'Sound muted');
});

btnTheme.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  sfx.click();
});

btnHome.addEventListener('click', () => {
  sfx.click();
  goLobby();
});

btnBack.addEventListener('click', () => {
  sfx.click();
  goLobby();
});

btnRandom.addEventListener('click', () => {
  const pick = GAMES[Math.floor(Math.random() * GAMES.length)];
  sfx.bonus();
  openGame(pick.id);
});

btnRestart.addEventListener('click', () => {
  if (activeInstance && typeof activeInstance.restart === 'function') {
    sfx.click();
    activeInstance.restart();
    showToast('Game restarted');
  }
});

btnHelp.addEventListener('click', () => {
  sfx.click();
  openHelp();
});

btnCloseHelp.addEventListener('click', closeHelp);
btnHelpOk.addEventListener('click', closeHelp);
helpModal.addEventListener('click', (e) => {
  if (e.target === helpModal) closeHelp();
});

btnSupport?.addEventListener('click', () => {
  sfx.click();
  openSupport();
});
btnCreatorSupport?.addEventListener('click', () => {
  sfx.click();
  openSupport();
});
btnCloseSupport?.addEventListener('click', closeSupport);
btnSupportOk?.addEventListener('click', closeSupport);
supportModal?.addEventListener('click', (e) => {
  if (e.target === supportModal) closeSupport();
});

btnResetData.addEventListener('click', () => {
  if (window.confirm('Clear all saved high scores and play counts?')) {
    storage.resetAll();
    renderLobby();
    showToast('Stats cleared');
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!helpModal.hidden) {
      closeHelp();
    } else if (!supportModal.hidden) {
      closeSupport();
    } else if (activeGame) {
      goLobby();
    }
    return;
  }
  if ((e.key === 'r' || e.key === 'R') && activeGame && helpModal.hidden && supportModal.hidden) {
    if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (activeInstance && typeof activeInstance.restart === 'function') {
      activeInstance.restart();
      showToast('Game restarted');
    }
  }
});

// Boot
applyTheme(storage.getTheme());
applySound(sfx.isEnabled());
applyBranding();
setupAdSlots();
renderLobby();

// Register Service Worker for offline play & PWABuilder / Android install
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

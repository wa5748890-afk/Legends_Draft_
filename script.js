// ========================= SOUND ENGINE =========================
class SoundEngine {
  constructor() {
    this.ctx = null;
  }
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }
  playTick() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.03, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }
  playSelect() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
  }
  playError() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
  }
}
const sounds = new SoundEngine();

// ========================= STATIC DATA =========================

const flagMap = {
  "Portugal": "pt", "Netherlands": "nl", "Argentina": "ar", "Italy": "it",
  "Spain": "es", "France": "fr", "Brazil": "br", "Germany": "de",
  "England": "gb-eng", "Croatia": "hr", "Egypt": "eg", "Mexico": "mx",
  "South Korea": "kr", "Uruguay": "uy", "Belgium": "be", "Colombia": "co",
  "Morocco": "ma", "Senegal": "sn", "Japan": "jp", "USA": "us",
  "Chile": "cl", "Nigeria": "ng", "Cameroon": "cm"
};

const shirtMap = {
  "Portugal": "#8b0000", "Netherlands": "#e67300", "Argentina": "#75aadb",
  "Italy": "#0047AB", "Spain": "#C60B1E", "France": "#002395",
  "Brazil": "#FFDF00", "Germany": "#FFFFFF", "England": "#FFFFFF",
  "Croatia": "#FF0000", "Egypt": "#CE1126", "Mexico": "#006847",
  "South Korea": "#C60C30", "Uruguay": "#5CBFEB", "Belgium": "#E30613",
  "Colombia": "#FCD116", "Morocco": "#C1272D", "Senegal": "#FFFFFF",
  "Japan": "#000555", "USA": "#FFFFFF", "Chile": "#D52B1E",
  "Nigeria": "#008751", "Cameroon": "#007A5E"
};

const MODES = [
  { id: 'CLASSIC', name: 'كلاسيك', desc: 'ابني تشكيلتك بـ 15 لفة.', cls: 'mode-classic' },
  { id: 'VERSUS', name: 'مواجهة', desc: 'ابني تشكيلة وواجه خصم ذكاء اصطناعي!', cls: 'mode-versus' },
  { id: 'SPEED', name: 'تحدي السرعة', desc: '60 ثانية. لفات غير محدودة. كن سريعاً!', cls: 'mode-speed' },
  { id: 'HARDCORE', name: 'هاردكور', desc: '11 لفة فقط. غير مسموح بالخطأ.', cls: 'mode-hardcore' },
  { id: 'CHEMISTRY', name: 'التناغم', desc: 'لاعبين من نفس البلد يزيدون التقييم.', cls: 'mode-chemistry' },
  { id: 'BLIND', name: 'درافت أعمى', desc: 'الطاقات والوجوه مخفية حتى تختار!', cls: 'mode-blind' }
];

const MODE_LABELS = {
  CLASSIC: 'كلاسيك', VERSUS: 'مواجهة', SPEED: 'تحدي السرعة',
  HARDCORE: 'هاردكور', CHEMISTRY: 'التناغم', BLIND: 'درافت أعمى'
};

const fieldRows = [
  [{ pos: 'LW', idx: 0 }, { pos: 'ST', idx: 1 }, { pos: 'RW', idx: 2 }],
  [{ pos: 'LM', idx: 3 }, { pos: 'CM', idx: 4 }, { pos: 'RM', idx: 5 }],
  [{ pos: 'LB', idx: 6 }, { pos: 'CB', idx: 7 }, { pos: 'CB', idx: 8 }, { pos: 'RB', idx: 9 }],
  [{ pos: 'GK', idx: 10 }]
];

const posMap = {
  'LW': 0, 'ST': 1, 'RW': 2,
  'LM': 3, 'CM': 4, 'RM': 5,
  'LB': 6, 'RB': 9, 'GK': 10
};

// ========================= APP STATE =========================

const root = document.getElementById('root');

let screen = 'MENU';
let mode = null;

let rollsLeft = 15;
let isRolling = false;
let currentTeam = null;
let choices = [];
let squad = Array(11).fill(null);
let timeLeft = null;
let opponentSquad = null;
let cheatCode = '';
let rollIntervalId = null;
let timerIntervalId = null;

function esc(str) {
  const div = document.createElement('div');
  div.textContent = str == null ? '' : String(str);
  return div.innerHTML;
}

// ========================= GAME HELPERS =========================

function checkCanPlace(pos) {
  if (pos === 'CB') return !squad[7] || !squad[8];
  const idx = posMap[pos];
  return !squad[idx];
}

function calculateOverall(team) {
  const filled = team.filter(p => p !== null);
  if (filled.length === 0) return 0;
  let sum = filled.reduce((acc, p) => acc + (p.overall || 0), 0);

  if (mode === 'CHEMISTRY') {
    const countryCounts = {};
    filled.forEach(p => {
      if (p.country) countryCounts[p.country] = (countryCounts[p.country] || 0) + 1;
    });
    let chemBonus = 0;
    Object.values(countryCounts).forEach(count => {
      if (count > 1) chemBonus += count * 2;
    });
    sum += chemBonus;
  }

  return Math.round(sum / team.length);
}

function isComplete() {
  return squad.every(p => p !== null);
}

function hasPlaceableChoices() {
  return choices.some(p => checkCanPlace(p.position));
}

function isGameOver() {
  return (rollsLeft === 0 && !isComplete() && !hasPlaceableChoices() && mode !== 'SPEED') ||
         (mode === 'SPEED' && timeLeft === 0 && !isComplete());
}

function getMatchResult() {
  if (isComplete() && mode === 'VERSUS' && opponentSquad) {
    const my = calculateOverall(squad);
    const opp = calculateOverall(opponentSquad);
    if (my > opp) return 'WIN';
    if (my < opp) return 'LOSS';
    return 'DRAW';
  }
  return null;
}

function startGame(selectedMode) {
  mode = selectedMode;
  const initialRolls = mode === 'HARDCORE' ? 11 : (mode === 'SPEED' ? 999 : 15);
  rollsLeft = initialRolls;
  isRolling = false;
  currentTeam = null;
  choices = [];
  squad = Array(11).fill(null);
  timeLeft = mode === 'SPEED' ? 60 : null;
  opponentSquad = null;
  cheatCode = '';
  screen = 'GAME';
  clearTimers();
  if (mode === 'SPEED') startSpeedTimer();
  render();
}

function clearTimers() {
  if (rollIntervalId) { clearInterval(rollIntervalId); rollIntervalId = null; }
  if (timerIntervalId) { clearInterval(timerIntervalId); timerIntervalId = null; }
}

function startSpeedTimer() {
  if (timerIntervalId) clearInterval(timerIntervalId);
  timerIntervalId = setInterval(() => {
    if (isComplete() || timeLeft === null || timeLeft <= 0) {
      clearInterval(timerIntervalId);
      timerIntervalId = null;
      return;
    }
    timeLeft -= 1;
    render();
    if (timeLeft <= 0) {
      clearInterval(timerIntervalId);
      timerIntervalId = null;
    }
  }, 1000);
}

function selectPlayer(player) {
  if (player.position === 'CB') {
    if (!squad[7]) squad[7] = player;
    else if (!squad[8]) squad[8] = player;
  } else {
    const idx = posMap[player.position];
    squad[idx] = player;
  }
  choices = [];
  currentTeam = null;
  render();

  if (isComplete()) {
    setTimeout(() => {
      if (mode === 'VERSUS' && !opponentSquad) {
        generateOpponent();
      }
      render();
    }, mode === 'VERSUS' ? 1000 : 0);
  }
}

function generateOpponent() {
  const botSquad = [];
  const posList = ['LW', 'ST', 'RW', 'LM', 'CM', 'RM', 'LB', 'CB', 'CB', 'RB', 'GK'];
  posList.forEach(pos => {
    let playerFound = false;
    let guard = 0;
    while (!playerFound && guard < 500) {
      guard++;
      const rTeam = teamsDB[Math.floor(Math.random() * teamsDB.length)];
      const p = rTeam.players.find(x => x.position === pos);
      if (p) {
        botSquad.push(Object.assign({}, p, { country: rTeam.country, year: rTeam.year }));
        playerFound = true;
      }
    }
  });
  opponentSquad = botSquad;
}

function handleRoll() {
  sounds.init();
  if (rollsLeft <= 0 && mode !== 'SPEED') return;
  if (isRolling || isComplete()) return;
  if (mode !== 'SPEED') rollsLeft -= 1;

  isRolling = true;
  choices = [];
  render();

  let count = 0;
  if (rollIntervalId) clearInterval(rollIntervalId);
  rollIntervalId = setInterval(() => {
    sounds.playTick();
    const randomTeam = teamsDB[Math.floor(Math.random() * teamsDB.length)];
    currentTeam = { country: randomTeam.country, year: randomTeam.year };
    count++;
    render();
    if (count > 12) {
      clearInterval(rollIntervalId);
      rollIntervalId = null;
      isRolling = false;
      sounds.playSelect();

      let selectedPlayers = [];
      if (cheatCode === 'Renad2011') {
        const allPlayers = teamsDB.flatMap(t => t.players.map(p => Object.assign({}, p, { country: t.country, year: t.year })));
        const allPositions = [...Object.keys(posMap), 'CB'];
        const missingPos = allPositions.filter(pos => checkCanPlace(pos));
        const targetPos = missingPos.sort(() => 0.5 - Math.random()).slice(0, 4);

        selectedPlayers = targetPos.map(pos => {
          const playersForPos = allPlayers.filter(p => p.position === pos).sort((a, b) => (b.overall || 0) - (a.overall || 0));
          return playersForPos[0];
        }).filter(Boolean);

        const bestOverall = allPlayers.sort((a, b) => (b.overall || 0) - (a.overall || 0));
        let i = 0;
        while (selectedPlayers.length < 4 && i < bestOverall.length) {
          if (!selectedPlayers.some(p => p.name === bestOverall[i].name)) {
            selectedPlayers.push(bestOverall[i]);
          }
          i++;
        }
        if (selectedPlayers[0]) {
          currentTeam = { country: selectedPlayers[0].country || 'un', year: selectedPlayers[0].year || 2024 };
        }
      } else {
        const allPlayers = teamsDB.flatMap(t => t.players.map(p => Object.assign({}, p, { country: t.country, year: t.year })));
        const missingPosPlayers = allPlayers.filter(p => checkCanPlace(p.position));
        selectedPlayers = missingPosPlayers.sort(() => 0.5 - Math.random()).slice(0, 4);
        if (selectedPlayers.length > 0) {
          currentTeam = { country: selectedPlayers[0].country || 'un', year: selectedPlayers[0].year || 2024 };
        } else {
          currentTeam = null;
        }
      }

      selectedPlayers = selectedPlayers.map(p => Object.assign({}, p, { id: Math.random().toString() }));
      choices = selectedPlayers;
      render();
    }
  }, 60);
}

function restart() {
  sounds.init();
  const initialRolls = mode === 'HARDCORE' ? 11 : (mode === 'SPEED' ? 999 : 15);
  rollsLeft = initialRolls;
  squad = Array(11).fill(null);
  choices = [];
  currentTeam = null;
  isRolling = false;
  timeLeft = mode === 'SPEED' ? 60 : null;
  opponentSquad = null;
  clearTimers();
  if (mode === 'SPEED') startSpeedTimer();
  render();
}

function exitToMenu() {
  clearTimers();
  screen = 'MENU';
  mode = null;
  render();
}

// ========================= RENDERING =========================

function render() {
  if (screen === 'MENU') {
    renderMenu();
  } else {
    renderGame();
  }
}

function renderMenu() {
  root.innerHTML = `
    <div class="menu-screen" dir="rtl">
      <div class="menu-texture"></div>
      <h1 class="menu-title">اختر المود</h1>
      <div class="modes-grid">
        ${MODES.map((m, i) => `
          <div class="mode-card ${m.cls}" data-mode="${m.id}" style="animation-delay:${i * 0.1}s">
            <div class="mode-card-inner">
              <h2 class="mode-card-title">${esc(m.name)}</h2>
              <p class="mode-card-desc">${esc(m.desc)}</p>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  root.querySelectorAll('.mode-card').forEach(el => {
    el.addEventListener('click', () => {
      sounds.playSelect();
      startGame(el.dataset.mode);
    });
  });
}

function playerCardHtml(player, opts) {
  opts = opts || {};
  const isChoice = !!opts.isChoice;
  const canPlace = opts.canPlace !== false;
  const isBlind = !!opts.isBlind;

  let rarityClass = '';
  if (!isBlind) {
    if (player.overall >= 95) rarityClass = 'rarity-95';
    else if (player.overall >= 90) rarityClass = 'rarity-90';
    else if (player.overall >= 85) rarityClass = 'rarity-85';
  } else {
    rarityClass = 'blind';
  }

  const shirtColor = player.country ? (shirtMap[player.country] || '#555') : '#555';
  const code = player.country ? flagMap[player.country] : null;

  const flagHtml = code
    ? `<img src="https://flagcdn.com/w40/${code}.png" alt="${esc(player.country)}" class="card-flag" />`
    : `<span class="card-flag-fallback">${esc(player.country || '')}</span>`;

  const isDarkHair = (player.name || '').length % 2 === 0;
  const hairColor = isDarkHair ? '#3E2723' : '#FFD54F';
  const skinColor = (player.name || '').length % 3 === 0 ? '#8D6E63' : '#FFE0B2';

  const avatarHtml = isBlind
    ? `<div class="card-avatar-unknown">?</div>`
    : `<div class="card-avatar-face">
         <div class="card-hair" style="background-color:${hairColor}"></div>
         <div class="card-skin" style="background-color:${skinColor}">
           <div class="card-eye card-eye-l"></div>
           <div class="card-eye card-eye-r"></div>
           <div class="card-mouth"></div>
         </div>
       </div>`;

  const clickableClass = isChoice ? 'clickable' : '';
  const dataAttrs = isChoice ? `data-player-id="${esc(player.id)}" data-can-place="${canPlace}"` : '';

  return `
    <div class="player-card-wrap">
      <div class="player-card ${clickableClass} ${rarityClass}" ${dataAttrs}>
        <div class="card-overall ${isBlind ? 'blind-text' : ''}">${isBlind ? '?' : player.overall}</div>
        <div class="card-top-right">
          <div class="card-avatar">${avatarHtml}</div>
          <span class="card-position ${isBlind ? 'blind-text' : ''}">${esc(player.position)}</span>
        </div>
        <div class="card-mid">
          ${flagHtml}
          <div class="card-shirt" style="background-color:${shirtColor}"></div>
        </div>
        <div class="card-name-bar ${isBlind ? 'blind-bg' : ''}">
          <span class="${isBlind ? 'blind-text' : ''}">${isBlind ? 'UNKNOWN' : esc(player.name)}</span>
        </div>
      </div>
      ${isChoice && !canPlace ? `
        <div class="card-filled-overlay">
          <span>POSITION<br/>FILLED</span>
        </div>
      ` : ''}
    </div>
  `;
}

function renderGame() {
  const myOverall = calculateOverall(squad);
  const oppOverall = opponentSquad ? calculateOverall(opponentSquad) : 0;
  const complete = isComplete();
  const gameOver = isGameOver();
  const matchResult = getMatchResult();
  const versus = mode === 'VERSUS';

  let teamDisplayHtml;
  if (currentTeam) {
    const code = flagMap[currentTeam.country] || 'un';
    teamDisplayHtml = `
      <div class="team-flag-box"><img src="https://flagcdn.com/w80/${code}.png" alt="${esc(currentTeam.country)}" /></div>
      <div class="team-year-box"><span>${esc(currentTeam.year)}</span></div>
    `;
  } else {
    teamDisplayHtml = `<div class="team-empty-box"><span>---</span></div>`;
  }

  const rollDisabled = (rollsLeft <= 0 && mode !== 'SPEED') || isRolling || complete || (mode === 'SPEED' && timeLeft === 0);

  root.innerHTML = `
    <div class="game-screen">
      <div class="control-panel">
        <div class="mode-title-box">
          <h2>${esc(MODE_LABELS[mode])}</h2>
          ${mode === 'CHEMISTRY' ? `<p>نفس البلد = زيادة التناغم</p>` : ''}
        </div>

        ${mode !== 'SPEED'
          ? `<div class="rolls-left" dir="rtl">${rollsLeft} متبقية</div>`
          : `<div class="time-left" dir="rtl">${timeLeft} ثانية</div>`
        }

        <button id="rollBtn" class="roll-btn" ${rollDisabled ? 'disabled' : ''}>
          <span>${choices.length > 0 ? 'إعادة لف' : 'لف'}</span>
        </button>

        <div class="team-display">${teamDisplayHtml}</div>

        <button id="restartBtn" class="panel-btn restart-btn">إعادة</button>
        <button id="exitBtn" class="panel-btn exit-btn">خروج</button>

        <input id="cheatInput" type="text" class="search-input" placeholder="بحث..." value="${esc(cheatCode)}" dir="rtl" />
      </div>

      ${choices.length > 0 && !isRolling && !complete ? `
        <div class="choices-popup">
          ${choices.map(p => playerCardHtml(p, { isChoice: true, canPlace: checkCanPlace(p.position), isBlind: mode === 'BLIND' })).join('')}
        </div>
      ` : ''}

      <div class="squad-field ${versus ? 'versus-mode' : ''}">
        <div class="squad-overall" dir="rtl">التقييم ${myOverall}</div>
        <div class="field-rows ${versus ? 'versus-scale' : ''}">
          ${fieldRows.map(row => `
            <div class="field-row ${versus ? 'versus-gap' : ''}">
              ${row.map(slot => `
                <div class="slot">
                  ${squad[slot.idx]
                    ? `<div class="slot-filled">${playerCardHtml(squad[slot.idx], { isChoice: false })}</div>`
                    : `<div class="slot-empty"><span>${esc(slot.pos)}</span></div>`
                  }
                </div>
              `).join('')}
            </div>
          `).join('')}
        </div>
      </div>

      ${versus && opponentSquad ? `
        <div class="opponent-panel">
          <div class="opponent-overall" dir="rtl">التقييم ${oppOverall}</div>
          <div class="field-rows versus-scale">
            ${fieldRows.map(row => `
              <div class="field-row versus-gap">
                ${row.map(slot => `
                  <div class="slot">
                    ${opponentSquad[slot.idx] ? `<div class="slot-filled-plain" style="animation-delay:${slot.idx * 0.1}s">${playerCardHtml(opponentSquad[slot.idx], { isChoice: false })}</div>` : ''}
                  </div>
                `).join('')}
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      ${complete && !versus ? `
        <div class="overlay-backdrop overlay-complete">
          <h2>اكتملت التشكيلة!</h2>
          <p>التقييم النهائي: <span class="final-score">${myOverall}</span></p>
          <button id="playAgainBtn" class="overlay-action-btn btn-green">العب مرة أخرى</button>
        </div>
      ` : ''}

      ${complete && versus && opponentSquad ? `
        <div class="overlay-backdrop overlay-versus ${matchResult === 'WIN' ? 'win' : matchResult === 'LOSS' ? 'loss' : 'draw'}">
          <h2 class="${matchResult === 'WIN' ? 'win' : matchResult === 'LOSS' ? 'loss' : 'draw'}">
            ${matchResult === 'WIN' ? 'أنت فزت!' : matchResult === 'LOSS' ? 'لقد خسرت!' : 'تعادل!'}
          </h2>
          <div class="score-row">
            <span class="mine">${myOverall}</span>
            <span class="vs">ضد</span>
            <span class="theirs">${oppOverall}</span>
          </div>
          <button id="rematchBtn" class="overlay-action-btn btn-blue">إعادة المباراة</button>
        </div>
      ` : ''}

      ${gameOver ? `
        <div class="overlay-backdrop overlay-gameover">
          <h2>نهاية اللعبة</h2>
          <p>${mode === 'SPEED' ? 'انتهى الوقت!' : 'لقد نفذت لفاتك!'}</p>
          <button id="tryAgainBtn" class="overlay-action-btn btn-red">حاول مرة أخرى</button>
        </div>
      ` : ''}
    </div>
  `;

  // Attach event listeners
  const rollBtn = document.getElementById('rollBtn');
  if (rollBtn) rollBtn.addEventListener('click', handleRoll);

  const restartBtn = document.getElementById('restartBtn');
  if (restartBtn) restartBtn.addEventListener('click', restart);

  const exitBtn = document.getElementById('exitBtn');
  if (exitBtn) exitBtn.addEventListener('click', exitToMenu);

  const cheatInput = document.getElementById('cheatInput');
  if (cheatInput) {
    cheatInput.addEventListener('input', (e) => {
      cheatCode = e.target.value;
    });
    // keep focus/cursor position on re-render
    cheatInput.focus();
    const val = cheatInput.value;
    cheatInput.value = '';
    cheatInput.value = val;
  }

  root.querySelectorAll('.choices-popup .player-card.clickable').forEach(el => {
    el.addEventListener('click', () => {
      const canPlace = el.dataset.canPlace === 'true';
      const playerId = el.dataset.playerId;
      if (canPlace) {
        const player = choices.find(p => p.id === playerId);
        if (player) {
          sounds.playSelect();
          selectPlayer(player);
        }
      } else {
        sounds.playError();
      }
    });
  });

  const playAgainBtn = document.getElementById('playAgainBtn');
  if (playAgainBtn) playAgainBtn.addEventListener('click', restart);

  const rematchBtn = document.getElementById('rematchBtn');
  if (rematchBtn) rematchBtn.addEventListener('click', restart);

  const tryAgainBtn = document.getElementById('tryAgainBtn');
  if (tryAgainBtn) tryAgainBtn.addEventListener('click', restart);
}

// ========================= INIT =========================
render();

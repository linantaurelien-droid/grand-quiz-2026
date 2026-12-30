const socket = io();
const $ = (id) => document.getElementById(id);

let room = null;
let answered = false;
let removed = [];
let ticker = null;
let shownQuestion = null;
let lastTickSec = null;
let soundEnabled = false;
let audioCtx = null;
let tvMode = false;

const sections = ['home', 'lobby', 'game', 'review', 'checkpoint', 'reveal', 'finished'];
const JOKER_LABEL = { fifty: '✂️ 50/50', double: '✨ ×2', chrono: '⚡ -10s' };

function beep(freq = 660, duration = 0.09, type = 'sine', gainVal = 0.08) {
  if (!soundEnabled) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = gainVal;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (_) {}
}

function toast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add('hidden'), 2800);
}

function show(id) {
  sections.forEach((s) => $(s)?.classList.toggle('hidden', s !== id));
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function isHost() {
  return Boolean(room && socket.id === room.hostId);
}

$('soundToggle').onclick = () => {
  soundEnabled = !soundEnabled;
  $('soundToggle').textContent = soundEnabled ? '🔊 Son ON' : '🔇 Son OFF';
  if (soundEnabled) beep(880, 0.08, 'triangle', 0.07);
};

$('tvToggle').onclick = () => {
  tvMode = !tvMode;
  document.body.classList.toggle('tv-mode', tvMode);
  $('tvToggle').textContent = tvMode ? '📱 Vue Joueur' : '📺 Mode TV';
};

$('create').onclick = () => {
  const name = ($('nickname')?.value || '').trim();
  if (!name) return toast('Entre ton pseudo animateur.');
  socket.emit('room:create', { name }, (r) => {
    if (!r?.ok) toast(r?.error || 'Erreur création.');
    else toast(`Salon ${r.code} créé.`);
  });
};

$('join').onclick = () => {
  const code = ($('roomcode')?.value || '').trim();
  const name = ($('joinNickname')?.value || '').trim() || ($('nickname')?.value || '').trim();
  if (!code) return toast('Entre le code à 6 chiffres.');
  if (!name) return toast('Entre un pseudo.');
  socket.emit('room:join', { code, name }, (r) => {
    if (!r?.ok) toast(r?.error || 'Impossible de rejoindre.');
  });
};

$('start').onclick = () => socket.emit('game:start');
$('hostNext').onclick = () => socket.emit('host:next');
$('hostNextFromReveal').onclick = () => socket.emit('host:next');
$('hostCheckpoint').onclick = () => socket.emit('host:checkpoint');
$('hostCheckpointFromReveal').onclick = () => socket.emit('host:checkpoint');
$('hostResume').onclick = () => socket.emit('host:resume');
$('confirmReview').onclick = () => socket.emit('host:review:confirm');
document.querySelectorAll('[data-host-finish]').forEach((b) => {
  b.onclick = () => socket.emit('host:finish');
});

socket.on('connect_error', () => toast('Connexion serveur indisponible.'));
socket.on('joker:message', toast);
socket.on('joker:effect', (e) => {
  if (e.joker === 'fifty') {
    removed = e.remove || [];
    document.querySelectorAll('.answer').forEach((b) => {
      b.classList.toggle('removed', removed.includes(+b.dataset.choice));
    });
    $('jokerNote').textContent = '2 mauvaises réponses retirées.';
  }
});

socket.on('room:update', (r) => {
  const prev = room?.status;
  room = r;
  if (prev !== 'reveal' && r.status === 'reveal') beep(987.77, 0.14, 'triangle', 0.08);
  if (prev !== 'finished' && r.status === 'finished') beep(783.99, 0.22, 'triangle', 0.09);
  renderRoom();
});

function renderRoundSteps(activeIdx) {
  const steps = $('roundSteps')?.children;
  if (!steps) return;
  Array.from(steps).forEach((el, i) => {
    el.classList.toggle('done', i < activeIdx);
    el.classList.toggle('active', i === activeIdx);
  });
}

function scoreLine(p, i) {
  const used = (p.usedJokers || []).map((k) => JOKER_LABEL[k] || k).join(', ') || 'aucun';
  return `<div class="scoreline"><div><span>${['🥇', '🥈', '🥉'][i] || '•'} ${esc(p.name)}</span><div class="muted tiny">✓ ${p.correctCount || 0} · jokers : ${esc(used)}</div></div><b>${p.score} pts</b></div>`;
}

function renderRoom() {
  if (!room) return;
  const host = isHost();
  $('tvToggle')?.classList.toggle('hidden', !host);

  if (room.status === 'lobby') {
    show('lobby');
    $('codeDisplay').textContent = room.code;
    const hostRow = room.hostPlayer ? `<div class="player"><span>👑 ${esc(room.hostPlayer.name)}</span><b>Hors jeu</b></div>` : '';
    const rows = room.players.map((p) => `<div class="player"><span>${esc(p.name)}</span><b>Prêt</b></div>`).join('');
    $('players').innerHTML = hostRow + rows;
    $('start').classList.toggle('hidden', !host);
    $('start').disabled = room.players.length < 1;
    $('lobbyHint').textContent = host
      ? (room.players.length < 1 ? 'En attente d’au moins 1 joueur.' : 'Prêt à lancer.')
      : 'En attente du lancement…';
  } else if (room.status === 'playing') {
    show('game');
    $('hostControls').classList.toggle('hidden', !host);
    renderRoundSteps(room.roundIndex);
    renderQuestion();
    renderScores();
    renderJokerFeed();
  } else if (room.status === 'review') {
    show('review');
    renderReview(host);
  } else if (room.status === 'checkpoint') {
    show('checkpoint');
    renderCheckpoint(host);
  } else if (room.status === 'reveal') {
    show('reveal');
    renderReveal(host);
    renderScores();
    renderJokerFeed();
  } else if (room.status === 'finished') {
    show('finished');
    const sorted = [...room.players].sort((a, b) => b.score - a.score || b.correctCount - a.correctCount);
    $('winner').textContent = `${sorted[0]?.name || 'Personne'} remporte la partie !`;
    $('finalScores').innerHTML = sorted.map((p, i) => scoreLine(p, i)).join('');
  }
}

function renderQuestion() {
  const q = room.question;
  if (!q) return;
  const host = isHost();

  if (shownQuestion !== q.number) {
    shownQuestion = q.number;
    lastTickSec = null;
    answered = room.answeredBy.includes(socket.id);
    removed = [];
    $('jokerNote').textContent = '';
    $('answers').innerHTML = '';
    beep(587.33, 0.08, 'sine', 0.06);
  }

  const basePts = q.level === 3 ? 2 : 1;
  $('round').textContent = `MANCHE ${q.roundIndex + 1}/5 · Q${q.roundQuestion}/10`;
  $('roundTitle').textContent = q.roundTitle;
  $('roundRule').textContent = q.type === 'open' ? 'RÉPONSE LIBRE' : (q.roundIndex === 4 ? '×2 RAPIDE' : 'STANDARD');
  $('category').textContent = q.cat.toUpperCase();
  $('level').textContent = `${q.level === 3 ? 'DIFFICILE' : 'MOYEN'} · ${basePts} PT${basePts > 1 ? 'S' : ''}`;
  $('question').textContent = q.q;

  if (!$('answers').children.length) {
    if (host) {
      $('answers').innerHTML = `<div class="muted tiny">Animateur hors jeu.</div>`;
    } else if (q.type === 'open') {
      $('answers').innerHTML = `<div class="open-answer"><input id="openInput" maxlength="80" placeholder="Ta réponse..." autocomplete="off"><button id="openSubmit" class="primary" type="button">Valider</button></div>`;
      const send = () => {
        const text = ($('openInput')?.value || '').trim();
        if (answered || !text) return toast('Écris une réponse.');
        answered = true;
        socket.emit('answer:submit', { text });
        $('openInput').disabled = true;
        $('openSubmit').disabled = true;
      };
      $('openSubmit').onclick = send;
      $('openInput').onkeydown = (e) => { if (e.key === 'Enter') send(); };
    } else {
      $('answers').innerHTML = q.a.map((a, i) => `<button class="answer" data-choice="${i}"><span>${'ABCD'[i]}</span>${esc(a)}</button>`).join('');
      document.querySelectorAll('.answer').forEach((b) => {
        b.onclick = () => {
          if (answered || removed.includes(+b.dataset.choice)) return;
          answered = true;
          b.classList.add('selected');
          socket.emit('answer:submit', { choice: +b.dataset.choice });
          document.querySelectorAll('.answer').forEach((x) => (x.disabled = true));
        };
      });
    }
  }

  const me = room.players.find((x) => x.id === socket.id);
  document.querySelectorAll('[data-joker]').forEach((b) => {
    const k = b.dataset.joker;
    const blocked = q.type === 'open' && (k === 'fifty' || k === 'chrono');
    b.classList.toggle('used', !host && !me?.jokers?.[k]);
    b.disabled = host || answered || blocked || !me?.jokers?.[k];
  });

  clearInterval(ticker);
  const tick = () => {
    const left = Math.max(0, Math.ceil((q.endsAt - Date.now()) / 1000));
    $('clock').textContent = left;
    $('meterFill').style.width = `${Math.min(100, (left / 25) * 100)}%`;
    const urgent = left > 0 && left <= 5;
    $('clock').classList.toggle('urgent', urgent);
    if (urgent && left !== lastTickSec) {
      lastTickSec = left;
      beep(1046.5, 0.04, 'square', 0.03);
    }
  };
  tick();
  ticker = setInterval(tick, 200);
}

document.querySelectorAll('[data-joker]').forEach((b) => {
  b.onclick = () => {
    if (isHost()) return;
    const joker = b.dataset.joker;
    if (room?.question?.type === 'open' && (joker === 'fifty' || joker === 'chrono')) {
      return toast('Indisponible en réponse libre.');
    }
    socket.emit('joker:use', { joker });
  };
});

function renderScores() {
  const sorted = [...room.players].sort((a, b) => b.score - a.score || b.correctCount - a.correctCount);
  $('scores').innerHTML = sorted.map((p, i) => scoreLine(p, i)).join('');
  $('answered').textContent = `${room.answerCount}/${room.players.length} réponses`;
}

function renderJokerFeed() {
  const feed = room.jokerFeed || [];
  $('jokerFeed').innerHTML = feed.length
    ? feed.map((x) => `<div>• <b>${esc(x.playerName)}</b> → ${esc(JOKER_LABEL[x.joker] || x.joker)}</div>`).join('')
    : 'Aucun joker utilisé.';
}

function renderReview(host) {
  clearInterval(ticker);
  const pr = room.pendingReview;
  if (!pr) return;
  $('reviewExpected').textContent = `Attendu : ${pr.answerText} — ${pr.why}`;
  $('reviewList').innerHTML = pr.entries.map((e) => {
    const badge = e.approved ? '✓' : '✕';
    const ctrl = host
      ? `<div style="display:flex;gap:6px;"><button type="button" class="secondary" data-rev-id="${esc(e.id)}" data-rev-ok="1">✓</button><button type="button" class="secondary" data-rev-id="${esc(e.id)}" data-rev-ok="0">✕</button></div>`
      : `<b>${badge}</b>`;
    return `<div class="player"><div><b>${esc(e.name)}</b> : ${esc(e.text || '(vide)')}</div>${ctrl}</div>`;
  }).join('');
  if (host) {
    document.querySelectorAll('[data-rev-id]').forEach((b) => {
      b.onclick = () => socket.emit('host:review:toggle', { playerId: b.dataset.revId, approved: b.dataset.revOk === '1' });
    });
  }
  $('reviewActions').classList.toggle('hidden', !host);
  $('reviewWait').classList.toggle('hidden', host);
}

function renderCheckpoint(host) {
  clearInterval(ticker);
  const sorted = [...room.players].sort((a, b) => b.score - a.score || b.correctCount - a.correctCount);
  $('checkpointScores').innerHTML = sorted.map((p, i) => scoreLine(p, i)).join('');
  $('checkpointJokers').innerHTML = sorted.map((p) => {
    const rest = Object.entries(p.jokers || {}).filter(([, ok]) => ok).map(([k]) => JOKER_LABEL[k] || k);
    return `<div class="scoreline"><b>${esc(p.name)}</b><span class="muted tiny">Restants : ${rest.join(', ') || 'aucun'}</span></div>`;
  }).join('');
  $('checkpointHostActions').classList.toggle('hidden', !host);
  $('checkpointWait').classList.toggle('hidden', host);
}

function renderReveal(host) {
  clearInterval(ticker);
  const res = room.result;
  if (!res) return;
  $('revealTitle').textContent = `Réponse : ${res.answerText}`;
  $('explanation').textContent = res.why;
  $('roundScores').innerHTML = [...res.rows].sort((a, b) => b.score - a.score).map((p) => {
    const rep = p.text ? ` — « ${esc(p.text)} »` : '';
    return `<div class="scoreline"><span>${esc(p.name)}${rep} ${p.correct ? '✓' : '—'}${p.fastest ? ' ⚡' : ''}</span><b>+${p.points} · ${p.score} pts</b></div>`;
  }).join('');
  $('revealHostActions').classList.toggle('hidden', !host);
  $('nextHint').textContent = host ? 'Choisis la suite.' : 'En attente de l’animateur…';
}

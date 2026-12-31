const socket = io();
const $ = (id) => document.getElementById(id);

let room = null;
let pickedMode = null;
let answered = false;
let shownQuestion = null;
let ticker = null;
let soundEnabled = false;
let audioCtx = null;
let tvMode = false;

const sections = ['home', 'lobby', 'game', 'review', 'checkpoint', 'reveal', 'finished'];

function beep(freq = 660, duration = 0.08, type = 'sine', gainVal = 0.07) {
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

function playLastChanceFanfare() {
  if (!soundEnabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    setTimeout(() => beep(freq, idx === notes.length - 1 ? 0.28 : 0.11, 'triangle', 0.09), idx * 110);
  });
}

function toast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add('hidden'), 2600);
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
  if (soundEnabled) beep(880);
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
  if (!code || !name) return toast('Code et pseudo requis.');
  socket.emit('room:join', { code, name }, (r) => {
    if (!r?.ok) toast(r?.error || 'Salon introuvable.');
  });
};

$('start').onclick = () => socket.emit('game:start');
$('hostNext').onclick = () => socket.emit('host:next');
$('hostNextFromReveal').onclick = () => socket.emit('host:next');
$('hostResume').onclick = () => socket.emit('host:resume');
$('confirmReview').onclick = () => socket.emit('host:review:confirm');
document.querySelectorAll('[data-host-finish]').forEach((b) => {
  b.onclick = () => socket.emit('host:finish');
});

document.querySelectorAll('[data-mode]').forEach((btn) => {
  btn.onclick = () => {
    if (isHost() || pickedMode || answered || room?.clockPaused) return;
    const mode = btn.dataset.mode;
    socket.emit('mode:pick', { mode }, (res) => {
      if (!res?.ok) return;
      pickedMode = res.mode;
      $('modePicker').classList.add('hidden');
      renderAnswerArea(res.mode, res.options || []);
      beep(740);
    });
  };
});

document.querySelectorAll('[data-joker]').forEach((btn) => {
  btn.onclick = () => {
    if (isHost() || answered || room?.clockPaused) return;
    socket.emit('joker:use', { joker: btn.dataset.joker });
    beep(880);
  };
});

socket.on('joker:message', toast);
socket.on('room:update', (r) => {
  room = r;
  renderRoom();
});

function renderAnswerArea(mode, options) {
  const box = $('answers');
  if (mode === 'cash') {
    box.innerHTML = `<div class="open-answer"><input id="cashInput" maxlength="80" placeholder="Écris ta réponse Cash..." autocomplete="off"><button id="cashSend" class="primary" type="button">Valider</button></div>`;
    const send = () => {
      const text = ($('cashInput')?.value || '').trim();
      if (!text || answered) return;
      answered = true;
      socket.emit('answer:submit', { text });
      $('cashInput').disabled = true;
      $('cashSend').disabled = true;
    };
    $('cashSend').onclick = send;
    $('cashInput').onkeydown = (e) => { if (e.key === 'Enter') send(); };
    return;
  }

  box.innerHTML = options
    .map((o, i) => `<button class="answer" data-idx="${o.idx}"><span>${'ABCD'[i]}</span>${esc(o.label)}</button>`)
    .join('');

  box.querySelectorAll('.answer').forEach((b) => {
    b.onclick = () => {
      if (answered) return;
      answered = true;
      b.classList.add('selected');
      socket.emit('answer:submit', { choice: Number(b.dataset.idx) });
      box.querySelectorAll('.answer').forEach((x) => (x.disabled = true));
    };
  });
}

function renderHostChoices(q) {
  const panel = $('hostChoicesPanel');
  const list = $('hostChoicesList');
  if (!panel || !list) return;
  const showPanel = isHost() && Array.isArray(q?.hostChoices) && q.hostChoices.length > 0;
  panel.classList.toggle('hidden', !showPanel);
  if (!showPanel) return;

  list.innerHTML = q.hostChoices
    .map((label, idx) => {
      const isRight = idx === q.hostCorrectIndex;
      return `<div class="player"><span><b>${'ABCD'[idx]}</b> · ${esc(label)}</span><b>${isRight ? '✓ Bonne réponse' : ''}</b></div>`;
    })
    .join('');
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
      ? (room.players.length < 1 ? 'En attente d’au moins 1 joueur. Les règles sont affichées ci-dessus.' : 'Tout le monde a lu les règles ? Lance la partie.')
      : 'Lis les règles ci-dessus — l’animateur va lancer la partie…';
  } else if (room.status === 'playing') {
    show('game');
    $('hostControls').classList.toggle('hidden', !host);
    const q = room.question;
    if (q && shownQuestion !== q.number) {
      shownQuestion = q.number;
      pickedMode = null;
      answered = false;
      $('answers').innerHTML = '';
      $('modePicker').classList.toggle('hidden', host);
      if (q.isLastQuestion) {
        playLastChanceFanfare();
        toast('🍀 Dernière chance ! +3 pts bonus sur bonne réponse.');
      }
    }
    $('round').textContent = `MANCHE ${q.roundIndex + 1}/${room.totalRounds} · Q${q.roundQuestion}/10 (${q.number}/${room.totalQuestions})`;
    $('roundTitle').textContent = q.roundTitle;
    $('category').textContent = q.cat.toUpperCase();
    $('question').textContent = q.q;
    $('lastChanceBanner')?.classList.toggle('hidden', !q.isLastQuestion);
    $('pauseBanner')?.classList.toggle('hidden', !room.clockPaused);
    renderHostChoices(q);

    const me = room.players.find((p) => p.id === socket.id);
    document.querySelectorAll('[data-joker]').forEach((b) => {
      const k = b.dataset.joker;
      b.disabled = host || answered || room.clockPaused || !me?.jokers?.[k];
      b.classList.toggle('used', !host && !me?.jokers?.[k]);
    });

    clearInterval(ticker);
    const renderClock = () => {
      const left = room.clockPaused
        ? Math.max(0, Math.ceil((room.remainingMs || 0) / 1000))
        : Math.max(0, Math.ceil((q.endsAt - Date.now()) / 1000));
      $('clock').textContent = left;
    };
    renderClock();
    if (!room.clockPaused) {
      ticker = setInterval(renderClock, 200);
    }

    const sorted = [...room.players].sort((a, b) => b.score - a.score);
    $('scores').innerHTML = sorted.map((p, i) => {
      const m = room.pickedModesBy?.[p.id];
      return `<div class="scoreline"><span>${['🥇', '🥈', '🥉'][i] || '•'} ${esc(p.name)} ${m ? `· <b>${m.toUpperCase()}</b>` : ''}</span><b>${p.score} pts</b></div>`;
    }).join('');
    $('answered').textContent = `${room.answerCount}/${room.players.length} réponses`;
    $('jokerFeed').innerHTML = (room.jokerFeed || []).map((x) => `<div>• <b>${esc(x.playerName)}</b> → ${esc(x.joker)}</div>`).join('');
  } else if (room.status === 'review') {
    clearInterval(ticker);
    show('review');
    const pr = room.pendingReview;
    $('reviewExpected').textContent = `Attendu : ${pr.answerText} — ${pr.why}`;
    $('reviewList').innerHTML = pr.entries.map((e) => {
      const ctrl = host
        ? `<div style="display:flex;gap:6px;"><button type="button" class="secondary" data-rev-id="${esc(e.id)}" data-rev-ok="1">✓</button><button type="button" class="secondary" data-rev-id="${esc(e.id)}" data-rev-ok="0">✕</button></div>`
        : `<b>${e.approved ? '✓' : '✕'}</b>`;
      return `<div class="player"><div><b>${esc(e.name)}</b> : ${esc(e.text || '(vide)')}</div>${ctrl}</div>`;
    }).join('');
    if (host) {
      document.querySelectorAll('[data-rev-id]').forEach((b) => {
        b.onclick = () => socket.emit('host:review:toggle', { playerId: b.dataset.revId, approved: b.dataset.revOk === '1' });
      });
    }
    $('reviewActions').classList.toggle('hidden', !host);
  } else if (room.status === 'checkpoint') {
    clearInterval(ticker);
    show('checkpoint');
    $('checkpointTitle').textContent = `Fin de la manche ${Math.ceil(room.qIndex / 10)} / ${room.totalRounds}`;
    const sorted = [...room.players].sort((a, b) => b.score - a.score);
    $('checkpointScores').innerHTML = sorted.map((p, i) => `<div class="scoreline"><span>${['🥇', '🥈', '🥉'][i] || '•'} ${esc(p.name)}</span><b>${p.score} pts</b></div>`).join('');
    $('checkpointHostActions').classList.toggle('hidden', !host);
  } else if (room.status === 'reveal') {
    clearInterval(ticker);
    show('reveal');
    const res = room.result;
    $('revealTitle').textContent = `Réponse : ${res.answerText}`;
    $('explanation').textContent = res.why;
    $('roundScores').innerHTML = [...res.rows].sort((a, b) => b.score - a.score).map((p) => {
      const rep = p.text ? ` — « ${esc(p.text)} »` : '';
      const bonus = p.lastChanceBonus ? ` 🍀+${p.lastChanceBonus}` : '';
      return `<div class="scoreline"><span>${esc(p.name)} [${p.mode.toUpperCase()}]${rep} ${p.correct ? '✓' : '—'}${bonus}</span><b>+${p.points} · ${p.score} pts</b></div>`;
    }).join('');
    $('revealHostActions').classList.toggle('hidden', !host);
  } else if (room.status === 'finished') {
    clearInterval(ticker);
    show('finished');
    const sorted = [...room.players].sort((a, b) => b.score - a.score);
    $('winner').textContent = `${sorted[0]?.name || 'Personne'} remporte la partie !`;
    $('finalScores').innerHTML = sorted.map((p, i) => `<div class="scoreline"><span>${['🥇', '🥈', '🥉'][i] || '•'} ${esc(p.name)}</span><b>${p.score} pts</b></div>`).join('');
  }
}

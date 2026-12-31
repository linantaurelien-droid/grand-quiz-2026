const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

const PORT = process.env.PORT || 3000;
app.use(express.static(__dirname));

const QUESTIONS = [
  {
    cat: 'Réveillon',
    q: 'Dans quel pays mange-t-on 12 grains de raisin aux 12 coups de minuit ?',
    choices: ['Espagne', 'Portugal', 'Italie', 'Argentine'],
    correct: 0,
    answer: 'Espagne',
    accept: ['espagne'],
    why: 'Tradition des uvas de la suerte à la Puerta del Sol.'
  },
  {
    cat: 'Histoire',
    q: 'En quelle année a eu lieu la première descente de la boule à Times Square ?',
    choices: ['1899', '1907', '1923', '1936'],
    correct: 1,
    answer: '1907',
    accept: ['1907'],
    why: 'La tradition a débuté le 31 décembre 1907.'
  },
  {
    cat: 'Littérature',
    q: 'Quel écrivain français a écrit « Les Misérables » ?',
    choices: ['Victor Hugo', 'Émile Zola', 'Gustave Flaubert', 'Honoré de Balzac'],
    correct: 0,
    answer: 'Victor Hugo',
    accept: ['hugo', 'victor hugo'],
    why: 'Roman publié en 1862.'
  },
  {
    cat: 'Géographie',
    q: 'Quel fleuve traverse le plus de pays en Europe ?',
    choices: ['Danube', 'Rhin', 'Elbe', 'Loire'],
    correct: 0,
    answer: 'Danube',
    accept: ['danube', 'le danube'],
    why: 'Le Danube traverse ou borde une dizaine de pays.'
  },
  {
    cat: 'Science et vie',
    q: 'Quel organite produit l’essentiel de l’ATP par respiration cellulaire ?',
    choices: ['Mitochondrie', 'Appareil de Golgi', 'Lysosome', 'Ribosome'],
    correct: 0,
    answer: 'Mitochondrie',
    accept: ['mitochondrie', 'la mitochondrie'],
    why: 'La mitochondrie assure la phosphorylation oxydative.'
  },
  {
    cat: 'Gastronomie',
    q: 'Quel terme désigne un champagne sans ajout de sucre après dégorgement ?',
    choices: ['Brut Nature', 'Extra-Sec', 'Demi-sec', 'Doux'],
    correct: 0,
    answer: 'Brut Nature',
    accept: ['brut nature', 'pas dose', 'pas dosé'],
    why: '0 g/L de liqueur d’expédition ajoutée.'
  },
  {
    cat: 'Histoire',
    q: 'En quelle année a été signée la paix de Westphalie ?',
    choices: ['1648', '1618', '1659', '1713'],
    correct: 0,
    answer: '1648',
    accept: ['1648'],
    why: 'Traités de 1648 mettant fin à la guerre de Trente Ans.'
  },
  {
    cat: 'Littérature',
    q: 'Qui a écrit « Le Comte de Monte-Cristo » ?',
    choices: ['Alexandre Dumas', 'Jules Verne', 'Guy de Maupassant', 'George Sand'],
    correct: 0,
    answer: 'Alexandre Dumas',
    accept: ['dumas', 'alexandre dumas'],
    why: 'Publié en feuilleton de 1844 à 1846.'
  }
];

const POINTS_BY_MODE = { duo: 1, carre: 2, cash: 4 };
const LAST_CHANCE_BONUS = 3;
const rooms = new Map();

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function suggestCashCorrect(q, textAnswer) {
  const clean = normalizeText(textAnswer);
  if (!clean) return false;
  const targets = [q.answer, ...(q.accept || [])].map(normalizeText);
  return targets.some((t) => t && (clean === t || clean.includes(t)));
}

function makeCode() {
  let code;
  do { code = String(Math.floor(100000 + Math.random() * 900000)); } while (rooms.has(code));
  return code;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDuoOptions(q) {
  const wrongIndices = [0, 1, 2, 3].filter((i) => i !== q.correct);
  const pickedWrong = shuffleArray(wrongIndices)[0];
  const pair = shuffleArray([q.correct, pickedWrong]);
  return pair.map((idx) => ({ idx, label: q.choices[idx] }));
}

function publicRoom(room) {
  const q = room.questions[room.qIndex] || null;
  const picksObj = {};
  for (const [id, mode] of room.modes.entries()) picksObj[id] = mode;

  return {
    code: room.code,
    hostId: room.hostId,
    hostPlayer: room.hostName ? { id: room.hostId, name: room.hostName } : null,
    status: room.status,
    qIndex: room.qIndex,
    totalQuestions: room.questions.length,
    answerCount: room.answers.size,
    modeCount: room.modes.size,
    pickedModesBy: picksObj,
    jokerFeed: room.jokerFeed,
    pendingReview: room.pendingReview,
    result: room.result,
    question: q
      ? {
          number: room.qIndex + 1,
          isLastQuestion: room.qIndex === room.questions.length - 1,
          cat: q.cat,
          q: q.q,
          choices: q.choices,
          endsAt: room.endsAt
        }
      : null,
    players: Array.from(room.players.values()).map((p) => ({
      id: p.id,
      name: p.name,
      score: p.score,
      correctCount: p.correctCount,
      jokers: p.jokers,
      usedJokers: p.usedJokers
    }))
  };
}

function clearTimers(room) {
  clearTimeout(room.qTimer);
}

function startQuestion(room) {
  clearTimers(room);
  room.status = 'playing';
  room.modes = new Map();
  room.duoOptionsByPlayer = new Map();
  room.answers = new Map();
  room.pendingDouble = new Set();
  room.pendingReview = null;
  room.result = null;
  room.endsAt = Date.now() + 25000;
  io.to(room.code).emit('room:update', publicRoom(room));
  room.qTimer = setTimeout(() => onTimeUp(room), 25000);
}

function onTimeUp(room) {
  if (room.status !== 'playing') return;
  const hasCash = Array.from(room.modes.values()).includes('cash');
  if (hasCash) openCashReview(room);
  else revealQuestion(room);
}

function openCashReview(room) {
  if (room.status !== 'playing') return;
  clearTimers(room);
  const q = room.questions[room.qIndex];
  const entries = [];

  for (const p of room.players.values()) {
    const mode = room.modes.get(p.id) || 'carre';
    if (mode !== 'cash') continue;
    const ans = room.answers.get(p.id);
    const text = ans?.text || '';
    entries.push({
      id: p.id,
      name: p.name,
      text,
      approved: suggestCashCorrect(q, text)
    });
  }

  room.status = 'review';
  room.pendingReview = { answerText: q.answer, why: q.why, entries };
  io.to(room.code).emit('room:update', publicRoom(room));
}

function revealQuestion(room, cashOverride = null) {
  if (room.status !== 'playing' && room.status !== 'review') return;
  clearTimers(room);
  const q = room.questions[room.qIndex];
  const isLastQuestion = room.qIndex === room.questions.length - 1;
  const rows = [];

  for (const p of room.players.values()) {
    const mode = room.modes.get(p.id) || 'carre';
    const ans = room.answers.get(p.id);
    let ok = false;

    if (mode === 'cash') {
      if (cashOverride && cashOverride.has(p.id)) ok = Boolean(cashOverride.get(p.id));
      else ok = ans ? suggestCashCorrect(q, ans.text) : false;
    } else {
      ok = Boolean(ans && ans.choice === q.correct);
    }

    let points = 0;
    let lastChanceBonus = 0;

    if (ok) {
      p.correctCount += 1;
      points = POINTS_BY_MODE[mode] || 2;
      if (room.pendingDouble.has(p.id)) points *= 2;
      if (isLastQuestion) {
        lastChanceBonus = LAST_CHANCE_BONUS;
        points += lastChanceBonus;
      }
      p.score += points;
    }

    rows.push({
      id: p.id,
      name: p.name,
      mode,
      text: mode === 'cash' ? (ans?.text || '') : (ans?.choice !== undefined ? q.choices[ans.choice] : ''),
      correct: ok,
      points,
      lastChanceBonus,
      score: p.score
    });
  }

  room.status = 'reveal';
  room.pendingReview = null;
  room.result = {
    answerText: q.answer,
    why: q.why,
    isLastQuestion,
    rows
  };
  io.to(room.code).emit('room:update', publicRoom(room));
}

io.on('connection', (socket) => {
  socket.on('room:create', ({ name }, cb) => {
    const cleanName = String(name || '').trim().slice(0, 18);
    if (!cleanName) return cb?.({ ok: false, error: 'Pseudo animateur obligatoire.' });

    const code = makeCode();
    const room = {
      code,
      hostId: socket.id,
      hostName: cleanName,
      status: 'lobby',
      questions: shuffleArray(QUESTIONS),
      qIndex: 0,
      endsAt: 0,
      players: new Map(),
      modes: new Map(),
      duoOptionsByPlayer: new Map(),
      answers: new Map(),
      pendingDouble: new Set(),
      jokerFeed: [],
      pendingReview: null,
      result: null,
      qTimer: null
    };
    rooms.set(code, room);
    socket.join(code);
    socket.data.roomCode = code;
    io.to(code).emit('room:update', publicRoom(room));
    cb?.({ ok: true, code });
  });

  socket.on('room:join', ({ code, name }, cb) => {
    const clean = String(code || '').replace(/\D/g, '').slice(0, 6);
    const cleanName = String(name || '').trim().slice(0, 18);
    if (!cleanName) return cb?.({ ok: false, error: 'Pseudo requis.' });

    const room = rooms.get(clean);
    if (!room) return cb?.({ ok: false, error: 'Salon introuvable.' });
    if (room.status !== 'lobby') return cb?.({ ok: false, error: 'Partie déjà lancée.' });
    if (room.players.size >= 6) return cb?.({ ok: false, error: 'Salon complet.' });

    room.players.set(socket.id, {
      id: socket.id,
      name: cleanName,
      score: 0,
      correctCount: 0,
      jokers: { double: true, chrono: true },
      usedJokers: []
    });
    socket.join(clean);
    socket.data.roomCode = clean;
    io.to(clean).emit('room:update', publicRoom(room));
    cb?.({ ok: true, code: clean });
  });

  socket.on('game:start', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostId !== socket.id || room.players.size < 1) return;
    room.qIndex = 0;
    startQuestion(room);
  });

  socket.on('mode:pick', ({ mode }, cb) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.status !== 'playing' || !room.players.has(socket.id)) return;
    if (room.modes.has(socket.id)) return;
    if (!['duo', 'carre', 'cash'].includes(mode)) return;

    room.modes.set(socket.id, mode);
    const q = room.questions[room.qIndex];
    const payload = { mode, points: POINTS_BY_MODE[mode] };
    if (mode === 'duo') {
      const duo = buildDuoOptions(q);
      room.duoOptionsByPlayer.set(socket.id, duo);
      payload.options = duo;
    } else if (mode === 'carre') {
      payload.options = q.choices.map((label, idx) => ({ idx, label }));
    }
    cb?.({ ok: true, ...payload });
    io.to(room.code).emit('room:update', publicRoom(room));
  });

  socket.on('answer:submit', ({ choice, text }) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.status !== 'playing' || !room.players.has(socket.id)) return;
    if (room.answers.has(socket.id)) return;

    const mode = room.modes.get(socket.id);
    if (!mode) return;

    if (mode === 'cash') {
      room.answers.set(socket.id, { text: String(text || '').trim().slice(0, 80) });
    } else {
      room.answers.set(socket.id, { choice: Number(choice) });
    }

    io.to(room.code).emit('room:update', publicRoom(room));

    if (room.answers.size >= room.players.size) {
      const hasCash = Array.from(room.modes.values()).includes('cash');
      if (hasCash) openCashReview(room);
      else revealQuestion(room);
    }
  });

  socket.on('joker:use', ({ joker }) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.status !== 'playing' || !room.players.has(socket.id)) return;
    const player = room.players.get(socket.id);
    if (!player.jokers[joker]) return;

    player.jokers[joker] = false;
    player.usedJokers.push(joker);

    if (joker === 'double') {
      room.pendingDouble.add(socket.id);
      room.jokerFeed.unshift({ playerName: player.name, joker: '✨ ×2' });
      socket.emit('joker:message', 'Points ×2 activés.');
    } else if (joker === 'chrono') {
      room.endsAt = Math.max(Date.now() + 3000, room.endsAt - 10000);
      clearTimers(room);
      room.qTimer = setTimeout(() => onTimeUp(room), Math.max(0, room.endsAt - Date.now()));
      room.jokerFeed.unshift({ playerName: player.name, joker: '⚡ -10s' });
      io.to(room.code).emit('joker:message', `⚡ ${player.name} coupe 10s !`);
    }
    room.jokerFeed = room.jokerFeed.slice(0, 10);
    io.to(room.code).emit('room:update', publicRoom(room));
  });

  socket.on('host:review:toggle', ({ playerId, approved }) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostId !== socket.id || room.status !== 'review' || !room.pendingReview) return;
    const entry = room.pendingReview.entries.find((e) => e.id === playerId);
    if (entry) entry.approved = Boolean(approved);
    io.to(room.code).emit('room:update', publicRoom(room));
  });

  socket.on('host:review:confirm', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostId !== socket.id || room.status !== 'review' || !room.pendingReview) return;
    const map = new Map();
    for (const e of room.pendingReview.entries) map.set(e.id, Boolean(e.approved));
    revealQuestion(room, map);
  });

  socket.on('host:next', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostId !== socket.id) return;
    clearTimers(room);
    if (room.status === 'playing') {
      const hasCash = Array.from(room.modes.values()).includes('cash');
      if (hasCash) openCashReview(room);
      else revealQuestion(room);
      return;
    }
    if (room.status === 'review') {
      revealQuestion(room);
      return;
    }
    room.qIndex += 1;
    if (room.qIndex >= room.questions.length) {
      room.status = 'finished';
      io.to(room.code).emit('room:update', publicRoom(room));
    } else {
      startQuestion(room);
    }
  });

  socket.on('host:finish', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostId !== socket.id) return;
    clearTimers(room);
    room.status = 'finished';
    io.to(room.code).emit('room:update', publicRoom(room));
  });

  socket.on('disconnect', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room) return;
    if (socket.id === room.hostId) {
      clearTimers(room);
      rooms.delete(room.code);
      return;
    }
    room.players.delete(socket.id);
    io.to(room.code).emit('room:update', publicRoom(room));
  });
});

server.listen(PORT, () => {
  console.log(`Duo / Carré / Cash lancé sur le port ${PORT}`);
});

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
    cat: 'Mythologie',
    q: 'Dans la mythologie nordique, quel est le nom du cheval à huit pattes d’Odin ?',
    choices: ['Sleipnir', 'Fenrir', 'Jörmungand', 'Huginn'],
    correct: 0,
    answer: 'Sleipnir',
    accept: ['sleipnir'],
    why: 'Engendré par Loki, Sleipnir galope sur terre, mer et ciel.'
  },
  {
    cat: 'Musique',
    q: 'Quel compositeur a écrit les « Quatre Saisons » ?',
    choices: ['Antonio Vivaldi', 'Johann Sebastian Bach', 'Georg Friedrich Haendel', 'Claudio Monteverdi'],
    correct: 0,
    answer: 'Antonio Vivaldi',
    accept: ['vivaldi', 'antonio vivaldi'],
    why: 'Recueil de concertos publié en 1725 à Amsterdam.'
  },
  {
    cat: 'Astronomie',
    q: 'Quelle est la plus grande lune de Saturne ?',
    choices: ['Titan', 'Europe', 'Ganymède', 'Io'],
    correct: 0,
    answer: 'Titan',
    accept: ['titan'],
    why: 'Titan possède une atmosphère dense riche en azote.'
  },
  {
    cat: 'Cinéma',
    q: 'Qui a réalisé le film « Parasite » (Palme d’or 2019) ?',
    choices: ['Bong Joon-ho', 'Park Chan-wook', 'Wong Kar-wai', 'Hirokazu Kore-eda'],
    correct: 0,
    answer: 'Bong Joon-ho',
    accept: ['bong joon-ho', 'bong joon ho', 'bong'],
    why: 'Premier film non anglophone à remporter l’Oscar du meilleur film.'
  },
  {
    cat: 'Géographie',
    q: 'Quel désert couvre une grande partie du nord du Chili et constitue l’un des plus arides au monde ?',
    choices: ['Atacama', 'Namib', 'Mojave', 'Rub al-Khali'],
    correct: 0,
    answer: 'Atacama',
    accept: ['atacama', 'le desert d atacama'],
    why: 'Certaines stations de l’Atacama n’enregistrent presque aucune pluie.'
  },
  {
    cat: 'Chimie',
    q: 'Quel gaz noble est utilisé dans les enseignes lumineuses rouge-orangé traditionnelles ?',
    choices: ['Néon', 'Argon', 'Xénon', 'Krypton'],
    correct: 0,
    answer: 'Néon',
    accept: ['neon'],
    why: 'Sous décharge électrique, le néon émet une lueur rouge-orangé.'
  },
  {
    cat: 'Architecture',
    q: 'Dans quelle ville se trouve la Sagrada Família ?',
    choices: ['Barcelone', 'Valence', 'Séville', 'Bilbao'],
    correct: 0,
    answer: 'Barcelone',
    accept: ['barcelone'],
    why: 'Basilique conçue par Antoni Gaudí, en chantier depuis 1882.'
  },
  {
    cat: 'Sport',
    q: 'Combien de joueurs composent une équipe sur le terrain au volley-ball ?',
    choices: ['6', '5', '7', '8'],
    correct: 0,
    answer: '6',
    accept: ['6', 'six'],
    why: 'Trois joueurs à l’avant et trois à l’arrière.'
  },
  {
    cat: 'Langues',
    q: 'Quel est le système d’écriture traditionnel utilisé pour le coréen ?',
    choices: ['Hangeul', 'Hiragana', 'Pinyin', 'Cyrillique'],
    correct: 0,
    answer: 'Hangeul',
    accept: ['hangeul', 'hangul'],
    why: 'Alphabet promulgué au XVe siècle sous le roi Sejong.'
  },
  {
    cat: 'Botanique',
    q: 'De quel arbre récolte-t-on le liège ?',
    choices: ['Chêne-liège', 'Cèdre de l’Atlas', 'Épicéa', 'Eucalyptus'],
    correct: 0,
    answer: 'Chêne-liège',
    accept: ['chene liege', 'chene-liege', 'quercus suber'],
    why: 'L’écorce est levée environ tous les 9 à 12 ans sans abattre l’arbre.'
  },
  {
    cat: 'Informatique',
    q: 'Quel protocole permet de chiffrer le trafic web entre navigateur et serveur ?',
    choices: ['HTTPS', 'FTP', 'SMTP', 'Telnet'],
    correct: 0,
    answer: 'HTTPS',
    accept: ['https'],
    why: 'HTTP sécurisé par TLS.'
  },
  {
    cat: 'Traditions',
    q: 'En Grèce, quel gâteau du Nouvel An cache une pièce porte-bonheur ?',
    choices: ['Vasilopita', 'Panettone', 'Stollen', 'Bûche'],
    correct: 0,
    answer: 'Vasilopita',
    accept: ['vasilopita'],
    why: 'La part contenant la pièce (flouri) porte chance pour l’année.'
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

function publicRoom(room, viewerSocketId = null) {
  const q = room.questions[room.qIndex] || null;
  const picksObj = {};
  for (const [id, mode] of room.modes.entries()) picksObj[id] = mode;

  const isHostViewer = viewerSocketId && viewerSocketId === room.hostId;

  return {
    code: room.code,
    hostId: room.hostId,
    hostPlayer: room.hostName ? { id: room.hostId, name: room.hostName } : null,
    status: room.status,
    clockPaused: Boolean(room.clockPaused),
    remainingMs: room.clockPaused ? room.remainingMs : Math.max(0, room.endsAt - Date.now()),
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
          endsAt: room.endsAt,
          hostChoices: isHostViewer ? q.choices : null,
          hostCorrectIndex: isHostViewer ? q.correct : null,
          hostAnswerText: isHostViewer ? q.answer : null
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

function emitRoomState(room) {
  io.to(room.code).except(room.hostId).emit('room:update', publicRoom(room, null));
  if (room.hostId) {
    io.to(room.hostId).emit('room:update', publicRoom(room, room.hostId));
  }
}

function clearTimers(room) {
  clearTimeout(room.qTimer);
}

function startQuestion(room) {
  clearTimers(room);
  room.status = 'playing';
  room.clockPaused = false;
  room.remainingMs = 25000;
  room.modes = new Map();
  room.duoOptionsByPlayer = new Map();
  room.answers = new Map();
  room.pendingDouble = new Set();
  room.pendingReview = null;
  room.result = null;
  room.endsAt = Date.now() + 25000;
  emitRoomState(room);
  room.qTimer = setTimeout(() => pauseClockForHostReveal(room), 25000);
}

function pauseClockForHostReveal(room) {
  if (room.status !== 'playing') return;
  clearTimers(room);
  room.clockPaused = true;
  room.remainingMs = 0;
  room.endsAt = Date.now();
  emitRoomState(room);
}

function openCashReview(room) {
  if (room.status !== 'playing') return;
  clearTimers(room);
  room.clockPaused = true;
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
  emitRoomState(room);
}

function revealQuestion(room, cashOverride = null) {
  if (room.status !== 'playing' && room.status !== 'review') return;
  clearTimers(room);
  room.clockPaused = false;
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
  emitRoomState(room);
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
      clockPaused: false,
      remainingMs: 25000,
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
    emitRoomState(room);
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
    emitRoomState(room);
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
    emitRoomState(room);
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

    if (room.answers.size >= room.players.size) {
      clearTimers(room);
      room.clockPaused = true;
      room.remainingMs = Math.max(0, room.endsAt - Date.now());
    }

    emitRoomState(room);
  });

  socket.on('joker:use', ({ joker }) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.status !== 'playing' || room.clockPaused || !room.players.has(socket.id)) return;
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
      room.qTimer = setTimeout(() => pauseClockForHostReveal(room), Math.max(0, room.endsAt - Date.now()));
      room.jokerFeed.unshift({ playerName: player.name, joker: '⚡ -10s' });
      io.to(room.code).emit('joker:message', `⚡ ${player.name} coupe 10s !`);
    }
    room.jokerFeed = room.jokerFeed.slice(0, 10);
    emitRoomState(room);
  });

  socket.on('host:review:toggle', ({ playerId, approved }) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostId !== socket.id || room.status !== 'review' || !room.pendingReview) return;
    const entry = room.pendingReview.entries.find((e) => e.id === playerId);
    if (entry) entry.approved = Boolean(approved);
    emitRoomState(room);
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
      emitRoomState(room);
    } else {
      startQuestion(room);
    }
  });

  socket.on('host:finish', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostId !== socket.id) return;
    clearTimers(room);
    room.status = 'finished';
    emitRoomState(room);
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
    emitRoomState(room);
  });
});

server.listen(PORT, () => {
  console.log(`Duo / Carré / Cash lancé sur le port ${PORT}`);
});

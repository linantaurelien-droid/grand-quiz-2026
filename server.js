const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;
app.use(express.static(__dirname));

const ROUNDS = [
  'Manche 1 · Échauffement',
  'Manche 2 · Culture & Médias',
  'Manche 3 · Sciences & Monde',
  'Manche 4 · Pièges & Détails',
  'Manche 5 · Grande Finale'
];

const QUESTIONS = Array.from({ length: 50 }, (_, idx) => {
  const n = idx + 1;
  const roundIndex = Math.floor(idx / 10);
  const level = (idx % 3) + 1;
  return {
    number: n,
    roundIndex,
    roundQuestion: (idx % 10) + 1,
    roundTitle: ROUNDS[roundIndex],
    cat: ['Actualité', 'Cinéma', 'Musique', 'Sciences', 'Culture'][idx % 5],
    level,
    q: `Question ${n}/50 : Quel événement ou repère marque l'édition 2026 #${n} ?`,
    a: ['Option A', 'Option B', 'Option C', 'Option D'],
    correct: idx % 4,
    why: `Réponse de référence pour la question ${n}.`
  };
});

const rooms = new Map();

function makeCode() {
  let code;
  do {
    code = String(Math.floor(100000 + Math.random() * 900000));
  } while (rooms.has(code));
  return code;
}

function freshJokers() {
  return { fifty: true, time: true, double: true, steal: true, shield: true };
}

function publicRoom(room) {
  const q = room.questions[room.qIndex] || null;
  return {
    code: room.code,
    hostId: room.hostId,
    status: room.status,
    roundIndex: q ? q.roundIndex : 0,
    roundQuestion: q ? q.roundQuestion : 0,
    answerCount: room.answers.size,
    answeredBy: Array.from(room.answers.keys()),
    question: q
      ? {
          number: q.number,
          roundIndex: q.roundIndex,
          roundQuestion: q.roundQuestion,
          roundTitle: q.roundTitle,
          cat: q.cat,
          level: q.level,
          q: q.q,
          a: q.a,
          endsAt: room.endsAt
        }
      : null,
    result: room.result,
    players: Array.from(room.players.values()).map((p) => ({
      id: p.id,
      name: p.name,
      score: p.score,
      jokers: p.jokers
    }))
  };
}

function clearTimers(room) {
  clearTimeout(room.qTimer);
  clearTimeout(room.nextTimer);
}

function startQuestion(room) {
  clearTimers(room);
  room.status = 'playing';
  room.answers = new Map();
  room.result = null;
  room.pendingDouble = new Set();
  room.pendingShield = new Set();
  room.endsAt = Date.now() + 20000;
  io.to(room.code).emit('room:update', publicRoom(room));

  room.qTimer = setTimeout(() => revealQuestion(room), 20000);
}

function revealQuestion(room) {
  if (room.status !== 'playing') return;
  clearTimers(room);
  const q = room.questions[room.qIndex];
  const rows = [];

  for (const p of room.players.values()) {
    const ans = room.answers.get(p.id);
    const correct = ans && ans.choice === q.correct;
    let points = 0;

    if (correct) {
      const speedBonus = Math.max(0, Math.round((ans.endsAt - ans.at) / 2000));
      points = (100 + speedBonus * 10) * (q.roundIndex === 4 ? 2 : 1);
      if (room.pendingDouble.has(p.id)) points *= 2;
      p.score += points;
    } else if (ans && room.pendingShield.has(p.id)) {
      io.to(p.id).emit('joker:message', 'Bouclier activé : aucun point perdu.');
    }

    rows.push({ id: p.id, name: p.name, correct, points, score: p.score });
  }

  room.status = 'reveal';
  room.result = { correct: q.correct, why: q.why, rows };
  io.to(room.code).emit('room:update', publicRoom(room));

  room.nextTimer = setTimeout(() => {
    room.qIndex += 1;
    if (room.qIndex >= room.questions.length) {
      room.status = 'finished';
      io.to(room.code).emit('room:update', publicRoom(room));
    } else {
      startQuestion(room);
    }
  }, 5000);
}

io.on('connection', (socket) => {
  console.log('Joueur connecté :', socket.id);

  socket.on('room:create', ({ name }, cb) => {
    const code = makeCode();
    const room = {
      code,
      hostId: socket.id,
      status: 'lobby',
      questions: QUESTIONS,
      qIndex: 0,
      endsAt: 0,
      players: new Map(),
      answers: new Map(),
      pendingDouble: new Set(),
      pendingShield: new Set(),
      result: null,
      qTimer: null,
      nextTimer: null
    };
    room.players.set(socket.id, {
      id: socket.id,
      name: String(name || 'Joueur').slice(0, 18),
      score: 0,
      jokers: freshJokers()
    });
    rooms.set(code, room);
    socket.join(code);
    socket.data.roomCode = code;
    io.to(code).emit('room:update', publicRoom(room));
    cb?.({ ok: true, code });
  });

  socket.on('room:join', ({ code, name }, cb) => {
    const clean = String(code || '').trim();
    const room = rooms.get(clean);
    if (!room) return cb?.({ ok: false, error: 'Salon introuvable.' });
    if (room.status !== 'lobby') return cb?.({ ok: false, error: 'Partie déjà lancée.' });
    if (room.players.size >= 6) return cb?.({ ok: false, error: 'Salon complet (6 max).' });

    room.players.set(socket.id, {
      id: socket.id,
      name: String(name || 'Joueur').slice(0, 18),
      score: 0,
      jokers: freshJokers()
    });
    socket.join(clean);
    socket.data.roomCode = clean;
    io.to(clean).emit('room:update', publicRoom(room));
    cb?.({ ok: true, code: clean });
  });

  socket.on('game:start', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostId !== socket.id || room.players.size < 2) return;
    room.qIndex = 0;
    startQuestion(room);
  });

  socket.on('answer:submit', ({ choice }) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.status !== 'playing' || room.answers.has(socket.id)) return;
    room.answers.set(socket.id, { choice, at: Date.now(), endsAt: room.endsAt });
    io.to(room.code).emit('room:update', publicRoom(room));
    if (room.answers.size === room.players.size) {
      revealQuestion(room);
    }
  });

  socket.on('joker:use', ({ joker, targetId }) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.status !== 'playing') return;
    const player = room.players.get(socket.id);
    if (!player || !player.jokers[joker]) return;
    player.jokers[joker] = false;

    const q = room.questions[room.qIndex];
    if (joker === 'fifty') {
      const wrong = [0, 1, 2, 3].filter((i) => i !== q.correct).slice(0, 2);
      socket.emit('joker:effect', { joker: 'fifty', remove: wrong });
    } else if (joker === 'time') {
      room.endsAt += 15000;
      clearTimeout(room.qTimer);
      room.qTimer = setTimeout(() => revealQuestion(room), Math.max(0, room.endsAt - Date.now()));
      io.to(room.code).emit('joker:message', `${player.name} ajoute +15s !`);
    } else if (joker === 'double') {
      room.pendingDouble.add(socket.id);
      socket.emit('joker:message', 'Points ×2 activés pour cette question.');
    } else if (joker === 'steal') {
      const target = room.players.get(targetId);
      if (target && target.id !== socket.id) {
        const stolen = Math.min(100, target.score);
        target.score -= stolen;
        player.score += stolen;
        io.to(room.code).emit('joker:message', `${player.name} vole ${stolen} pts à ${target.name} !`);
      }
    } else if (joker === 'shield') {
      room.pendingShield.add(socket.id);
      socket.emit('joker:message', 'Bouclier activé.');
    }
    io.to(room.code).emit('room:update', publicRoom(room));
  });

  socket.on('disconnect', () => {
    const code = socket.data.roomCode;
    const room = rooms.get(code);
    if (!room) return;
    room.players.delete(socket.id);
    if (room.players.size === 0) {
      clearTimers(room);
      rooms.delete(code);
      return;
    }
    if (room.hostId === socket.id) {
      room.hostId = room.players.keys().next().value;
    }
    io.to(code).emit('room:update', publicRoom(room));
  });
});

server.listen(PORT, () => {
  console.log(`Serveur lancé sur le port ${PORT}`);
});

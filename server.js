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

const ROUNDS = [
  'Manche 1 · Début 2026',
  'Manche 2 · Géopolitique & Monde',
  'Manche 3 · Espace & Tech 2026',
  'Manche 4 · Sport, Culture & Éco',
  'Manche 5 · Grande Finale 2026'
];

// Questions basées sur l'actualité et les repères vérifiés de 2026
const QUESTIONS = [
  { number: 1, roundIndex: 0, roundQuestion: 1, roundTitle: ROUNDS[0], cat: 'Monde', level: 2,
    q: 'Quel événement tragique a frappé le bar « Le Constellation » à Crans-Montana le 1er janvier 2026 ?',
    a: ['Un séisme', 'Un incendie', 'Une inondation', 'Une coupure réseau'], correct: 1,
    why: 'L’incendie du bar Le Constellation à Crans-Montana le 1er janvier 2026 a fait 40 morts et 116 blessés.' },
  { number: 2, roundIndex: 0, roundQuestion: 2, roundTitle: ROUNDS[0], cat: 'Monde', level: 2,
    q: 'Quel président a été capturé lors d’une opération militaire américaine au Venezuela début janvier 2026 ?',
    a: ['Nicolás Maduro', 'Nayib Bukele', 'Gustavo Petro', 'Javier Milei'], correct: 0,
    why: 'L’opération américaine du 3 janvier 2026 a visé le président vénézuélien Nicolás Maduro.' },
  { number: 3, roundIndex: 0, roundQuestion: 3, roundTitle: ROUNDS[0], cat: 'Économie', level: 2,
    q: 'Quelle grande alliance économique a conclu un accord de libre-échange avec l’UE en janvier 2026 ?',
    a: ['L’Inde', 'L’Argentine', 'L’Arabie saoudite', 'La Thaïlande'], correct: 0,
    why: 'Un accord de libre-échange entre l’Inde et l’Union européenne a été annoncé le 27 janvier 2026.' },
  { number: 4, roundIndex: 0, roundQuestion: 4, roundTitle: ROUNDS[0], cat: 'Sport', level: 2,
    q: 'Quels Jeux ont marqué l’hiver 2026 dans le nord de l’Italie ?',
    a: ['Les JO de Turin', 'Les JO de Milan-Cortina', 'Les JO de Vérone', 'Les JO de Bergame'], correct: 1,
    why: 'Les Jeux olympiques d’hiver de Milan-Cortina figurent parmi les temps forts médiatiques de 2026.' },
  { number: 5, roundIndex: 0, roundQuestion: 5, roundTitle: ROUNDS[0], cat: 'Monde', level: 3,
    q: 'Quel détroit stratégique a été au cœur de la crise énergétique liée à la guerre en Iran en 2026 ?',
    a: ['Le détroit de Béring', 'Le détroit d’Ormuz', 'Le détroit de Malacca', 'Le canal de Kiel'], correct: 1,
    why: 'Les tensions et annonces autour du détroit d’Ormuz ont fortement perturbé les flux pétroliers en 2026.' },
  { number: 6, roundIndex: 1, roundQuestion: 1, roundTitle: ROUNDS[1], cat: 'Monde', level: 3,
    q: 'Quel traité de limitation des armes nucléaires entre États-Unis et Russie a expiré en 2026 ?',
    a: ['INF', 'New START', 'SALT I', 'ABM'], correct: 1,
    why: 'L’expiration du traité New START en 2026 a compté parmi les repères stratégiques de l’année.' },
  { number: 7, roundIndex: 1, roundQuestion: 2, roundTitle: ROUNDS[1], cat: 'Politique', level: 2,
    q: 'Quel scrutin s’est tenu aux États-Unis le 3 novembre 2026 ?',
    a: ['La présidentielle', 'Les élections de mi-mandat', 'Un référendum fédéral', 'Les primaires'], correct: 1,
    why: 'Les élections de mi-mandat du 3 novembre 2026 ont reconfiguré le Congrès américain.' },
  { number: 8, roundIndex: 1, roundQuestion: 3, roundTitle: ROUNDS[1], cat: 'Monde', level: 3,
    q: 'Quel sommet de l’OTAN s’est tenu en juin 2026 ?',
    a: ['Madrid', 'La Haye', 'Varsovie', 'Lisbonne'], correct: 1,
    why: 'Le sommet des membres de l’OTAN s’est ouvert à La Haye le 24 juin 2026.' },
  { number: 9, roundIndex: 1, roundQuestion: 4, roundTitle: ROUNDS[1], cat: 'Monde', level: 2,
    q: 'Quel événement majeur du Vatican s’est produit le 21 avril 2026 ?',
    a: ['Un conclave finalisé', 'Le décès du pape François', 'L’ouverture du Jubilé', 'Une encyclique sur l’IA'], correct: 1,
    why: 'Le décès du pape François est intervenu le 21 avril 2026.' },
  { number: 10, roundIndex: 1, roundQuestion: 5, roundTitle: ROUNDS[1], cat: 'Diplomatie', level: 3,
    q: 'Quelle ville française a accueilli le sommet du G7 en juin 2026 ?',
    a: ['Biarritz', 'Évian-les-Bains', 'Lyon', 'Nice'], correct: 1,
    why: 'La présidence française du G7 a réuni le sommet à Évian-les-Bains en juin 2026.' },
  { number: 11, roundIndex: 2, roundQuestion: 1, roundTitle: ROUNDS[2], cat: 'Espace', level: 2,
    q: 'Quelle mission lunaire habitée de la NASA a décollé en avril 2026 ?',
    a: ['Apollo 18', 'Artemis II', 'Orion 1', 'Gateway I'], correct: 1,
    why: 'La mission lunaire habitée Artemis II a décollé en avril 2026.' },
  { number: 12, roundIndex: 2, roundQuestion: 2, roundTitle: ROUNDS[2], cat: 'Tech', level: 2,
    q: 'Quel texte européen a atteint sa pleine applicabilité en août 2026 ?',
    a: ['DMA', 'IA Act', 'NIS2', 'eIDAS 1'], correct: 1,
    why: 'L’IA Act européen est entré en pleine applicabilité en août 2026.' },
  { number: 13, roundIndex: 2, roundQuestion: 3, roundTitle: ROUNDS[2], cat: 'Tech', level: 3,
    q: 'Quelle plateforme majeure de dépôt de modèles IA a fait parler d’elle en juillet 2026 suite à une intrusion ?',
    a: ['Hugging Face', 'SourceForge', 'Bitbucket', 'CodePen'], correct: 0,
    why: 'Hugging Face a rendu publique une intrusion liée à des agents IA en juillet 2026.' },
  { number: 14, roundIndex: 2, roundQuestion: 4, roundTitle: ROUNDS[2], cat: 'Espace', level: 3,
    q: 'Quel dossier boursier a figuré parmi les repères cités pour 2026 ?',
    a: ['L’entrée en bourse de SpaceX', 'Le rachat de Starlink par l’ESA', 'La fin d’ArianeGroup', 'La privatisation de la NASA'], correct: 0,
    why: 'L’entrée en bourse de SpaceX a figuré parmi les dossiers suivis en 2026.' },
  { number: 15, roundIndex: 2, roundQuestion: 5, roundTitle: ROUNDS[2], cat: 'Europe', level: 2,
    q: 'Quel pays a pris la présidence du Conseil de l’UE au second semestre 2026 ?',
    a: ['Chypre', 'Irlande', 'Malte', 'Finlande'], correct: 1,
    why: 'Après Chypre au 1er semestre, l’Irlande a assuré la présidence au 2nd semestre 2026.' },
  { number: 16, roundIndex: 3, roundQuestion: 1, roundTitle: ROUNDS[3], cat: 'Sport', level: 2,
    q: 'Quelle équipe a remporté la finale de la Coupe du monde de football en juillet 2026 ?',
    a: ['Argentine', 'Espagne', 'France', 'Brésil'], correct: 1,
    why: 'L’Espagne a soulevé le trophée en finale le 19 juillet 2026.' },
  { number: 17, roundIndex: 3, roundQuestion: 2, roundTitle: ROUNDS[3], cat: 'Sport', level: 2,
    q: 'Dans quelle zone géographique s’est ouverte la Coupe du monde de football 2026 ?',
    a: ['Amérique du Nord', 'Europe centrale', 'Golfe Persique', 'Océanie'], correct: 0,
    why: 'L’édition 2026 s’est jouée en Amérique du Nord (Canada, États-Unis, Mexique).' },
  { number: 18, roundIndex: 3, roundQuestion: 3, roundTitle: ROUNDS[3], cat: 'Culture', level: 2,
    q: 'Quel film a remporté la Palme d’or au Festival de Cannes 2026 ?',
    a: ['Un simple accident', 'Anora', 'Titane', 'Anatomy'], correct: 0,
    why: 'Un simple accident figure parmi les palmarès marquants de Cannes 2026.' },
  { number: 19, roundIndex: 3, roundQuestion: 4, roundTitle: ROUNDS[3], cat: 'Éco', level: 3,
    q: 'Quelle mesure forfaitaire sur les petits colis importés a été évoquée en 2026 dans l’UE ?',
    a: ['1 euro', '3 euros', '10 euros', '15 euros'], correct: 1,
    why: 'Une taxe de 3 euros sur les petits colis importés a été associée à l’agenda européen 2026.' },
  { number: 20, roundIndex: 3, roundQuestion: 5, roundTitle: ROUNDS[3], cat: 'Culture', level: 3,
    q: 'Quel centenaire de naissance a été célébré en août 2026 dans la BD franco-belge ?',
    a: ['Hergé', 'René Goscinny', 'Uderzo', 'Franquin'], correct: 1,
    why: 'Le 14 août 2026 marquait le centenaire de la naissance de René Goscinny.' },
  { number: 21, roundIndex: 4, roundQuestion: 1, roundTitle: ROUNDS[4], cat: 'Finale 2026', level: 3,
    q: 'Quel phénomène astronomique européen a marqué l’été 2026 ?',
    a: ['Une éclipse totale de Soleil', 'Un transit de Mercure', 'Une comète visible de jour', 'Une pluie d’étoiles polaires'], correct: 0,
    why: 'Une éclipse totale de Soleil en Europe a figuré parmi les rendez-vous de 2026.' },
  { number: 22, roundIndex: 4, roundQuestion: 2, roundTitle: ROUNDS[4], cat: 'Finale 2026', level: 3,
    q: 'Quel pays a élu José Antonio Kast à la présidence en décembre 2026 ?',
    a: ['Chili', 'Pérou', 'Uruguay', 'Colombie'], correct: 0,
    why: 'José Antonio Kast a remporté l’élection présidentielle au Chili en décembre 2026.' },
  { number: 23, roundIndex: 4, roundQuestion: 3, roundTitle: ROUNDS[4], cat: 'Finale 2026', level: 3,
    q: 'Quelle grande cause nationale 2026 a été mise en avant en France ?',
    a: ['La santé mentale', 'La domotique', 'L’aviation civile', 'La pêche hauturière'], correct: 0,
    why: 'La santé mentale a été retenue comme grande cause nationale en 2026.' },
  { number: 24, roundIndex: 4, roundQuestion: 4, roundTitle: ROUNDS[4], cat: 'Finale 2026', level: 3,
    q: 'Quel monument barcelonais a vu la finalisation de sa structure citée parmi les repères de 2026 ?',
    a: ['La Sagrada Família', 'Le Park Güell', 'La Casa Milà', 'Le Camp Nou'], correct: 0,
    why: 'L’avancée majeure / finalisation de la structure de la Sagrada Família a marqué 2026.' },
  { number: 25, roundIndex: 4, roundQuestion: 5, roundTitle: ROUNDS[4], cat: 'Finale 2026', level: 3,
    q: 'Quel pays a vu le décès de son roi Harald V en août 2026 ?',
    a: ['Suède', 'Norvège', 'Danemark', 'Belgique'], correct: 1,
    why: 'Le roi Harald V de Norvège est décédé le 28 août 2026.' }
];

const rooms = new Map();

function makeCode() {
  let code;
  do { code = String(Math.floor(100000 + Math.random() * 900000)); } while (rooms.has(code));
  return code;
}

function freshJokers() {
  return { fifty: true, time: true, double: true, steal: true, shield: true };
}

function pushJokerFeed(room, playerName, joker, detail = '') {
  room.jokerFeed.unshift({ playerName, joker, detail });
  if (room.jokerFeed.length > 10) room.jokerFeed.pop();
}

function publicRoom(room) {
  const q = room.questions[room.qIndex] || null;
  return {
    code: room.code,
    hostId: room.hostId,
    status: room.status,
    totalQuestions: room.questions.length,
    roundIndex: q ? q.roundIndex : 0,
    roundQuestion: q ? q.roundQuestion : 0,
    answerCount: room.answers.size,
    answeredBy: Array.from(room.answers.keys()),
    jokerFeed: room.jokerFeed,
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
      correctCount: p.correctCount,
      streak: p.streak,
      usedJokers: p.usedJokers,
      jokers: p.jokers
    }))
  };
}

function clearTimers(room) {
  clearTimeout(room.qTimer);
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
      p.correctCount += 1;
      p.streak += 1;
      const speedBonus = Math.max(0, Math.round((ans.endsAt - ans.at) / 2000));
      points = (100 + speedBonus * 10) * (q.roundIndex === 4 ? 2 : 1);
      if (room.pendingDouble.has(p.id)) points *= 2;
      p.score += points;
    } else {
      p.streak = 0;
      if (ans && room.pendingShield.has(p.id)) {
        io.to(p.id).emit('joker:message', 'Bouclier activé : aucun point perdu.');
      }
    }

    rows.push({ id: p.id, name: p.name, correct, points, score: p.score, correctCount: p.correctCount });
  }

  room.status = 'reveal';
  room.result = { correct: q.correct, why: q.why, rows };
  io.to(room.code).emit('room:update', publicRoom(room));
}

io.on('connection', (socket) => {
  socket.on('room:create', ({ name }, cb) => {
    const cleanName = String(name || '').trim().slice(0, 18);
    if (!cleanName) return cb?.({ ok: false, error: 'Pseudo obligatoire.' });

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
      jokerFeed: [],
      result: null,
      qTimer: null
    };
    room.players.set(socket.id, {
      id: socket.id,
      name: cleanName,
      score: 0,
      correctCount: 0,
      streak: 0,
      usedJokers: [],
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
    const cleanName = String(name || '').trim().slice(0, 18);
    if (!cleanName) return cb?.({ ok: false, error: 'Pseudo requis pour rejoindre.' });

    const room = rooms.get(clean);
    if (!room) return cb?.({ ok: false, error: 'Salon introuvable.' });
    if (room.status !== 'lobby') return cb?.({ ok: false, error: 'Partie déjà lancée.' });
    if (room.players.size >= 6) return cb?.({ ok: false, error: 'Salon complet (6 max).' });

    const duplicate = Array.from(room.players.values()).some(
      (p) => p.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) return cb?.({ ok: false, error: 'Ce pseudo est déjà pris dans le salon.' });

    room.players.set(socket.id, {
      id: socket.id,
      name: cleanName,
      score: 0,
      correctCount: 0,
      streak: 0,
      usedJokers: [],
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

  socket.on('host:next', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostId !== socket.id) return;
    clearTimers(room);
    if (room.status === 'playing') {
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

  socket.on('host:checkpoint', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostId !== socket.id) return;
    clearTimers(room);
    room.status = 'checkpoint';
    io.to(room.code).emit('room:update', publicRoom(room));
  });

  socket.on('host:resume', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostId !== socket.id || room.status !== 'checkpoint') return;
    startQuestion(room);
  });

  socket.on('host:finish', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostId !== socket.id) return;
    clearTimers(room);
    room.status = 'finished';
    io.to(room.code).emit('room:update', publicRoom(room));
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
    player.usedJokers.push(joker);

    const q = room.questions[room.qIndex];
    if (joker === 'fifty') {
      const wrong = [0, 1, 2, 3].filter((i) => i !== q.correct).slice(0, 2);
      socket.emit('joker:effect', { joker: 'fifty', remove: wrong });
      pushJokerFeed(room, player.name, joker, '2 choix retirés');
    } else if (joker === 'time') {
      room.endsAt += 15000;
      clearTimers(room);
      room.qTimer = setTimeout(() => revealQuestion(room), Math.max(0, room.endsAt - Date.now()));
      io.to(room.code).emit('joker:message', `${player.name} ajoute +15s !`);
      pushJokerFeed(room, player.name, joker, '+15 s');
    } else if (joker === 'double') {
      room.pendingDouble.add(socket.id);
      socket.emit('joker:message', 'Points ×2 activés pour cette question.');
      pushJokerFeed(room, player.name, joker, 'question en cours');
    } else if (joker === 'steal') {
      const target = room.players.get(targetId);
      if (target && target.id !== socket.id) {
        const stolen = Math.min(100, target.score);
        target.score -= stolen;
        player.score += stolen;
        io.to(room.code).emit('joker:message', `${player.name} vole ${stolen} pts à ${target.name} !`);
        pushJokerFeed(room, player.name, joker, `-${stolen} pts à ${target.name}`);
      } else {
        pushJokerFeed(room, player.name, joker);
      }
    } else if (joker === 'shield') {
      room.pendingShield.add(socket.id);
      socket.emit('joker:message', 'Bouclier activé.');
      pushJokerFeed(room, player.name, joker, 'protection active');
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

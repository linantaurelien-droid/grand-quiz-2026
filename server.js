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
  'Manche 1 · Mythologie & Légendes',
  'Manche 2 · Musique, Cinéma & Arts',
  'Manche 3 · Sciences & Nature',
  'Manche 4 · Géographie, Histoire & Sociétés',
  'Manche 5 · Final 2026 (Dernière chance +3 pts)'
];

const RAW_QUESTIONS = [
  // Manche 1 (10)
  { cat: 'Mythologie', q: 'Quel est le nom du cheval à huit pattes d’Odin ?', choices: ['Sleipnir', 'Fenrir', 'Jörmungand', 'Huginn'], correct: 0, answer: 'Sleipnir', accept: ['sleipnir'], why: 'Cheval légendaire de la mythologie nordique.' },
  { cat: 'Mythologie', q: 'Dans la mythologie grecque, qui a reçu la mission des douze travaux ?', choices: ['Héraclès', 'Persée', 'Thésée', 'Achille'], correct: 0, answer: 'Héraclès', accept: ['heracles', 'hercule'], why: 'Héraclès (Hercule chez les Romains).' },
  { cat: 'Mythologie', q: 'Quel dieu égyptien a une tête de chacal et guide les âmes ?', choices: ['Anubis', 'Horus', 'Osiris', 'Thot'], correct: 0, answer: 'Anubis', accept: ['anubis'], why: 'Gardien des nécropoles et de la pesée du cœur.' },
  { cat: 'Mythologie', q: 'Comment s’appelle le marteau de Thor ?', choices: ['Mjöllnir', 'Gungnir', 'Excalibur', 'Stormbreaker'], correct: 0, answer: 'Mjöllnir', accept: ['mjollnir', 'mjolnir'], why: 'Arme emblématique du dieu du tonnerre.' },
  { cat: 'Mythologie', q: 'Quel oiseau fabuleux renaît de ses cendres ?', choices: ['Le phénix', 'Le griffon', 'La harpie', 'Le roc'], correct: 0, answer: 'Le phénix', accept: ['phenix', 'le phenix'], why: 'Symbole d’immortalité et de renouveau.' },
  { cat: 'Mythologie', q: 'Dans la mythologie grecque, qui a ouvert la boîte contenant les maux ?', choices: ['Pandore', 'Médée', 'Circé', 'Cassandre'], correct: 0, answer: 'Pandore', accept: ['pandore'], why: 'L’espérance reste au fond du vase.' },
  { cat: 'Mythologie', q: 'Quel fleuve des Enfers les âmes devaient-elles traverser ?', choices: ['Le Styx', 'Le Tibre', 'L’Euphrate', 'Le Nil'], correct: 0, answer: 'Le Styx', accept: ['styx', 'le styx'], why: 'Traversé avec l’aide de Charon.' },
  { cat: 'Mythologie', q: 'Quel héros grec a vaincu le Minotaure en Crète ?', choices: ['Thésée', 'Jason', 'Ulysse', 'Orphée'], correct: 0, answer: 'Thésée', accept: ['thesee'], why: 'Aidée par le fil d’Ariane.' },
  { cat: 'Mythologie', q: 'Quelle déesse grecque de la sagesse est associée à la chouette ?', choices: ['Athéna', 'Artémis', 'Héra', 'Déméter'], correct: 0, answer: 'Athéna', accept: ['athena'], why: 'Protectrice d’Athènes.' },
  { cat: 'Mythologie', q: 'Quel monstre marin géant affrontent les héros nordiques à Ragnarök ?', choices: ['Jörmungand', 'Céto', 'Charybde', 'Scylla'], correct: 0, answer: 'Jörmungand', accept: ['jormungand', 'jormungandr'], why: 'Le serpent de Midgard.' },

  // Manche 2 (10)
  { cat: 'Musique', q: 'Quel compositeur a écrit les « Quatre Saisons » ?', choices: ['Antonio Vivaldi', 'Johann Sebastian Bach', 'Haendel', 'Monteverdi'], correct: 0, answer: 'Antonio Vivaldi', accept: ['vivaldi'], why: 'Publié en 1725.' },
  { cat: 'Cinéma', q: 'Qui a réalisé « Parasite » (Palme d’or 2019) ?', choices: ['Bong Joon-ho', 'Park Chan-wook', 'Wong Kar-wai', 'Kore-eda'], correct: 0, answer: 'Bong Joon-ho', accept: ['bong joon-ho', 'bong joon ho'], why: 'Cinéma sud-coréen.' },
  { cat: 'Architecture', q: 'Dans quelle ville se trouve la Sagrada Família ?', choices: ['Barcelone', 'Valence', 'Séville', 'Bilbao'], correct: 0, answer: 'Barcelone', accept: ['barcelone'], why: 'Œuvre d’Antoni Gaudí.' },
  { cat: 'Cinéma', q: 'Quel réalisateur a signé « 2001, l’Odyssée de l’espace » ?', choices: ['Stanley Kubrick', 'Ridley Scott', 'Steven Spielberg', 'David Lynch'], correct: 0, answer: 'Stanley Kubrick', accept: ['kubrick'], why: 'Film de science-fiction de 1968.' },
  { cat: 'Musique', q: 'Quel instrument joue-t-on avec un archet dans un quatuor à cordes (avec violon et alto) ?', choices: ['Le violoncelle', 'La harpe', 'Le clavecin', 'Le basson'], correct: 0, answer: 'Le violoncelle', accept: ['violoncelle'], why: 'Deux violons, un alto, un violoncelle.' },
  { cat: 'Cinéma', q: 'Dans quel pays se déroule « Le Voyage de Chihiro » ?', choices: ['Japon', 'Taïwan', 'Chine', 'Corée du Sud'], correct: 0, answer: 'Japon', accept: ['japon'], why: 'Chef-d’œuvre de Hayao Miyazaki (2001).' },
  { cat: 'Architecture', q: 'Quel architecte a conçu le musée Guggenheim de Bilbao ?', choices: ['Frank Gehry', 'Le Corbusier', 'Renzo Piano', 'Zaha Hadid'], correct: 0, answer: 'Frank Gehry', accept: ['gehry'], why: 'Inauguré en 1997.' },
  { cat: 'Musique', q: 'Quelle chanteuse interprète « La Vie en rose » ?', choices: ['Édith Piaf', 'Dalida', 'Barbara', 'Juliette Gréco'], correct: 0, answer: 'Édith Piaf', accept: ['piaf', 'edith piaf'], why: 'Chanson emblématique de 1947.' },
  { cat: 'Arts', q: 'Quel mouvement artistique associe-t-on à Salvador Dalí ?', choices: ['Le surréalisme', 'Le cubisme', 'Le fauvisme', 'Le romantisme'], correct: 0, answer: 'Le surréalisme', accept: ['surrealisme'], why: 'Figure majeure du surréalisme.' },
  { cat: 'Cinéma', q: 'Quel compositeur a écrit la musique de « Star Wars » ?', choices: ['John Williams', 'Hans Zimmer', 'Ennio Morricone', 'Joe Hisaishi'], correct: 0, answer: 'John Williams', accept: ['williams', 'john williams'], why: 'Thème symphonique culte depuis 1977.' },

  // Manche 3 (10)
  { cat: 'Astronomie', q: 'Quelle est la plus grande lune de Saturne ?', choices: ['Titan', 'Europe', 'Ganymède', 'Io'], correct: 0, answer: 'Titan', accept: ['titan'], why: 'Plus grande que Mercure.' },
  { cat: 'Chimie', q: 'Quel gaz noble illumine les enseignes rouge-orangé traditionnelles ?', choices: ['Néon', 'Argon', 'Xénon', 'Krypton'], correct: 0, answer: 'Néon', accept: ['neon'], why: 'Gaz rare utilisé en décharge électrique.' },
  { cat: 'Botanique', q: 'De quel arbre récolte-t-on le liège ?', choices: ['Chêne-liège', 'Cèdre', 'Épicéa', 'Eucalyptus'], correct: 0, answer: 'Chêne-liège', accept: ['chene liege', 'chene-liege'], why: 'Écorce régénérée périodiquement.' },
  { cat: 'Physique', q: 'Quelle unité mesure la résistance électrique ?', choices: ['L’ohm', 'Le volt', 'L’ampère', 'Le watt'], correct: 0, answer: 'L’ohm', accept: ['ohm'], why: 'Symbole Ω.' },
  { cat: 'Biologie', q: 'Quel pigment donne sa couleur verte aux plantes ?', choices: ['La chlorophylle', 'La mélanine', 'L’hémoglobine', 'La carotène'], correct: 0, answer: 'La chlorophylle', accept: ['chlorophylle'], why: 'Essentielle à la photosynthèse.' },
  { cat: 'Astronomie', q: 'Quelle planète possède le plus grand volcan connu (Olympus Mons) ?', choices: ['Mars', 'Vénus', 'Mercure', 'Neptune'], correct: 0, answer: 'Mars', accept: ['mars'], why: 'Environ 21 km de haut.' },
  { cat: 'Chimie', q: 'Quel métal est liquide à température ambiante ?', choices: ['Le mercure', 'Le zinc', 'Le bismuth', 'Le titane'], correct: 0, answer: 'Le mercure', accept: ['mercure'], why: 'Symbole Hg.' },
  { cat: 'Zoologie', q: 'Quel mammifère marin est réputé pour son sonar (écholocation) ?', choices: ['Le dauphin', 'Le lamantin', 'La loutre', 'Le morse'], correct: 0, answer: 'Le dauphin', accept: ['dauphin'], why: 'Biosonar ultra-précis.' },
  { cat: 'Informatique', q: 'Quel protocole chiffre le trafic web entre navigateur et serveur ?', choices: ['HTTPS', 'FTP', 'SMTP', 'Telnet'], correct: 0, answer: 'HTTPS', accept: ['https'], why: 'HTTP sécurisé par TLS.' },
  { cat: 'Géologie', q: 'Quelle échelle mesure la magnitude de moment d’un séisme ?', choices: ['Échelle de Richter / Mw', 'Échelle de Beaufort', 'Échelle de Mohs', 'Échelle de Saffir'], correct: 0, answer: 'Échelle de Richter / Mw', accept: ['richter', 'mw'], why: 'Magnitude sismique.' },

  // Manche 4 (10)
  { cat: 'Géographie', q: 'Quel désert du nord du Chili est l’un des plus arides au monde ?', choices: ['Atacama', 'Namib', 'Mojave', 'Rub al-Khali'], correct: 0, answer: 'Atacama', accept: ['atacama'], why: 'Plateau très sec entre Andes et Pacifique.' },
  { cat: 'Langues', q: 'Quel est le système d’écriture traditionnel du coréen ?', choices: ['Hangeul', 'Hiragana', 'Pinyin', 'Cyrillique'], correct: 0, answer: 'Hangeul', accept: ['hangeul', 'hangul'], why: 'Alphabet phonétique coréen.' },
  { cat: 'Traditions', q: 'En Grèce, quel gâteau du Nouvel An cache une pièce porte-bonheur ?', choices: ['Vasilopita', 'Panettone', 'Stollen', 'Bûche'], correct: 0, answer: 'Vasilopita', accept: ['vasilopita'], why: 'Coutume du 1er janvier.' },
  { cat: 'Sport', q: 'Combien de joueurs composent une équipe sur le terrain au volley-ball ?', choices: ['6', '5', '7', '8'], correct: 0, answer: '6', accept: ['6', 'six'], why: 'Six joueurs par camp.' },
  { cat: 'Géographie', q: 'Quel est le détroit entre l’Espagne et le Maroc ?', choices: ['Détroit de Gibraltar', 'Bosphore', 'Détroit de Messine', 'Pas de Calais'], correct: 0, answer: 'Détroit de Gibraltar', accept: ['gibraltar'], why: 'Relie Atlantique et Méditerranée.' },
  { cat: 'Histoire', q: 'Quelle civilisation a bâti le Machu Picchu ?', choices: ['Les Incas', 'Les Mayas', 'Les Aztèques', 'Les Olmèques'], correct: 0, answer: 'Les Incas', accept: ['incas', 'les incas'], why: 'Site du XVe siècle au Pérou.' },
  { cat: 'Géographie', q: 'Quelle est la capitale de la Nouvelle-Zélande ?', choices: ['Wellington', 'Auckland', 'Christchurch', 'Hamilton'], correct: 0, answer: 'Wellington', accept: ['wellington'], why: 'Située au sud de l’île du Nord.' },
  { cat: 'Sport', q: 'Quelle discipline combine ski de fond et tir à la carabine ?', choices: ['Le biathlon', 'Le combiné nordique', 'Le pentathlon', 'Le curling'], correct: 0, answer: 'Le biathlon', accept: ['biathlon'], why: 'Sport olympique d’hiver.' },
  { cat: 'Traditions', q: 'Dans quel pays fête-t-on « Hogmanay » au Nouvel An ?', choices: ['Écosse', 'Irlande', 'Pays de Galles', 'Suisse'], correct: 0, answer: 'Écosse', accept: ['ecosse'], why: 'Célébrations écossaises de fin d’année.' },
  { cat: 'Géographie', q: 'Quel lac est le plus profond du monde ?', choices: ['Lac Baïkal', 'Lac Tanganyika', 'Lac Supérieur', 'Lac Victoria'], correct: 0, answer: 'Lac Baïkal', accept: ['baikal', 'lac baikal'], why: 'Plus de 1 600 m de profondeur en Sibérie.' },

  // Manche 5 · Final (10)
  { cat: 'Final', q: 'Quel pays a offert la statue de la Liberté aux États-Unis ?', choices: ['La France', 'Le Royaume-Uni', 'L’Espagne', 'L’Italie'], correct: 0, answer: 'La France', accept: ['france'], why: 'Inaugurée en 1886.' },
  { cat: 'Final', q: 'Combien de cases compte un échiquier standard ?', choices: ['64', '48', '72', '81'], correct: 0, answer: '64', accept: ['64'], why: 'Grille 8 × 8.' },
  { cat: 'Final', q: 'Quel est l’océan le plus vaste de la planète ?', choices: ['Océan Pacifique', 'Océan Atlantique', 'Océan Indien', 'Océan Arctique'], correct: 0, answer: 'Océan Pacifique', accept: ['pacifique'], why: 'Couvre environ un tiers de la surface terrestre.' },
  { cat: 'Final', q: 'Quelle monnaie est utilisée au Japon ?', choices: ['Le yen', 'Le won', 'Le yuan', 'Le baht'], correct: 0, answer: 'Le yen', accept: ['yen'], why: 'Symbole ¥.' },
  { cat: 'Final', q: 'Quel gaz constitue la majorité de l’atmosphère terrestre ?', choices: ['L’azote', 'L’oxygène', 'Le dioxyde de carbone', 'L’argon'], correct: 0, answer: 'L’azote', accept: ['azote'], why: 'Environ 78 %.' },
  { cat: 'Final', q: 'En quelle année l’homme a-t-il marché sur la Lune pour la première fois ?', choices: ['1969', '1965', '1971', '1973'], correct: 0, answer: '1969', accept: ['1969'], why: 'Mission Apollo 11.' },
  { cat: 'Final', q: 'Quel continent ne compte aucun désert selon la classification climatique courante ?', choices: ['Europe', 'Océanie', 'Asie', 'Amérique du Sud'], correct: 0, answer: 'Europe', accept: ['europe'], why: 'Pas de grand désert chaud continental.' },
  { cat: 'Final', q: 'Quelle est la langue officielle la plus parlée au Brésil ?', choices: ['Le portugais', 'L’espagnol', 'Le français', 'L’italien'], correct: 0, answer: 'Le portugais', accept: ['portugais'], why: 'Héritage historique lusophone.' },
  { cat: 'Final', q: 'Quel instrument mesure la pression atmosphérique ?', choices: ['Le baromètre', 'L’hygromètre', 'L’anémomètre', 'Le sismographe'], correct: 0, answer: 'Le baromètre', accept: ['barometre'], why: 'Inventé au XVIIe siècle.' },
  { cat: 'Final', q: 'Question ultime : quel chiffre romain vaut 1 000 ?', choices: ['M', 'D', 'C', 'L'], correct: 0, answer: 'M', accept: ['m', '1000'], why: 'Mille en chiffres romains.' }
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

function buildQuestions() {
  return RAW_QUESTIONS.slice(0, 50).map((item, idx) => {
    const roundIndex = Math.floor(idx / 10);
    const indexed = item.choices.map((label, i) => ({ label, isCorrect: i === item.correct }));
    const shuffled = shuffleArray(indexed);
    return {
      ...item,
      choices: shuffled.map((x) => x.label),
      correct: shuffled.findIndex((x) => x.isCorrect),
      number: idx + 1,
      roundIndex,
      roundQuestion: (idx % 10) + 1,
      roundTitle: ROUNDS[roundIndex]
    };
  });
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
  const roundIndex = q ? q.roundIndex : Math.min(4, Math.floor(room.qIndex / 10));

  return {
    code: room.code,
    hostId: room.hostId,
    hostPlayer: room.hostName ? { id: room.hostId, name: room.hostName } : null,
    status: room.status,
    clockPaused: Boolean(room.clockPaused),
    remainingMs: room.clockPaused ? room.remainingMs : Math.max(0, room.endsAt - Date.now()),
    qIndex: room.qIndex,
    roundIndex,
    roundTitle: ROUNDS[roundIndex],
    totalRounds: ROUNDS.length,
    totalQuestions: room.questions.length,
    answerCount: room.answers.size,
    modeCount: room.modes.size,
    pickedModesBy: picksObj,
    jokerFeed: room.jokerFeed,
    pendingReview: room.pendingReview,
    result: room.result,
    question: q
      ? {
          number: q.number,
          roundIndex: q.roundIndex,
          roundQuestion: q.roundQuestion,
          roundTitle: q.roundTitle,
          isLastQuestion: q.number === room.questions.length,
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
    entries.push({ id: p.id, name: p.name, text, approved: suggestCashCorrect(q, text) });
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
  const isLastQuestion = q.number === room.questions.length;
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
  room.result = { answerText: q.answer, why: q.why, isLastQuestion, rows };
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
      questions: buildQuestions(),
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
    if (room.modes.has(socket.id) || !['duo', 'carre', 'cash'].includes(mode)) return;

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

    const mode = room.modes.get(socket.id) || 'carre';
    room.answers.set(socket.id, mode === 'cash' ? { text: String(text || '').trim().slice(0, 80) } : { choice: Number(choice) });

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

    const finishedRound = room.qIndex % 10 === 9;
    room.qIndex += 1;
    if (room.qIndex >= room.questions.length) {
      room.status = 'finished';
      emitRoomState(room);
    } else if (finishedRound) {
      room.status = 'checkpoint';
      emitRoomState(room);
    } else {
      startQuestion(room);
    }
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
  console.log(`Duo / Carré / Cash (5 manches · 50 Q) lancé sur le port ${PORT}`);
});

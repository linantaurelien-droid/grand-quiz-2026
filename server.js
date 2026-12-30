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
  'Manche 1 · Traditions & Réveillon',
  'Manche 2 · Gastronomie & Table',
  'Manche 3 · Réponses Libres (Validation Animateur)',
  'Manche 4 · Géo, Histoire & Science',
  'Manche 5 · Final 2026 (×2 rapide)'
];

const QUESTIONS = [
  // Manche 1 (10)
  { cat: 'Traditions', level: 2, q: 'Dans quel pays mange-t-on 12 grains de raisin aux 12 coups de minuit ?', a: ['Espagne', 'Portugal', 'Italie', 'Argentine'], correct: 0, hint: 'Puerta del Sol.', why: 'Tradition espagnole du 31 décembre.' },
  { cat: 'Traditions', level: 3, q: 'Combien de coups sonnent les cloches des temples au Japon au Nouvel An ?', a: ['64', '108', '144', '365'], correct: 1, hint: 'Chiffre bouddhique.', why: 'Les 108 coups symbolisent la purification.' },
  { cat: 'Traditions', level: 2, q: 'Dans quel pays brise-t-on de la vaisselle contre la porte des proches ?', a: ['Danemark', 'Suède', 'Norvège', 'Islande'], correct: 0, hint: 'Plus il y a de tessons, mieux c’est.', why: 'Coutume du réveillon danois.' },
  { cat: 'Traditions', level: 3, q: 'Quel fuseau horaire ouvre officiellement le passage à la nouvelle année ?', a: ['UTC+12', 'UTC+13', 'UTC+14', 'UTC+10'], correct: 2, hint: 'Kiribati.', why: 'Kiritimati est à UTC+14.' },
  { cat: 'Traditions', level: 2, q: 'En Écosse, comment appelle-t-on le premier visiteur après minuit ?', a: ['First-footing', 'Hogmanay', 'Ceilidh', 'Beltane'], correct: 0, hint: 'Premier seuil.', why: 'Le first-footing porte chance.' },
  { cat: 'Traditions', level: 2, q: 'En Amérique latine, quelle couleur est associée à la chance financière ?', a: ['Jaune / Or', 'Rouge', 'Bleu', 'Vert'], correct: 0, hint: 'Pas l’amour.', why: 'Le jaune ou l’or évoque la prospérité.' },
  { cat: 'Traditions', level: 3, q: 'En quelle année a eu lieu la première descente de la boule à Times Square ?', a: ['1899', '1907', '1923', '1936'], correct: 1, hint: 'Début du XXe siècle.', why: '31 décembre 1907.' },
  { cat: 'Traditions', level: 2, q: 'Quelle plante est traditionnellement associée aux baisers du Nouvel An ?', a: ['Le gui', 'Le houx', 'Le lierre', 'Le buis'], correct: 0, hint: 'Baies blanches.', why: 'Le gui figure dans le folklore hivernal.' },
  { cat: 'Traditions', level: 3, q: 'Quel pape a succédé à Sylvestre Ier en 336 ?', a: ['Marc', 'Damase Ier', 'Jules Ier', 'Libère'], correct: 0, hint: 'Pontificat bref.', why: 'Marc a succédé à Sylvestre Ier.' },
  { cat: 'Traditions', level: 2, q: 'Quel chant traditionnel accompagne souvent minuit dans les pays anglophones ?', a: ['Auld Lang Syne', 'God Save the King', 'Amazing Grace', 'Shenandoah'], correct: 0, hint: 'Ce n’est pas un hymne national.', why: 'Poème de Robert Burns.' },

  // Manche 2 (10)
  { cat: 'Gastronomie', level: 2, q: 'Quel terme désigne un champagne sans ajout de sucre après dégorgement ?', a: ['Brut Nature', 'Extra-Sec', 'Demi-sec', 'Doux'], correct: 0, hint: '0 g/L ajouté.', why: 'Brut Nature ou Pas dosé.' },
  { cat: 'Gastronomie', level: 3, q: 'Quelle réaction dore une viande saisie à la poêle ?', a: ['Réaction de Maillard', 'Caramélisation pure', 'Émulsion', 'Gélatinisation'], correct: 0, hint: 'Acides aminés + sucres.', why: 'La réaction de Maillard crée les arômes.' },
  { cat: 'Gastronomie', level: 2, q: 'Qu’est-ce qu’une poularde ?', a: ['Une femelle engraissée', 'Un mâle castré', 'Une dinde jeune', 'Une oie sauvage'], correct: 0, hint: 'Le chapon est le mâle.', why: 'Différence de sexe et d’élevage.' },
  { cat: 'Gastronomie', level: 2, q: 'Quel fromage AOP est affiné à Roquefort-sur-Soulzon ?', a: ['Roquefort', 'Fourme d’Ambert', 'Bleu d’Auvergne', 'Bresse Bleu'], correct: 0, hint: 'Brebis.', why: 'Caves naturelles du Combalou.' },
  { cat: 'Gastronomie', level: 3, q: 'Que désigne une garniture « forestière » ?', a: ['Champignons, lardons, oignons', 'Marrons et céleri', 'Vin rouge et moelle', 'Poireaux et crème'], correct: 0, hint: 'Sous-bois.', why: 'Classique de la cuisine française.' },
  { cat: 'Gastronomie', level: 2, q: 'En Italie, quel aliment du 31 décembre évoque des pièces ?', a: ['Les lentilles', 'Les gnocchis', 'Les châtaignes', 'Les fèves'], correct: 0, hint: 'Légumineuse.', why: 'Symbole d’abondance.' },
  { cat: 'Gastronomie', level: 3, q: 'Quel composant donne le piquant au gingembre frais ?', a: ['Le gingérol', 'La capsaïcine', 'La pipérine', 'L’allicine'], correct: 0, hint: 'Pas le piment.', why: 'Composé actif du rhizome frais.' },
  { cat: 'Gastronomie', level: 2, q: 'Quel condiment équilibre classiquement un foie gras poêlé ?', a: ['Chutney de figue', 'Raifort pur', 'Soja clair', 'Vinaigre blanc'], correct: 0, hint: 'Doux-acide.', why: 'Coupe la richesse lipidique.' },
  { cat: 'Gastronomie', level: 3, q: 'Quelle méthode produit la mousse du champagne ?', a: ['Prise de mousse en bouteille', 'Gazéification', 'Cuve close unique', 'Macération'], correct: 0, hint: 'Seconde fermentation.', why: 'Méthode champenoise.' },
  { cat: 'Gastronomie', level: 2, q: 'Quel bassin ostréicole est réputé pour ses affinages en claires ?', a: ['Marennes-Oléron', 'Arcachon', 'Cancale', 'Thau'], correct: 0, hint: 'Charente-Maritime.', why: 'Pousses et spéciales en claire.' },

  // Manche 3 · Réponses libres (10)
  { cat: 'Littérature', level: 2, type: 'open', q: 'Quel auteur a écrit « Les Misérables » ?', answer: 'Victor Hugo', accept: ['hugo'], hint: 'XIXe siècle.', why: 'Publié en 1862.' },
  { cat: 'Littérature', level: 3, type: 'open', q: 'Qui a écrit « Le Comte de Monte-Cristo » ?', answer: 'Alexandre Dumas', accept: ['dumas'], hint: 'Edmond Dantès.', why: 'Roman d’aventure de 1844.' },
  { cat: 'Littérature', level: 3, type: 'open', q: 'Quel roman de George Orwell met en scène Big Brother ?', answer: '1984', accept: ['mille neuf cent quatre-vingt-quatre'], hint: '1949.', why: 'Roman dystopique.' },
  { cat: 'Littérature', level: 2, type: 'open', q: 'Qui a créé Sherlock Holmes ?', answer: 'Arthur Conan Doyle', accept: ['conan doyle', 'doyle'], hint: 'Baker Street.', why: 'Première apparition en 1887.' },
  { cat: 'Littérature', level: 3, type: 'open', q: 'Quel auteur colombien a écrit « Cent Ans de solitude » ?', answer: 'Gabriel García Márquez', accept: ['garcia marquez', 'marquez'], hint: 'Macondo.', why: 'Réalisme magique (1967).' },
  { cat: 'Littérature', level: 3, type: 'open', q: 'Quel roman d’Albert Camus commence par « Aujourd’hui, maman est morte » ?', answer: 'L’Étranger', accept: ['letranger', 'l etranger'], hint: '1942.', why: 'Meursault.' },
  { cat: 'Littérature', level: 2, type: 'open', q: 'Qui a écrit « Orgueil et Préjugés » ?', answer: 'Jane Austen', accept: ['austen'], hint: '1813.', why: 'Classique anglais.' },
  { cat: 'Littérature', level: 3, type: 'open', q: 'Qui a écrit « Crime et Châtiment » ?', answer: 'Fiodor Dostoïevski', accept: ['dostoievski', 'dostoevsky'], hint: 'Saint-Pétersbourg.', why: '1866.' },
  { cat: 'Littérature', level: 3, type: 'open', q: 'Qui est l’auteur des « Fleurs du mal » ?', answer: 'Charles Baudelaire', accept: ['baudelaire'], hint: '1857.', why: 'Recueil de poésie.' },
  { cat: 'Littérature', level: 2, type: 'open', q: 'Qui a écrit « Le Petit Prince » ?', answer: 'Antoine de Saint-Exupéry', accept: ['saint exupery'], hint: '1943.', why: 'Conte philosophique.' },

  // Manche 4 · Géo, Histoire & Science (10)
  { cat: 'Géographie', level: 3, q: 'Quel pays couvre le plus de fuseaux horaires (avec outre-mer) ?', a: ['France', 'Russie', 'États-Unis', 'Royaume-Uni'], correct: 0, hint: '12 fuseaux.', why: 'Grâce à ses territoires d’outre-mer.' },
  { cat: 'Géographie', level: 3, q: 'Quel détroit sépare l’Asie de l’Amérique du Nord ?', a: ['Détroit de Béring', 'Détroit d’Ormuz', 'Détroit de Malacca', 'Détroit de Magellan'], correct: 0, hint: 'Pacifique / Arctique.', why: 'Détroit de Béring.' },
  { cat: 'Histoire', level: 3, q: 'Quelle année marque la paix de Westphalie ?', a: ['1648', '1618', '1659', '1713'], correct: 0, hint: 'Fin de la guerre de Trente Ans.', why: 'Traités de 1648.' },
  { cat: 'Histoire', level: 3, q: 'Combien de jours ont été sautés en France en décembre 1582 ?', a: ['10 jours', '7 jours', '11 jours', '13 jours'], correct: 0, hint: 'Après le 9 venait le 20.', why: 'Passage au calendrier grégorien.' },
  { cat: 'Histoire', level: 3, q: 'Quel traité a mis fin à la Première Guerre mondiale avec l’Allemagne ?', a: ['Traité de Versailles', 'Traité de Saint-Germain', 'Traité de Brest-Litovsk', 'Traité de Sèvres'], correct: 0, hint: '1919.', why: 'Signé le 28 juin 1919.' },
  { cat: 'Science et vie', level: 3, q: 'Quel atome sert de référence historique à la seconde ?', a: ['Césium-133', 'Rubidium-87', 'Hydrogène-1', 'Carbone-12'], correct: 0, hint: '9 192 631 770 périodes.', why: 'Transition hyperfine du césium-133.' },
  { cat: 'Science et vie', level: 3, q: 'Quel organite produit l’essentiel de l’ATP cellulaire ?', a: ['Mitochondrie', 'Appareil de Golgi', 'Lysosome', 'Ribosome'], correct: 0, hint: 'Respiration cellulaire.', why: 'Centrale énergétique de la cellule.' },
  { cat: 'Science et vie', level: 3, q: 'Quel phénomène dévie les vents à cause de la rotation terrestre ?', a: ['Force de Coriolis', 'Effet Venturi', 'Diffusion de Rayleigh', 'Poussée d’Archimède'], correct: 0, hint: 'Hémisphère nord : droite.', why: 'Force de Coriolis.' },
  { cat: 'Géographie', level: 3, q: 'Quelle capitale d’Amérique du Sud est la plus haute ?', a: ['La Paz', 'Bogotá', 'Quito', 'Lima'], correct: 0, hint: 'Plus de 3 600 m.', why: 'Siège du gouvernement bolivien.' },
  { cat: 'Science et vie', level: 3, q: 'Quel cycle fixe le carbone lors de la photosynthèse ?', a: ['Cycle de Calvin', 'Cycle de Krebs', 'Glycolyse', 'Cycle de l’urée'], correct: 0, hint: 'Chloroplastes.', why: 'Phase sombre de la photosynthèse.' },

  // Manche 5 · Final (10)
  { cat: 'Final', level: 3, q: 'Quand la Terre est-elle au périhélie ?', a: ['Début janvier', 'Début juillet', 'Fin septembre', 'Fin mars'], correct: 0, hint: 'Hiver boréal.', why: 'Environ 147 millions de km du Soleil.' },
  { cat: 'Final', level: 3, q: 'Quel fleuve traverse le plus de pays en Europe ?', a: ['Danube', 'Rhin', 'Elbe', 'Loire'], correct: 0, hint: 'Jusqu’à la mer Noire.', why: 'Le Danube.' },
  { cat: 'Final', level: 3, q: 'Qui dirigeait l’Empire ottoman au XVIe siècle (1520-1566) ?', a: ['Soliman le Magnifique', 'Mehmed II', 'Sélim Ier', 'Bayezid II'], correct: 0, hint: 'Istanbul.', why: 'Soliman Ier.' },
  { cat: 'Final', level: 3, q: 'Quelle enzyme déroule l’ADN lors de la réplication ?', a: ['Hélicase', 'Ligase', 'Polymérase', 'Transcriptase'], correct: 0, hint: 'Casse les liaisons H.', why: 'L’hélicase.' },
  { cat: 'Final', level: 3, q: 'Qui a écrit « Voyage au bout de la nuit » (1932) ?', a: ['Louis-Ferdinand Céline', 'André Malraux', 'Jean Giono', 'Henri Barbusse'], correct: 0, hint: '1932.', why: 'Céline.' },
  { cat: 'Final', level: 3, q: 'Vitesse approximative de la lumière dans le vide ?', a: ['300 000 km/s', '150 000 km/s', '30 000 km/s', '1 080 km/h'], correct: 0, hint: 'Constante c.', why: 'Environ 299 792 km/s.' },
  { cat: 'Final', level: 3, q: 'Quel est le plus vaste désert chaud du monde ?', a: ['Sahara', 'Gobi', 'Atacama', 'Kalahari'], correct: 0, hint: 'Afrique du Nord.', why: 'Plus de 9 millions de km².' },
  { cat: 'Final', level: 3, q: 'Année de la chute du mur de Berlin ?', a: ['1989', '1987', '1991', '1985'], correct: 0, hint: '9 novembre.', why: '1989.' },
  { cat: 'Final', level: 3, q: 'Quelles liaisons unissent les bases complémentaires de l’ADN ?', a: ['Liaisons hydrogène', 'Ponts disulfures', 'Liaisons ioniques', 'Liaisons peptidiques'], correct: 0, hint: 'A=T et G≡C.', why: 'Liaisons hydrogène.' },
  { cat: 'Final', level: 3, q: 'Qu’est-ce que l’année sidérale ?', a: ['Révolution par rapport aux étoiles fixes', 'Entre deux solstices', '366 jours', 'Cycle lunaire'], correct: 0, hint: 'Précession des équinoxes.', why: 'Environ 20 minutes plus longue que l’année tropique.' }
];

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

function suggestOpenCorrect(q, textAnswer) {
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

function buildQuestions(list) {
  return list.slice(0, 50).map((item, idx) => {
    const roundIndex = Math.floor(idx / 10);
    if (item.type === 'open') {
      return { ...item, a: [], number: idx + 1, roundIndex, roundQuestion: (idx % 10) + 1, roundTitle: ROUNDS[roundIndex] };
    }
    const indexed = item.a.map((label, i) => ({ label, isCorrect: i === item.correct }));
    const shuffled = shuffleArray(indexed);
    return {
      ...item,
      a: shuffled.map((x) => x.label),
      correct: shuffled.findIndex((x) => x.isCorrect),
      number: idx + 1,
      roundIndex,
      roundQuestion: (idx % 10) + 1,
      roundTitle: ROUNDS[roundIndex]
    };
  });
}

function freshJokers() {
  return { fifty: true, double: true, chrono: true };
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
    hostPlayer: room.hostName ? { id: room.hostId, name: room.hostName } : null,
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
          type: q.type || 'mcq',
          cat: q.cat,
          level: q.level,
          q: q.q,
          a: q.type === 'open' ? [] : q.a,
          endsAt: room.endsAt
        }
      : null,
    pendingReview: room.pendingReview,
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
  room.pendingReview = null;
  room.result = null;
  room.pendingDouble = new Set();
  room.endsAt = Date.now() + 25000;
  io.to(room.code).emit('room:update', publicRoom(room));
  room.qTimer = setTimeout(() => onQuestionTimeUp(room), 25000);
}

function onQuestionTimeUp(room) {
  if (room.status !== 'playing') return;
  const q = room.questions[room.qIndex];
  if (q.type === 'open') openHostReview(room);
  else revealQuestion(room);
}

function openHostReview(room) {
  if (room.status !== 'playing') return;
  clearTimers(room);
  const q = room.questions[room.qIndex];
  const entries = Array.from(room.players.values()).map((p) => {
    const ans = room.answers.get(p.id);
    const text = ans ? ans.text : '';
    return { id: p.id, name: p.name, text, at: ans ? ans.at : Infinity, approved: ans ? suggestOpenCorrect(q, text) : false };
  });
  room.status = 'review';
  room.pendingReview = { answerText: q.answer, why: q.why, entries };
  io.to(room.code).emit('room:update', publicRoom(room));
}

function revealQuestion(room, overrideMap = null) {
  if (room.status !== 'playing' && room.status !== 'review') return;
  clearTimers(room);
  const q = room.questions[room.qIndex];
  const isOpen = q.type === 'open';
  const basePoints = q.level === 3 ? 2 : 1;
  const correctnessById = new Map();

  for (const p of room.players.values()) {
    const ans = room.answers.get(p.id);
    let ok = false;
    if (isOpen && overrideMap && overrideMap.has(p.id)) ok = Boolean(overrideMap.get(p.id));
    else if (isOpen) ok = ans ? suggestOpenCorrect(q, ans.text) : false;
    else ok = Boolean(ans && ans.choice === q.correct);
    correctnessById.set(p.id, ok);
  }

  let fastestWinnerId = null;
  if (q.roundIndex === 4) {
    let bestTime = Infinity;
    for (const p of room.players.values()) {
      const ans = room.answers.get(p.id);
      if (ans && correctnessById.get(p.id) && ans.at < bestTime) {
        bestTime = ans.at;
        fastestWinnerId = p.id;
      }
    }
  }

  const rows = [];
  for (const p of room.players.values()) {
    const ans = room.answers.get(p.id);
    const correct = correctnessById.get(p.id);
    let points = 0;
    if (correct) {
      p.correctCount += 1;
      p.streak += 1;
      points = basePoints;
      if (q.roundIndex === 4 && p.id === fastestWinnerId) points *= 2;
      if (room.pendingDouble.has(p.id)) points *= 2;
      p.score += points;
    } else {
      p.streak = 0;
    }
    rows.push({
      id: p.id,
      name: p.name,
      text: isOpen && ans ? ans.text : '',
      correct,
      points,
      score: p.score,
      correctCount: p.correctCount,
      fastest: q.roundIndex === 4 && p.id === fastestWinnerId
    });
  }

  room.status = 'reveal';
  room.pendingReview = null;
  room.result = {
    type: isOpen ? 'open' : 'mcq',
    correct: isOpen ? null : q.correct,
    answerText: isOpen ? q.answer : q.a[q.correct],
    why: q.why,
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
      questions: buildQuestions(QUESTIONS),
      qIndex: 0,
      endsAt: 0,
      players: new Map(),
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
    console.log(`[room:create] code=${code} host=${cleanName} rooms=${rooms.size}`);
    io.to(code).emit('room:update', publicRoom(room));
    cb?.({ ok: true, code });
  });

  socket.on('room:join', ({ code, name }, cb) => {
    const clean = String(code || '').replace(/\D/g, '').slice(0, 6);
    const cleanName = String(name || '').trim().slice(0, 18);
    if (!cleanName) return cb?.({ ok: false, error: 'Pseudo requis.' });

    const room = rooms.get(clean);
    if (!room) {
      console.log(`[room:join] miss code=${clean} rooms=${Array.from(rooms.keys()).join(',')}`);
      return cb?.({ ok: false, error: 'Salon introuvable.' });
    }
    if (room.status !== 'lobby') return cb?.({ ok: false, error: 'Partie déjà lancée.' });
    if (room.players.size >= 6) return cb?.({ ok: false, error: 'Salon complet (6 joueurs max).' });

    const taken =
      room.hostName?.toLowerCase() === cleanName.toLowerCase() ||
      Array.from(room.players.values()).some((p) => p.name.toLowerCase() === cleanName.toLowerCase());
    if (taken) return cb?.({ ok: false, error: 'Pseudo déjà pris.' });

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
    if (!room || room.hostId !== socket.id || room.players.size < 1) return;
    room.qIndex = 0;
    startQuestion(room);
  });

  socket.on('host:next', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostId !== socket.id) return;
    clearTimers(room);
    if (room.status === 'playing') {
      const q = room.questions[room.qIndex];
      if (q.type === 'open') openHostReview(room);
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

  socket.on('answer:submit', ({ choice, text }) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.status !== 'playing' || socket.id === room.hostId) return;
    if (!room.players.has(socket.id) || room.answers.has(socket.id)) return;

    const q = room.questions[room.qIndex];
    const entry = q.type === 'open'
      ? { text: String(text || '').trim().slice(0, 80), at: Date.now() }
      : { choice, at: Date.now() };
    room.answers.set(socket.id, entry);
    io.to(room.code).emit('room:update', publicRoom(room));

    if (room.answers.size >= room.players.size) {
      if (q.type === 'open') openHostReview(room);
      else revealQuestion(room);
    }
  });

  socket.on('joker:use', ({ joker }) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.status !== 'playing' || socket.id === room.hostId) return;
    const player = room.players.get(socket.id);
    if (!player || !player.jokers[joker]) return;

    const q = room.questions[room.qIndex];
    if (q.type === 'open' && (joker === 'fifty' || joker === 'chrono')) {
      socket.emit('joker:message', 'Indisponible sur une question ouverte.');
      return;
    }

    player.jokers[joker] = false;
    player.usedJokers.push(joker);

    if (joker === 'fifty') {
      const wrong = [0, 1, 2, 3].filter((i) => i !== q.correct).slice(0, 2);
      socket.emit('joker:effect', { joker: 'fifty', remove: wrong });
      pushJokerFeed(room, player.name, joker, '2 choix retirés');
    } else if (joker === 'double') {
      room.pendingDouble.add(socket.id);
      socket.emit('joker:message', 'Points ×2 activés.');
      pushJokerFeed(room, player.name, joker, 'question en cours');
    } else if (joker === 'chrono') {
      room.endsAt = Math.max(Date.now() + 3000, room.endsAt - 10000);
      clearTimers(room);
      room.qTimer = setTimeout(() => onQuestionTimeUp(room), Math.max(0, room.endsAt - Date.now()));
      io.to(room.code).emit('joker:message', `⚡ ${player.name} coupe 10s !`);
      pushJokerFeed(room, player.name, joker, '-10 s');
    }
    io.to(room.code).emit('room:update', publicRoom(room));
  });

  socket.on('disconnect', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room) return;
    if (socket.id === room.hostId) {
      clearTimers(room);
      rooms.delete(room.code);
      io.to(room.code).emit('joker:message', 'L’animateur a quitté le salon.');
      return;
    }
    room.players.delete(socket.id);
    io.to(room.code).emit('room:update', publicRoom(room));
  });
});

server.listen(PORT, () => {
  console.log(`Serveur lancé sur le port ${PORT}`);
});

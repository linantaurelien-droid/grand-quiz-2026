const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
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

const QUESTIONS = [
  // MANCHE 1 · Échauffement (1-10)
  { number: 1, roundIndex: 0, roundQuestion: 1, roundTitle: ROUNDS[0], cat: 'Culture', level: 2,
    q: 'Quel pays possède le plus grand nombre de fuseaux horaires (territoires compris) ?',
    a: ['Russie', 'États-Unis', 'France', 'Royaume-Uni'], correct: 2,
    why: 'Avec ses territoires d’outre-mer, la France couvre 12 fuseaux horaires.' },
  { number: 2, roundIndex: 0, roundQuestion: 2, roundTitle: ROUNDS[0], cat: 'Sciences', level: 2,
    q: 'Quel métal est liquide à température ambiante (20 °C) ?',
    a: ['Gallium', 'Mercure', 'Bismuth', 'Sodium'], correct: 1,
    why: 'Le mercure fond à -38,8 °C ; le gallium fond autour de 29,8 °C.' },
  { number: 3, roundIndex: 0, roundQuestion: 3, roundTitle: ROUNDS[0], cat: 'Cinéma', level: 2,
    q: 'Qui a réalisé le film Parasite (2019), Palme d’or à Cannes ?',
    a: ['Park Chan-wook', 'Bong Joon-ho', 'Hirokazu Kore-eda', 'Wong Kar-wai'], correct: 1,
    why: 'Bong Joon-ho a remporté la Palme d’or puis l’Oscar du meilleur film.' },
  { number: 4, roundIndex: 0, roundQuestion: 4, roundTitle: ROUNDS[0], cat: 'Musique', level: 2,
    q: 'Combien de touches comporte un piano standard moderne ?',
    a: ['76', '82', '88', '92'], correct: 2,
    why: 'Un piano standard compte 88 touches (52 blanches et 36 noires).' },
  { number: 5, roundIndex: 0, roundQuestion: 5, roundTitle: ROUNDS[0], cat: 'Actualité', level: 2,
    q: 'Quel organisme publie l’indice de perception de la corruption chaque année ?',
    a: ['OCDE', 'Transparency International', 'FMI', 'UNESCO'], correct: 1,
    why: 'Transparency International publie cet indice de référence.' },
  { number: 6, roundIndex: 0, roundQuestion: 6, roundTitle: ROUNDS[0], cat: 'Culture', level: 3,
    q: 'Dans quel pays se trouve le désert d’Atacama, l’un des plus arides au monde ?',
    a: ['Pérou', 'Bolivie', 'Chili', 'Argentine'], correct: 2,
    why: 'Le désert d’Atacama s’étend principalement au nord du Chili.' },
  { number: 7, roundIndex: 0, roundQuestion: 7, roundTitle: ROUNDS[0], cat: 'Sciences', level: 2,
    q: 'Quelle planète du Système solaire possède le plus long jour (rotation sur elle-même) ?',
    a: ['Mars', 'Vénus', 'Jupiter', 'Neptune'], correct: 1,
    why: 'Vénus tourne très lentement et en sens rétrograde.' },
  { number: 8, roundIndex: 0, roundQuestion: 8, roundTitle: ROUNDS[0], cat: 'Cinéma', level: 3,
    q: 'Quel compositeur a signé la musique originale de Dune (2021) ?',
    a: ['Ludwig Göransson', 'Hans Zimmer', 'Alexandre Desplat', 'Ramin Djawadi'], correct: 1,
    why: 'Hans Zimmer a composé la bande originale de Dune.' },
  { number: 9, roundIndex: 0, roundQuestion: 9, roundTitle: ROUNDS[0], cat: 'Musique', level: 3,
    q: 'Quelle armure de tonalité correspond à Fa majeur ?',
    a: ['1 dièse', '1 bémol', '2 bémols', 'Aucun altéré'], correct: 1,
    why: 'Fa majeur comporte un seul bémol : Si♭.' },
  { number: 10, roundIndex: 0, roundQuestion: 10, roundTitle: ROUNDS[0], cat: 'Actualité', level: 3,
    q: 'Quel protocole réseau chiffre principalement le trafic web moderne ?',
    a: ['FTP', 'SMTP', 'TLS', 'Telnet'], correct: 2,
    why: 'TLS (utilisé par HTTPS) assure le chiffrement et l’authenticité.' },

  // MANCHE 2 · Culture & Médias (11-20)
  { number: 11, roundIndex: 1, roundQuestion: 1, roundTitle: ROUNDS[1], cat: 'Culture', level: 2,
    q: 'Quel écrivain a inventé le terme « dystopie » dans son usage moderne au XIXe siècle ?',
    a: ['George Orwell', 'John Stuart Mill', 'Aldous Huxley', 'H. G. Wells'], correct: 1,
    why: 'John Stuart Mill a employé le mot en 1868 à la Chambre des communes.' },
  { number: 12, roundIndex: 1, roundQuestion: 2, roundTitle: ROUNDS[1], cat: 'Cinéma', level: 2,
    q: 'Quel montage caractérise le « plan-séquence » ?',
    a: ['Un zoom rapide', 'Une scène filmée sans coupe', 'Un ralenti extrême', 'Un flash-back'], correct: 1,
    why: 'Le plan-séquence filme une action continue sans raccord de montage.' },
  { number: 13, roundIndex: 1, roundQuestion: 3, roundTitle: ROUNDS[1], cat: 'Musique', level: 2,
    q: 'Quel instrument est au cœur du morceau Take Five de Dave Brubeck ?',
    a: ['Le violoncelle', 'Le saxophone alto', 'La trompette', 'La harpe'], correct: 1,
    why: 'Paul Desmond y joue le saxophone alto sur une mesure à 5/4.' },
  { number: 14, roundIndex: 1, roundQuestion: 4, roundTitle: ROUNDS[1], cat: 'Sciences', level: 3,
    q: 'Quel phénomène explique le décalage vers le rouge de la lumière des galaxies lointaines ?',
    a: ['Réfraction', 'Effet Doppler-Fizeau', 'Diffraction', 'Polarisation'], correct: 1,
    why: 'L’éloignement apparent (expansion cosmique) décale les longueurs d’onde.' },
  { number: 15, roundIndex: 1, roundQuestion: 5, roundTitle: ROUNDS[1], cat: 'Actualité', level: 2,
    q: 'Que signifie l’acronyme RGPD dans l’Union européenne ?',
    a: ['Règlement général sur la protection des données', 'Réseau global de prévention digitale', 'Registre générique des paiements directs', 'Règle de gouvernance des plateformes'], correct: 0,
    why: 'Le RGPD encadre le traitement des données personnelles.' },
  { number: 16, roundIndex: 1, roundQuestion: 6, roundTitle: ROUNDS[1], cat: 'Culture', level: 3,
    q: 'Quelle ville accueille le siège de la Cour internationale de justice ?',
    a: ['Genève', 'La Haye', 'Bruxelles', 'Vienne'], correct: 1,
    why: 'La CIJ siège au Palais de la paix à La Haye.' },
  { number: 17, roundIndex: 1, roundQuestion: 7, roundTitle: ROUNDS[1], cat: 'Cinéma', level: 3,
    q: 'Dans quel film d’Akira Kurosawa sept samouraïs défendent-ils un village ?',
    a: ['Rashomon', 'Les Sept Samouraïs', 'Ran', 'Yojimbo'], correct: 1,
    why: 'Classique de 1954 qui a influencé le cinéma mondial.' },
  { number: 18, roundIndex: 1, roundQuestion: 8, roundTitle: ROUNDS[1], cat: 'Musique', level: 3,
    q: 'Quel compositeur a écrit Les Variations Goldberg ?',
    a: ['Mozart', 'Jean-Sébastien Bach', 'Beethoven', 'Chopin'], correct: 1,
    why: 'Œuvre majeure pour clavier de Jean-Sébastien Bach.' },
  { number: 19, roundIndex: 1, roundQuestion: 9, roundTitle: ROUNDS[1], cat: 'Sciences', level: 2,
    q: 'Quel gaz représente environ 78 % de l’atmosphère terrestre ?',
    a: ['Dioxygène', 'Argon', 'Diazote', 'Dioxyde de carbone'], correct: 2,
    why: 'L’azote (N₂) constitue près de 78 % de l’air sec.' },
  { number: 20, roundIndex: 1, roundQuestion: 10, roundTitle: ROUNDS[1], cat: 'Actualité', level: 3,
    q: 'Quel type d’attaque consiste à tromper un utilisateur via un faux lien ou message ?',
    a: ['DDoS', 'Phishing', 'SQLi', 'Man-in-the-middle'], correct: 1,
    why: 'Le hameçonnage (phishing) repose sur l’ingénierie sociale.' },

  // MANCHE 3 · Sciences & Monde (21-30)
  { number: 21, roundIndex: 2, roundQuestion: 1, roundTitle: ROUNDS[2], cat: 'Sciences', level: 2,
    q: 'Quelle particule subatomique n’a pas de charge électrique ?',
    a: ['Proton', 'Électron', 'Neutron', 'Positron'], correct: 2,
    why: 'Le neutron est électriquement neutre.' },
  { number: 22, roundIndex: 2, roundQuestion: 2, roundTitle: ROUNDS[2], cat: 'Culture', level: 2,
    q: 'Quel détroit sépare l’Europe de l’Afrique à son point le plus étroit ?',
    a: ['Bosphore', 'Gibraltar', 'Ormuz', 'Béring'], correct: 1,
    why: 'Le détroit de Gibraltar relie l’Atlantique à la Méditerranée.' },
  { number: 23, roundIndex: 2, roundQuestion: 3, roundTitle: ROUNDS[2], cat: 'Sciences', level: 3,
    q: 'Quelle unité mesure la résistance électrique ?',
    a: ['Farad', 'Henry', 'Ohm', 'Tesla'], correct: 2,
    why: 'La résistance s’exprime en ohms (Ω).' },
  { number: 24, roundIndex: 2, roundQuestion: 4, roundTitle: ROUNDS[2], cat: 'Actualité', level: 2,
    q: 'Quel est le rôle principal d’un CDN (Content Delivery Network) ?',
    a: ['Compiler du code SQL', 'Mettre en cache des contenus près des utilisateurs', 'Attribuer des adresses MAC', 'Chiffrer un disque dur'], correct: 1,
    why: 'Un CDN réduit la latence en distribuant les fichiers depuis des nœuds proches.' },
  { number: 25, roundIndex: 2, roundQuestion: 5, roundTitle: ROUNDS[2], cat: 'Culture', level: 3,
    q: 'Quelle mer intérieure est la plus salée au monde (hors lacs hypersalins) ?',
    a: ['Mer Rouge', 'Mer Morte', 'Mer Baltique', 'Mer Noire'], correct: 1,
    why: 'La mer Morte présente une salinité extrême.' },
  { number: 26, roundIndex: 2, roundQuestion: 6, roundTitle: ROUNDS[2], cat: 'Cinéma', level: 2,
    q: 'Quel réalisateur a tourné 2001, l’Odyssée de l’espace ?',
    a: ['Ridley Scott', 'Stanley Kubrick', 'Denis Villeneuve', 'Steven Spielberg'], correct: 1,
    why: 'Stanley Kubrick a réalisé le film en 1968.' },
  { number: 27, roundIndex: 2, roundQuestion: 7, roundTitle: ROUNDS[2], cat: 'Musique', level: 2,
    q: 'Dans la notation anglo-saxonne, quelle note correspond à la lettre B ?',
    a: ['La', 'Si', 'Do', 'Ré'], correct: 1,
    why: 'A = La, B = Si, C = Do.' },
  { number: 28, roundIndex: 2, roundQuestion: 8, roundTitle: ROUNDS[2], cat: 'Sciences', level: 3,
    q: 'Quel organite cellulaire produit l’essentiel de l’ATP chez les eucaryotes ?',
    a: ['Ribosome', 'Mitochondrie', 'Appareil de Golgi', 'Lysosome'], correct: 1,
    why: 'La mitochondrie assure la respiration cellulaire et la synthèse d’ATP.' },
  { number: 29, roundIndex: 2, roundQuestion: 9, roundTitle: ROUNDS[2], cat: 'Culture', level: 3,
    q: 'Quel pays a pour capitale Wellington ?',
    a: ['Australie', 'Nouvelle-Zélande', 'Fidji', 'Islande'], correct: 1,
    why: 'Wellington est la capitale de la Nouvelle-Zélande.' },
  { number: 30, roundIndex: 2, roundQuestion: 10, roundTitle: ROUNDS[2], cat: 'Actualité', level: 3,
    q: 'Quel code HTTP indique qu’une ressource n’a pas été trouvée ?',
    a: ['401', '403', '404', '502'], correct: 2,
    why: '404 Not Found signale l’absence de la ressource demandée.' },

  // MANCHE 4 · Pièges & Détails (31-40)
  { number: 31, roundIndex: 3, roundQuestion: 1, roundTitle: ROUNDS[3], cat: 'Culture', level: 3,
    q: 'Quelle est la particularité de l’alphabet hawaïen traditionnel ?',
    a: ['Il n’a pas de voyelles', 'Il ne compte que 13 lettres', 'Il s’écrit de droite à gauche', 'Il utilise des idéogrammes'], correct: 1,
    why: 'Il comporte 5 voyelles, 7 consonnes et l’okina.' },
  { number: 32, roundIndex: 3, roundQuestion: 2, roundTitle: ROUNDS[3], cat: 'Sciences', level: 3,
    q: 'À quelle température Celsius et Fahrenheit se croisent-ils ?',
    a: ['0 °', '-20 °', '-40 °', '-273 °'], correct: 2,
    why: '-40 °C est exactement égal à -40 °F.' },
  { number: 33, roundIndex: 3, roundQuestion: 3, roundTitle: ROUNDS[3], cat: 'Cinéma', level: 3,
    q: 'Quel terme désigne le fait de tourner une scène en extérieur sans décor construit ?',
    a: ['En studio', 'En décor naturel', 'En fond vert', 'En matte painting'], correct: 1,
    why: 'Le tournage en décor naturel utilise des lieux existants.' },
  { number: 34, roundIndex: 3, roundQuestion: 4, roundTitle: ROUNDS[3], cat: 'Musique', level: 3,
    q: 'Qu’est-ce qu’un « triton » en théorie musicale ?',
    a: ['Un accord de 4 sons', 'Un intervalle de 3 tons (quarte augmentée)', 'Un rythme ternaire', 'Une clé de sol'], correct: 1,
    why: 'Le triton couvre trois tons entiers (six demi-tons).' },
  { number: 35, roundIndex: 3, roundQuestion: 5, roundTitle: ROUNDS[3], cat: 'Actualité', level: 2,
    q: 'Pourquoi utilise-t-on le salage des mots de passe avant hachage ?',
    a: ['Compresser la base', 'Déjouer les tables arc-en-ciel', 'Accélérer le Wi-Fi', 'Réduire la taille du cookie'], correct: 1,
    why: 'Un sel unique rend inefficaces les dictionnaires précalculés.' },
  { number: 36, roundIndex: 3, roundQuestion: 6, roundTitle: ROUNDS[3], cat: 'Culture', level: 2,
    q: 'Quel fleuve traverse Budapest ?',
    a: ['Le Rhin', 'Le Danube', 'L’Elbe', 'La Vistule'], correct: 1,
    why: 'Le Danube sépare Buda et Pest.' },
  { number: 37, roundIndex: 3, roundQuestion: 7, roundTitle: ROUNDS[3], cat: 'Sciences', level: 3,
    q: 'Quel élément chimique a pour symbole Au ?',
    a: ['Argent', 'Or', 'Aluminium', 'Argon'], correct: 1,
    why: 'Au vient du latin aurum (or).' },
  { number: 38, roundIndex: 3, roundQuestion: 8, roundTitle: ROUNDS[3], cat: 'Cinéma', level: 2,
    q: 'Dans quel pays se situe le studio Ghibli ?',
    a: ['Corée du Sud', 'Japon', 'Taïwan', 'France'], correct: 1,
    why: 'Le studio a été fondé au Japon en 1985.' },
  { number: 39, roundIndex: 3, roundQuestion: 9, roundTitle: ROUNDS[3], cat: 'Musique', level: 2,
    q: 'Quel instrument à cordes pincées est emblématique du fado portugais ?',
    a: ['La guitare portugaise', 'Le sitar', 'Le banjo', 'La mandoline'], correct: 0,
    why: 'La guitarra portuguesa (à 12 cordes) accompagne le fado.' },
  { number: 40, roundIndex: 3, roundQuestion: 10, roundTitle: ROUNDS[3], cat: 'Actualité', level: 3,
    q: 'Que signifie « idempotent » pour une requête HTTP comme PUT ou DELETE ?',
    a: ['Elle est anonyme', 'La répéter produit le même état final', 'Elle ne passe pas par DNS', 'Elle est toujours lente'], correct: 1,
    why: 'L’idempotence garantit qu’un réessai n’ajoute pas d’effet de bord.' },

  // MANCHE 5 · Grande Finale ×2 (41-50)
  { number: 41, roundIndex: 4, roundQuestion: 1, roundTitle: ROUNDS[4], cat: 'Sciences', level: 3,
    q: 'Quel scientifique a formulé les lois du mouvement planétaire ?',
    a: ['Galilée', 'Johannes Kepler', 'Tycho Brahe', 'Edwin Hubble'], correct: 1,
    why: 'Kepler a établi les trois lois décrivant les orbites.' },
  { number: 42, roundIndex: 4, roundQuestion: 2, roundTitle: ROUNDS[4], cat: 'Culture', level: 3,
    q: 'Quelle île est partagée entre trois États souverains ?',
    a: ['Hispaniola', 'Bornéo', 'Nouvelle-Guinée', 'Irlande'], correct: 1,
    why: 'Bornéo est partagée entre l’Indonésie, la Malaisie et Brunei.' },
  { number: 43, roundIndex: 4, roundQuestion: 3, roundTitle: ROUNDS[4], cat: 'Cinéma', level: 3,
    q: 'Quel mouvement cinématographique français est associé à Godard et Truffaut ?',
    a: ['Le néoréalisme', 'La Nouvelle Vague', 'Le cinéma expressionniste', 'Le Dogme95'], correct: 1,
    why: 'La Nouvelle Vague a renouvelé le cinéma français à la fin des années 1950.' },
  { number: 44, roundIndex: 4, roundQuestion: 4, roundTitle: ROUNDS[4], cat: 'Musique', level: 3,
    q: 'Quel terme désigne une baisse progressive du volume en musique ?',
    a: ['Crescendo', 'Decrescendo', 'Staccato', 'Vibrato'], correct: 1,
    why: 'Decrescendo (ou diminuendo) indique une diminution graduelle.' },
  { number: 45, roundIndex: 4, roundQuestion: 5, roundTitle: ROUNDS[4], cat: 'Actualité', level: 3,
    q: 'Quel mécanisme limite le nombre de requêtes d’un client sur une période donnée ?',
    a: ['Rate limiting', 'Load balancing', 'Sharding', 'DNSSEC'], correct: 0,
    why: 'Le rate limiting protège un service contre les rafales abusives.' },
  { number: 46, roundIndex: 4, roundQuestion: 6, roundTitle: ROUNDS[4], cat: 'Sciences', level: 3,
    q: 'Quel est le nom de la frontière autour d’un trou noir au-delà de laquelle rien ne s’échappe ?',
    a: ['Singularité', 'Horizon des événements', 'Sphère de Hill', 'Limite de Roche'], correct: 1,
    why: 'L’horizon des événements marque la zone de non-retour.' },
  { number: 47, roundIndex: 4, roundQuestion: 7, roundTitle: ROUNDS[4], cat: 'Culture', level: 3,
    q: 'Dans quel pays se situe le lac Baïkal, le plus profond du monde ?',
    a: ['Mongolie', 'Kazakhstan', 'Russie', 'Canada'], correct: 2,
    why: 'Le lac Baïkal se trouve en Sibérie, en Russie.' },
  { number: 48, roundIndex: 4, roundQuestion: 8, roundTitle: ROUNDS[4], cat: 'Cinéma', level: 3,
    q: 'Quel rôle joue le « foley artist » au cinéma ?',
    a: ['Étalonner les couleurs', 'Recréer les bruitages synchronisés', 'Écrire le scénario', 'Régler la focale'], correct: 1,
    why: 'Le bruiteur (foley artist) enregistre les sons en studio.' },
  { number: 49, roundIndex: 4, roundQuestion: 9, roundTitle: ROUNDS[4], cat: 'Musique', level: 3,
    q: 'Combien de demi-tons séparent deux notes distantes d’une octave ?',
    a: ['10', '12', '14', '8'], correct: 1,
    why: 'La gamme chromatique tempérée compte 12 demi-tons par octave.' },
  { number: 50, roundIndex: 4, roundQuestion: 10, roundTitle: ROUNDS[4], cat: 'Actualité', level: 3,
    q: 'Quel avantage apporte WebSocket par rapport à une requête HTTP classique ?',
    a: ['Il supprime le chiffrement', 'Il garde un canal bidirectionnel persistant', 'Il remplace HTML', 'Il fonctionne sans IP'], correct: 1,
    why: 'WebSocket permet l’échange temps réel dans les deux sens sans rouvrir la connexion.' }
];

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

function pushJokerFeed(room, playerName, joker, detail = '') {
  room.jokerFeed.unshift({ playerName, joker, detail });
  if (room.jokerFeed.length > 8) {
    room.jokerFeed.pop();
  }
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

    rows.push({
      id: p.id,
      name: p.name,
      correct,
      points,
      score: p.score,
      correctCount: p.correctCount
    });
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
      jokerFeed: [],
      result: null,
      qTimer: null,
      nextTimer: null
    };
    room.players.set(socket.id, {
      id: socket.id,
      name: String(name || 'Joueur').slice(0, 18),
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
    const room = rooms.get(clean);
    if (!room) return cb?.({ ok: false, error: 'Salon introuvable.' });
    if (room.status !== 'lobby') return cb?.({ ok: false, error: 'Partie déjà lancée.' });
    if (room.players.size >= 6) return cb?.({ ok: false, error: 'Salon complet (6 max).' });

    room.players.set(socket.id, {
      id: socket.id,
      name: String(name || 'Joueur').slice(0, 18),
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
      clearTimeout(room.qTimer);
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

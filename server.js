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
  'Manche 1 · Camembert Ouverture',
  'Manche 2 · Parcours Croisé',
  'Manche 3 · Accélération',
  'Manche 4 · Dernière Ligne Droite',
  'Manche 5 · Grande Finale (×2)'
];

const QUESTIONS = [
  // GÉOGRAPHIE (bleu)
  { cat: 'Géographie', level: 2,
    q: 'Quelle est la capitale officielle de la Nouvelle-Zélande ?',
    a: ['Auckland', 'Wellington', 'Christchurch', 'Hamilton'], correct: 1,
    hint: 'À l’extrémité sud de l’île du Nord, face au détroit de Cook.',
    why: 'Bien qu’Auckland soit la plus grande ville, Wellington est la capitale administrative.' },
  { cat: 'Géographie', level: 2,
    q: 'Quel fleuve traverse Vienne, Bratislava, Budapest et Belgrade ?',
    a: ['Le Rhin', 'L’Elbe', 'Le Danube', 'La Vistule'], correct: 2,
    hint: 'Le fleuve qui traverse le plus de pays au monde.',
    why: 'Le Danube relie l’Allemagne à la mer Noire en passant par ces quatre capitales.' },
  { cat: 'Géographie', level: 3,
    q: 'Combien de pays sont totalement enclavés à l’intérieur d’un seul autre État souverain ?',
    a: ['1', '2', '3', '5'], correct: 2,
    hint: 'Pensez à l’Afrique australe et au cœur de l’Italie.',
    why: 'Les trois enclaves complètes sont le Lesotho, Saint-Marin et le Vatican.' },
  { cat: 'Géographie', level: 3,
    q: 'Quelle île est partagée entre trois États souverains ?',
    a: ['Hispaniola', 'Bornéo', 'La Nouvelle-Guinée', 'L’Irlande'], correct: 1,
    hint: 'Indonésie, Malaisie et un petit sultanat.',
    why: 'Bornéo est partagée entre l’Indonésie, la Malaisie et Brunei.' },
  { cat: 'Géographie', level: 2,
    q: 'Quel détroit sépare l’Asie de l’Amérique du Nord ?',
    a: ['Malacca', 'Béring', 'Ormuz', 'Magellan'], correct: 1,
    hint: 'Entre la Russie et l’Alaska.',
    why: 'Le détroit de Béring relie l’océan Arctique à la mer de Béring.' },
  { cat: 'Géographie', level: 3,
    q: 'Quel pays possède le plus grand nombre de fuseaux horaires (territoires compris) ?',
    a: ['Russie', 'États-Unis', 'France', 'Royaume-Uni'], correct: 2,
    hint: 'Les territoires d’outre-mer font la différence.',
    why: 'Avec ses outre-mer, la France couvre 12 fuseaux horaires.' },
  { cat: 'Géographie', level: 2,
    q: 'Quel plateau domine la majeure partie de l’Espagne ?',
    a: ['Le Deccan', 'La Meseta centrale', 'L’Anatolie', 'Le Karst'], correct: 1,
    hint: 'Un mot espagnol signifiant « petite table ».',
    why: 'La Meseta centrale occupe l’intérieur de la péninsule Ibérique.' },
  { cat: 'Géographie', level: 3,
    q: 'Quel pays africain possède la plus grande superficie ?',
    a: ['RDC', 'Algérie', 'Libye', 'Soudan'], correct: 1,
    hint: 'Depuis la partition du Soudan en 2011.',
    why: 'L’Algérie couvre environ 2,38 millions de km².' },

  // HISTOIRE (jaune)
  { cat: 'Histoire', level: 2,
    q: 'En quelle année a été signée la déclaration d’indépendance des États-Unis ?',
    a: ['1765', '1776', '1783', '1789'], correct: 1,
    hint: 'Dans la seconde moitié du XVIIIe siècle, avant la Révolution française.',
    why: 'Elle a été adoptée le 4 juillet 1776 à Philadelphie.' },
  { cat: 'Histoire', level: 2,
    q: 'Quel traité a mis fin à la Première Guerre mondiale avec l’Allemagne en 1919 ?',
    a: ['Traité de Trianon', 'Traité de Versailles', 'Traité de Brest-Litovsk', 'Traité de Saint-Germain'], correct: 1,
    hint: 'Signé dans la galerie des Glaces.',
    why: 'Le traité de Versailles a été signé le 28 juin 1919.' },
  { cat: 'Histoire', level: 3,
    q: 'Quel empire avait Constantinople pour capitale avant sa chute en 1453 ?',
    a: ['L’Empire carolingien', 'L’Empire byzantin', 'L’Empire sassanide', 'L’Empire seldjoukide'], correct: 1,
    hint: 'L’héritier oriental de Rome.',
    why: 'L’Empire byzantin a survécu un millénaire après la chute de Rome occidentale.' },
  { cat: 'Histoire', level: 3,
    q: 'Qui était le chancelier allemand à l’origine de l’unification allemande en 1871 ?',
    a: ['Konrad Adenauer', 'Otto von Bismarck', 'Gustav Stresemann', 'Helmut Kohl'], correct: 1,
    hint: 'Surnommé le « chancelier de fer ».',
    why: 'Otto von Bismarck a orchestré l’unification autour de la Prusse.' },
  { cat: 'Histoire', level: 2,
    q: 'Quelle révolution a renversé le tsar Nicolas II en 1917 ?',
    a: ['La révolution des Boxers', 'La révolution russe', 'La révolution des Œillets', 'La révolution de Velours'], correct: 1,
    hint: 'Elle a conduit à la naissance de l’URSS.',
    why: 'Les révolutions de février et d’octobre 1917 ont mis fin à l’Empire russe.' },
  { cat: 'Histoire', level: 3,
    q: 'Quel navigateur portugais a mené la première expédition ayant entamé le tour du monde (mort en route en 1521) ?',
    a: ['Vasco de Gama', 'Fernand de Magellan', 'Bartolomeu Dias', 'Pedro Álvares Cabral'], correct: 1,
    hint: 'Son détroit porte son nom au sud du Chili.',
    why: 'Magellan a lancé l’expédition en 1519 ; Juan Sebastián Elcano l’a achevée en 1522.' },
  { cat: 'Histoire', level: 2,
    q: 'Quel mur est tombé le 9 novembre 1989 ?',
    a: ['Le mur d’Hadrien', 'Le mur de Berlin', 'La ligne Maginot', 'Le mur de Jérusalem'], correct: 1,
    hint: 'Il coupait une capitale européenne en deux.',
    why: 'La chute du mur de Berlin a symbolisé la fin de la Guerre froide en Europe.' },
  { cat: 'Histoire', level: 3,
    q: 'Quel pharaon égyptien a promu le culte exclusif d’Aton au XIVe siècle av. J.-C. ?',
    a: ['Ramsès II', 'Akhenaton', 'Thoutmôsis III', 'Séthi Ier'], correct: 1,
    hint: 'Père de Toutânkhamon.',
    why: 'Akhenaton a déplacé la capitale à Akhetaton (Amarna).' },

  // ARTS & LITTÉRATURE (violet)
  { cat: 'Arts & Littérature', level: 2,
    q: 'Qui a écrit Cent Ans de solitude ?',
    a: ['Jorge Luis Borges', 'Gabriel García Márquez', 'Mario Vargas Llosa', 'Julio Cortázar'], correct: 1,
    hint: 'Figure majeure du réalisme magique colombien.',
    why: 'Publié en 1967, le roman suit la famille Buendía à Macondo.' },
  { cat: 'Arts & Littérature', level: 2,
    q: 'Quel peintre a réalisé La Nuit étoilée en 1889 ?',
    a: ['Claude Monet', 'Vincent van Gogh', 'Paul Cézanne', 'Georges Seurat'], correct: 1,
    hint: 'Peint à Saint-Rémy-de-Provence.',
    why: 'La Nuit étoilée est conservée au MoMA de New York.' },
  { cat: 'Arts & Littérature', level: 3,
    q: 'Quel architecte a conçu la Sagrada Família à Barcelone ?',
    a: ['Lluís Domènech i Montaner', 'Antoni Gaudí', 'Josep Puig i Cadafalch', 'Le Corbusier'], correct: 1,
    hint: 'Maître du modernisme catalan.',
    why: 'Antoni Gaudí a consacré les dernières décennies de sa vie à ce chantier.' },
  { cat: 'Arts & Littérature', level: 3,
    q: 'Quel écrivain russe est l’auteur de Crime et Châtiment ?',
    a: ['Léon Tolstoï', 'Fiodor Dostoïevski', 'Anton Tchekhov', 'Nicolas Gogol'], correct: 1,
    hint: 'Un roman psychologique situé à Saint-Pétersbourg.',
    why: 'Dostoïevski a publié Crime et Châtiment en 1866.' },
  { cat: 'Arts & Littérature', level: 2,
    q: 'Quel compositeur a écrit Les Quatre Saisons ?',
    a: ['Georg Friedrich Haendel', 'Antonio Vivaldi', 'Jean-Sébastien Bach', 'Claudio Monteverdi'], correct: 1,
    hint: 'Compositeur vénitien de l’époque baroque.',
    why: 'Ce cycle de concertos pour violon a été publié en 1725.' },
  { cat: 'Arts & Littérature', level: 3,
    q: 'Quel mouvement artistique est associé à Marcel Duchamp et à l’usage du ready-made ?',
    a: ['Le cubisme', 'Le dadaïsme', 'Le fauvisme', 'Le romantisme'], correct: 1,
    hint: 'Un mouvement né pendant la Première Guerre mondiale.',
    why: 'Duchamp a bousculé la notion d’œuvre d’art avec le ready-made.' },
  { cat: 'Arts & Littérature', level: 2,
    q: 'Qui a composé la bande originale de Psychose d’Alfred Hitchcock ?',
    a: ['John Williams', 'Bernard Herrmann', 'Ennio Morricone', 'Jerry Goldsmith'], correct: 1,
    hint: 'Sa musique repose uniquement sur un orchestre à cordes.',
    why: 'Bernard Herrmann a signé la partition emblématique de 1960.' },
  { cat: 'Arts & Littérature', level: 3,
    q: 'Quel auteur a écrit L’Homme sans qualités ?',
    a: ['Franz Kafka', 'Robert Musil', 'Thomas Mann', 'Stefan Zweig'], correct: 1,
    hint: 'Un grand roman inachevé de langue allemande.',
    why: 'Robert Musil a travaillé sur ce roman pendant des décennies.' },

  // SCIENCES & NATURE (vert)
  { cat: 'Sciences & Nature', level: 2,
    q: 'Quel élément chimique a pour symbole Au ?',
    a: ['Argent', 'Or', 'Aluminium', 'Argon'], correct: 1,
    hint: 'Du latin aurum.',
    why: 'Au est le symbole chimique de l’or (numéro atomique 79).' },
  { cat: 'Sciences & Nature', level: 2,
    q: 'Quel organite produit l’essentiel de l’ATP dans une cellule eucaryote ?',
    a: ['Ribosome', 'Mitochondrie', 'Lysosome', 'Réticulum'], correct: 1,
    hint: 'Souvent surnommée la « centrale énergétique ».',
    why: 'La mitochondrie assure la respiration cellulaire et la synthèse d’ATP.' },
  { cat: 'Sciences & Nature', level: 3,
    q: 'À quelle température Celsius et Fahrenheit sont-ils égaux ?',
    a: ['0 °', '-20 °', '-40 °', '-273 °'], correct: 2,
    hint: 'Un nombre négatif à deux chiffres.',
    why: '-40 °C correspond exactement à -40 °F.' },
  { cat: 'Sciences & Nature', level: 3,
    q: 'Quel scientifique a formulé les trois lois du mouvement planétaire ?',
    a: ['Galilée', 'Johannes Kepler', 'Tycho Brahe', 'Edwin Hubble'], correct: 1,
    hint: 'Elles décrivent des orbites elliptiques.',
    why: 'Johannes Kepler a établi ces lois au début du XVIIe siècle.' },
  { cat: 'Sciences & Nature', level: 2,
    q: 'Quel gaz représente environ 78 % de l’atmosphère terrestre ?',
    a: ['Dioxygène', 'Argon', 'Diazote', 'Dioxyde de carbone'], correct: 2,
    hint: 'Symbole N₂.',
    why: 'Le diazote compose la majeure partie de l’air sec.' },
  { cat: 'Sciences & Nature', level: 3,
    q: 'Quelle unité mesure la résistance électrique ?',
    a: ['Farad', 'Henry', 'Ohm', 'Tesla'], correct: 2,
    hint: 'Symbole Ω.',
    why: 'L’ohm (Ω) est l’unité SI de résistance électrique.' },
  { cat: 'Sciences & Nature', level: 2,
    q: 'Quel métal est liquide à température ambiante (20 °C) ?',
    a: ['Gallium', 'Mercure', 'Bismuth', 'Sodium'], correct: 1,
    hint: 'Son point de fusion est proche de -39 °C.',
    why: 'Le mercure reste liquide à température ambiante.' },
  { cat: 'Sciences & Nature', level: 3,
    q: 'Quel phénomène explique le décalage vers le rouge de la lumière des galaxies lointaines ?',
    a: ['Réfraction', 'Effet Doppler-Fizeau', 'Diffraction', 'Polarisation'], correct: 1,
    hint: 'Lié au mouvement relatif de la source.',
    why: 'L’expansion cosmique étire les longueurs d’onde vers le rouge.' },
  { cat: 'Sciences & Nature', level: 3,
    q: 'Quelle particule subatomique n’a pas de charge électrique ?',
    a: ['Proton', 'Électron', 'Neutron', 'Muon'], correct: 2,
    hint: 'Présente dans le noyau atomique avec le proton.',
    why: 'Le neutron est électriquement neutre.' },

  // DIVERTISSEMENTS (marron / rose)
  { cat: 'Divertissements', level: 2,
    q: 'Qui a réalisé le film Parasite (2019), Palme d’or à Cannes ?',
    a: ['Park Chan-wook', 'Bong Joon-ho', 'Hirokazu Kore-eda', 'Wong Kar-wai'], correct: 1,
    hint: 'Cinéaste sud-coréen.',
    why: 'Bong Joon-ho a remporté la Palme d’or puis l’Oscar du meilleur film.' },
  { cat: 'Divertissements', level: 2,
    q: 'Quel instrument est au cœur de Take Five de Dave Brubeck ?',
    a: ['Violoncelle', 'Saxophone alto', 'Trompette', 'Harpe'], correct: 1,
    hint: 'Joué par Paul Desmond sur une mesure à 5/4.',
    why: 'Ce standard de jazz de 1959 est célèbre pour sa métrique irrégulière.' },
  { cat: 'Divertissements', level: 3,
    q: 'Dans quel film d’Akira Kurosawa sept samouraïs protègent-ils un village ?',
    a: ['Rashomon', 'Les Sept Samouraïs', 'Ran', 'Yojimbo'], correct: 1,
    hint: 'Classique japonais de 1954.',
    why: 'Les Sept Samouraïs a profondément influencé le cinéma mondial.' },
  { cat: 'Divertissements', level: 2,
    q: 'Combien de touches comporte un piano standard moderne ?',
    a: ['76', '82', '88', '92'], correct: 2,
    hint: '52 touches blanches et 36 noires.',
    why: 'Un piano standard compte 88 touches.' },
  { cat: 'Divertissements', level: 3,
    q: 'Quel rôle joue le « foley artist » au cinéma ?',
    a: ['Étalonner l’image', 'Recréer les bruitages synchronisés', 'Monter le scénario', 'Régler l’éclairage'], correct: 1,
    hint: 'Un métier lié au son en studio.',
    why: 'Le bruiteur (foley artist) enregistre les sons synchronisés à l’image.' },
  { cat: 'Divertissements', level: 2,
    q: 'Quel compositeur a signé la musique de Dune (2021) ?',
    a: ['Ludwig Göransson', 'Hans Zimmer', 'Alexandre Desplat', 'Ramin Djawadi'], correct: 1,
    hint: 'Compositeur allemand très présent dans la SF récente.',
    why: 'Hans Zimmer a composé la bande originale de Dune.' },
  { cat: 'Divertissements', level: 3,
    q: 'Dans la notation anglo-saxonne, quelle note correspond à la lettre B ?',
    a: ['La', 'Si', 'Do', 'Ré'], correct: 1,
    hint: 'A = La, C = Do.',
    why: 'En notation anglo-saxonne, B correspond au Si.' },
  { cat: 'Divertissements', level: 3,
    q: 'Quel mouvement cinématographique français est associé à Godard et Truffaut ?',
    a: ['Le néoréalisme', 'La Nouvelle Vague', 'L’expressionnisme', 'Le Dogme95'], correct: 1,
    hint: 'Né à la fin des années 1950.',
    why: 'La Nouvelle Vague a renouvelé l’écriture et la mise en scène en France.' },

  // SPORTS & SOCIÉTÉ (orange / bleu clair)
  { cat: 'Sports & Société', level: 2,
    q: 'Que signifie l’acronyme RGPD dans l’Union européenne ?',
    a: ['Règlement général sur la protection des données', 'Réseau global de prévention digitale', 'Registre générique des paiements directs', 'Règle de gouvernance des plateformes'], correct: 0,
    hint: 'Concerne les données personnelles.',
    why: 'Le RGPD encadre la collecte et le traitement des données personnelles.' },
  { cat: 'Sports & Société', level: 2,
    q: 'Quel organisme publie l’indice de perception de la corruption chaque année ?',
    a: ['OCDE', 'Transparency International', 'FMI', 'UNESCO'], correct: 1,
    hint: 'ONG internationale spécialisée dans l’intégrité publique.',
    why: 'Transparency International publie cet indice annuel de référence.' },
  { cat: 'Sports & Société', level: 3,
    q: 'Quelle ville accueille le siège de la Cour internationale de justice ?',
    a: ['Genève', 'La Haye', 'Bruxelles', 'Vienne'], correct: 1,
    hint: 'Au Palais de la paix, aux Pays-Bas.',
    why: 'La CIJ siège à La Haye.' },
  { cat: 'Sports & Société', level: 2,
    q: 'Quel protocole réseau chiffre principalement le trafic web moderne ?',
    a: ['FTP', 'SMTP', 'TLS', 'Telnet'], correct: 2,
    hint: 'Utilisé par HTTPS.',
    why: 'TLS assure le chiffrement et l’authentification des échanges web.' },
  { cat: 'Sports & Société', level: 3,
    q: 'Pourquoi utilise-t-on le salage des mots de passe avant hachage ?',
    a: ['Compresser la base', 'Déjouer les tables arc-en-ciel', 'Accélérer le Wi-Fi', 'Réduire les cookies'], correct: 1,
    hint: 'Ajoute un aléatoire unique par utilisateur.',
    why: 'Le sel rend inefficaces les attaques par tables précalculées.' },
  { cat: 'Sports & Société', level: 3,
    q: 'Quel code HTTP indique qu’une ressource n’a pas été trouvée ?',
    a: ['401', '403', '404', '502'], correct: 2,
    hint: 'Not Found.',
    why: '404 indique l’absence de la ressource demandée.' },
  { cat: 'Sports & Société', level: 2,
    q: 'Quel avantage apporte WebSocket par rapport à une requête HTTP classique ?',
    a: ['Supprime le chiffrement', 'Canal bidirectionnel persistant', 'Remplace le HTML', 'Fonctionne sans IP'], correct: 1,
    hint: 'Idéal pour le temps réel.',
    why: 'WebSocket maintient une connexion ouverte dans les deux sens.' },
  { cat: 'Sports & Société', level: 3,
    q: 'Que signifie « idempotent » pour une requête HTTP comme PUT ou DELETE ?',
    a: ['Elle est anonyme', 'La répéter donne le même état final', 'Elle ignore le DNS', 'Elle est sans en-tête'], correct: 1,
    hint: 'Un réessai n’ajoute pas d’effet de bord supplémentaire.',
    why: 'L’idempotence garantit la stabilité d’un état en cas de renvoi.' }
];

const rooms = new Map();

function makeCode() {
  let code;
  do { code = String(Math.floor(100000 + Math.random() * 900000)); } while (rooms.has(code));
  return code;
}

function shuffleQuestions(list) {
  const copy = list.map((item) => ({ ...item, a: [...item.a] }));
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 50).map((q, idx) => {
    const roundIndex = Math.floor(idx / 10);
    return {
      ...q,
      number: idx + 1,
      roundIndex,
      roundQuestion: (idx % 10) + 1,
      roundTitle: ROUNDS[roundIndex]
    };
  });
}

function freshJokers() {
  return { fifty: true, time: true, double: true, hint: true, shield: true };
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
  const basePoints = q.level === 3 ? 250 : 150;
  const rows = [];

  for (const p of room.players.values()) {
    const ans = room.answers.get(p.id);
    const correct = ans && ans.choice === q.correct;
    let points = 0;

    if (correct) {
      p.correctCount += 1;
      p.streak += 1;
      const speedBonus = Math.max(0, Math.round((ans.endsAt - ans.at) / 2000));
      points = (basePoints + speedBonus * 15) * (q.roundIndex === 4 ? 2 : 1);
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
      questions: shuffleQuestions(QUESTIONS),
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

  socket.on('joker:use', ({ joker }) => {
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
    } else if (joker === 'hint') {
      socket.emit('joker:effect', { joker: 'hint', text: q.hint });
      socket.emit('joker:message', `Indice : ${q.hint}`);
      pushJokerFeed(room, player.name, joker, 'indice révélé');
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

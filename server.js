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
  'Manche 1 · Traditions & Coutumes (Filet Anti-Boulette)',
  'Manche 2 · Gastronomie & Table (Bluff de Table)',
  'Manche 3 · Pop Culture, TV & Cinéma (Réponse Libre)',
  'Manche 4 · Anecdotes & Records (Vol de Vedette)',
  'Manche 5 · Spéciale 31 Décembre (×2 rapide)'
];

const QUESTIONS = [
  // Manche 1 · Traditions & Coutumes (QCM)
  { cat: 'Traditions', level: 2, q: 'Dans quel pays mange-t-on 12 grains de raisin aux 12 coups de minuit ?', a: ['Espagne', 'Portugal', 'Grèce', 'Italie'], correct: 0, hint: 'Les campanadas.', why: 'Les 12 grains symbolisent 12 mois de chance.' },
  { cat: 'Traditions', level: 2, q: 'Quelle tradition du Nouvel An consiste à casser de vieilles assiettes contre la porte des amis ?', a: ['Suède', 'Danemark', 'Norvège', 'Finlande'], correct: 1, hint: 'Copenhague.', why: 'Plus il y a de tessons devant la porte, plus on a d’amis.' },
  { cat: 'Traditions', level: 3, q: 'En Écosse, comment appelle-t-on le premier invité porte-bonheur après minuit ?', a: ['Hogmanay', 'First-foot', 'Ceilidh', 'Kiltman'], correct: 1, hint: 'Premier pied sur le seuil.', why: 'Le first-footing apporte traditionnellement un présent symbolique.' },
  { cat: 'Traditions', level: 2, q: 'Quelle couleur de sous-vêtements est très souvent associée à la chance au 31 décembre ?', a: ['Rouge ou jaune', 'Gris anthracite', 'Beige', 'Kaki'], correct: 0, hint: 'Voyant et festif.', why: 'Le rouge évoque l’amour/passion, le jaune/or la prospérité.' },
  { cat: 'Traditions', level: 3, q: 'Au Japon, combien de coups frappe-t-on sur les cloches des temples au passage de l’an ?', a: ['12', '60', '108', '365'], correct: 2, hint: 'D Désirs mondains du bouddhisme.', why: 'Les 108 coups purifient l’esprit avant la nouvelle année.' },
  { cat: 'Traditions', level: 2, q: 'Dans certaines traditions, que jette-t-on parfois par la fenêtre à minuit ?', a: ['Des confettis uniquement', 'De vieilles objets/vaisselle pour tourner la page', 'Des glaçons', 'Des enveloppes vides'], correct: 1, hint: 'Faire place nette.', why: 'Un geste symbolique de renouvellement.' },
  { cat: 'Traditions', level: 3, q: 'Quel État insulaire est célèbre pour être parmi les premiers à fêter le Nouvel An ?', a: ['Kiribati', 'Fidji', 'Maldives', 'Maurice'], correct: 0, hint: 'Ligne de changement de date.', why: 'Les îles de la Ligne (Kiribati) ouvrent le bal.' },
  { cat: 'Traditions', level: 2, q: 'En Italie, quel aliment est traditionnellement associé à la prospérité au dîner du 31 ?', a: ['Les lentilles', 'Le riz au lait', 'La polenta blanche', 'Le panettone salé'], correct: 0, hint: 'Forme de petites pièces.', why: 'Leur forme rappelle les pièces de monnaie.' },
  { cat: 'Traditions', level: 3, q: 'De quel poète écossais s’inspire le chant « Auld Lang Syne » ?', a: ['Walter Scott', 'Robert Burns', 'Lord Byron', 'Oscar Wilde'], correct: 1, hint: 'XVIIIe siècle.', why: 'Le poème a été recueilli et publié par Robert Burns.' },
  { cat: 'Traditions', level: 2, q: 'Quelle plante de fin d’année invite traditionnellement à s’embrasser dessous ?', a: ['Le houx', 'Le gui', 'Le lierre', 'Le sapin'], correct: 1, hint: 'Boules blanches.', why: 'Le gui est un classique des fêtes d’hiver.' },

  // Manche 2 · Gastronomie & Table (QCM)
  { cat: 'Gastronomie', level: 2, q: 'Quelle appellation française est protégée pour les vins effervescents de Reims et Épernay ?', a: ['Crémant', 'Champagne', 'Clairette', 'Muscadet'], correct: 1, hint: 'AOC historique.', why: 'Seuls les vins produits en Champagne selon le cahier des charges portent ce nom.' },
  { cat: 'Gastronomie', level: 3, q: 'Quel terme désigne un champagne avec très peu ou pas de sucre ajouté après dégorgement ?', a: ['Demi-sec', 'Doux', 'Extra-Brut / Brut Nature', 'Moelleux'], correct: 2, hint: 'Faible dosage.', why: 'Le dosage en liqueur d’expédition est minimal ou nul.' },
  { cat: 'Gastronomie', level: 2, q: 'Quel accompagnement classique met en valeur un foie gras ?', a: ['Chutney de figue ou pain d’épices', 'Ketchup', 'Moutarde forte', 'Sauce tomate'], correct: 0, hint: 'Contraste sucré-salé.', why: 'La douceur fruitée ou épicée équilibre le gras.' },
  { cat: 'Gastronomie', level: 3, q: 'Qu’est-ce qu’un chapon ?', a: ['Un poisson de roche', 'Un coq castré élevé pour sa chair tendre', 'Une variété de truffe', 'Un fromage affiné'], correct: 1, hint: 'Volaille de fête.', why: 'L’élevage spécifique favorise l’onctuosité de la chair.' },
  { cat: 'Gastronomie', level: 2, q: 'Quel dessert de fin d’année rappelle un morceau de bois coupé ?', a: ['Le mille-feuille', 'La bûche', 'Le Paris-Brest', 'Le flan'], correct: 1, hint: 'Souvent au chocolat ou marron.', why: 'Sa forme et son décor imitent une bûche.' },
  { cat: 'Gastronomie', level: 3, q: 'Quelle base aromatique caractérise une sauce forestière ?', a: ['Citron et câpres', 'Champignons et échalotes', 'Curry et coco', 'Menthe et vinaigre'], correct: 1, hint: 'Sous-bois.', why: 'Les champignons revenus avec des échalotes signent la sauce.' },
  { cat: 'Gastronomie', level: 2, q: 'Quel fromage persillé s’accorde particulièrement bien avec une poire ?', a: ['Camembert', 'Roquefort / Bleu', 'Emmental', 'Feta'], correct: 1, hint: 'Pâte bleue.', why: 'Le contraste lacté/salé et fruité fonctionne très bien.' },
  { cat: 'Gastronomie', level: 3, q: 'Quel agrume relève souvent une purée de patate douce de fête ?', a: ['Citron vert', 'Orange', 'Pamplemousse', 'Cédrat'], correct: 1, hint: 'Zeste ou jus.', why: 'L’orange apporte de la fraîcheur et souligne la douceur de la patate douce.' },
  { cat: 'Gastronomie', level: 2, q: 'Quel coquillage est incontournable sur un plateau d’hiver ?', a: ['La moule', 'L’huître', 'La coque', 'Le bigorneau'], correct: 1, hint: 'Se déguste avec citron ou vinaigre à l’échalote.', why: 'Grand classique des tables de fin d’année.' },
  { cat: 'Gastronomie', level: 3, q: 'Quelle épice domine traditionnellement le pain d’épices ?', a: ['Safran', 'Cannelle / anis / gingembre', 'Curcuma', 'Cardamome verte seule'], correct: 1, hint: 'Parfum d’hiver.', why: 'Le mélange d’épices chaudes définit le pain d’épices.' },

  // Manche 3 · Pop Culture, TV & Cinéma (RÉPONSE LIBRE - sans propositions)
  { cat: 'Cinéma', level: 2, type: 'open', q: 'Quel film culte de Noël met en scène un garçon oublié seul chez lui face à deux cambrioleurs ?', answer: 'Maman, j’ai raté l’avion', accept: ['maman jai rate lavion', 'home alone'], hint: 'Kevin McCallister.', why: 'Sorti en 1990 avec Macaulay Culkin.' },
  { cat: 'Cinéma', level: 3, type: 'open', q: 'Quel réalisateur a signé l’adaptation cinématographique du « Père Noël est une ordure » ?', answer: 'Jean-Marie Poiré', accept: ['jean marie poire', 'poire'], hint: 'Troupe du Splendid.', why: 'Le film est sorti en 1982.' },
  { cat: 'TV', level: 2, type: 'open', q: 'Quel jeu télévisé pose la question « Est-ce votre dernier mot ? » ?', answer: 'Qui veut gagner des millions ?', accept: ['qui veut gagner des millions', 'qvgdm'], hint: 'Les paliers jusqu’au million.', why: 'Format culte adapté dans de nombreux pays.' },
  { cat: 'Cinéma', level: 3, type: 'open', q: 'Quel compositeur a écrit le thème musical de Star Wars ?', answer: 'John Williams', accept: ['williams'], hint: 'Compositeur américain légendaire.', why: 'John Williams a signé les bandes originales de la saga.' },
  { cat: 'Séries', level: 2, type: 'open', q: 'Dans quelle ville fictive vit la famille Simpson ?', answer: 'Springfield', accept: ['springfield'], hint: 'Commence par S.', why: 'Springfield est le décor de la série.' },
  { cat: 'Cinéma', level: 3, type: 'open', q: 'Dans quel pays se déroule le film « Parasite » de Bong Joon-ho ?', answer: 'Corée du Sud', accept: ['coree du sud', 'coree'], hint: 'Séoul.', why: 'Le film sud-coréen a remporté la Palme d’or en 2019.' },
  { cat: 'Musique', level: 2, type: 'open', q: 'Quel groupe britannique interprète « Bohemian Rhapsody » ?', answer: 'Queen', accept: ['queen'], hint: 'Freddie Mercury.', why: 'Titre paru sur l’album A Night at the Opera (1975).' },
  { cat: 'Jeux TV', level: 2, type: 'open', q: 'Comment appelle-t-on le jeu où il faut deviner une chanson en quelques notes ?', answer: 'Blind test', accept: ['blindtest', 'blind test'], hint: 'Deux mots anglais.', why: 'Le principe repose sur la reconnaissance auditive rapide.' },
  { cat: 'Cinéma', level: 3, type: 'open', q: 'Quel objet magique dans Harry Potter montre ce que l’on désire le plus ?', answer: 'Miroir du Riséd', accept: ['miroir du rised', 'rised'], hint: '« Désir » à l’envers.', why: 'Le miroir du Riséd reflète les désirs profonds.' },
  { cat: 'Cinéma', level: 2, type: 'open', q: 'Quel héros vert grognon déteste Noël dans un conte célèbre ?', answer: 'Le Grinch', accept: ['grinch', 'le grinch'], hint: 'Dr. Seuss.', why: 'Le Grinch finit par comprendre l’esprit des fêtes.' },

  // Manche 4 · Anecdotes & Records (QCM)
  { cat: 'Records', level: 2, q: 'Quelle place est célèbre pour la descente d’une boule lumineuse au Nouvel An ?', a: ['Trafalgar Square', 'Times Square', 'Place Rouge', 'Shibuya'], correct: 1, hint: 'New York.', why: 'La tradition de Times Square remonte à 1907.' },
  { cat: 'Insolite', level: 3, q: 'Quel animal a des empreintes très proches de celles de l’humain ?', a: ['Le koala', 'Le pangolin', 'La loutre', 'Le castor'], correct: 0, hint: 'Eucalyptus.', why: 'Les empreintes du koala trompent parfois l’observation.' },
  { cat: 'Histoire', level: 2, q: 'Combien de jours compte une année bissextile ?', a: ['364', '365', '366', '367'], correct: 2, hint: '29 février.', why: 'L’ajout d’un jour rattrape le décalage astronomique.' },
  { cat: 'Insolite', level: 3, q: 'À l’origine, à quoi servait la pâte Play-Doh ?', a: ['À calfeutrer', 'À nettoyer la suie des papiers peints', 'À coller le bois', 'À sculpter la cire'], correct: 1, hint: 'Murs au charbon.', why: 'Elle a été détournée en jouet dans les années 1950.' },
  { cat: 'Géographie', level: 2, q: 'Quel continent n’a pas de désert majeur ?', a: ['Asie', 'Europe', 'Afrique', 'Australie'], correct: 1, hint: 'Climat majoritairement tempéré.', why: 'L’Europe ne compte pas de grand désert climatique.' },
  { cat: 'Histoire', level: 3, q: 'En quelle année l’Homme a-t-il marché sur la Lune pour la première fois ?', a: ['1965', '1969', '1972', '1975'], correct: 1, hint: 'Apollo 11.', why: 'Neil Armstrong et Buzz Aldrin en juillet 1969.' },
  { cat: 'Langage', level: 2, q: 'Qu’est-ce qu’un palindrome ?', a: ['Un mot sans voyelle', 'Un mot/phrase lisible dans les deux sens', 'Un synonyme', 'Un acronyme'], correct: 1, hint: 'Kayak, radar.', why: 'La lecture reste identique à l’endroit et à l’envers.' },
  { cat: 'Sciences', level: 3, q: 'Quel phénomène fait qu’on voit des visages dans les nuages ?', a: ['Paréidolie', 'Réfraction', 'Éclipse', 'Osmose'], correct: 0, hint: 'Motifs familiers.', why: 'Le cerveau cherche spontanément des visages.' },
  { cat: 'Histoire', level: 2, q: 'Quelle boisson est née comme préparation en pharmacie à la fin du XIXe siècle ?', a: ['Coca-Cola', 'Ginger ale', 'Limonade', 'Kéfir'], correct: 0, hint: 'Atlanta.', why: 'Créée en 1886 par John Pemberton.' },
  { cat: 'Insolite', level: 3, q: 'Quel pays a mené la fameuse « guerre des émeus » en 1932 ?', a: ['Australie', 'Nouvelle-Zélande', 'Canada', 'Chili'], correct: 0, hint: 'Gros oiseaux.', why: 'Épisode historique improbable en Australie-Occidentale.' },

  // Manche 5 · Spéciale 31 Décembre (QCM · ×2 rapide)
  { cat: 'Temps', level: 2, q: 'Quel est le premier mois de l’année grégorienne ?', a: ['Mars', 'Janvier', 'Décembre', 'Avril'], correct: 1, hint: 'Janus.', why: 'Janvier ouvre l’année civile.' },
  { cat: 'Histoire', level: 3, q: 'Quel pape a instauré le calendrier grégorien en 1582 ?', a: ['Grégoire XIII', 'Léon X', 'Pie XII', 'Urbain II'], correct: 0, hint: 'Réforme du calendrier julien.', why: 'Il a corrigé la dérive saisonnière.' },
  { cat: 'Temps', level: 2, q: 'Combien de secondes y a-t-il dans une heure ?', a: ['600', '1 800', '3 600', '7 200'], correct: 2, hint: '60 × 60.', why: 'Une heure vaut 60 minutes de 60 secondes.' },
  { cat: 'Temps', level: 3, q: 'Quel fuseau horaire correspond à UTC+1 en hiver en France ?', a: ['GMT', 'CET', 'EST', 'PST'], correct: 1, hint: 'Central European Time.', why: 'CET correspond à UTC+1.' },
  { cat: 'Astronomie', level: 2, q: 'Quel astre sert de repère au jour solaire ?', a: ['La Lune', 'Le Soleil', 'Mars', 'Vénus'], correct: 1, hint: 'Midi solaire.', why: 'La rotation terrestre face au Soleil définit le jour.' },
  { cat: 'Astronomie', level: 3, q: 'Quel solstice marque le jour le plus court dans l’hémisphère nord ?', a: ['Solstice d’été', 'Solstice d’hiver', 'Équinoxe de mars', 'Équinoxe de septembre'], correct: 1, hint: 'Décembre.', why: 'L’inclinaison de l’axe terrestre est maximale à l’opposé du Soleil.' },
  { cat: 'Calendrier', level: 2, q: 'Quel nom porte la veille du 1er janvier ?', a: ['Épiphanie', 'Saint-Sylvestre', 'Chandeleur', 'Toussaint'], correct: 1, hint: '31 décembre.', why: 'C’est la fête de saint Sylvestre Ier.' },
  { cat: 'Sciences', level: 3, q: 'Quel instrument mesure le temps avec la plus haute précision ?', a: ['Clepsydre', 'Horloge atomique', 'Sablier', 'Cadran solaire'], correct: 1, hint: 'Transitions atomiques.', why: 'Elle sert de référence métrologique.' },
  { cat: 'Langage', level: 2, q: 'Que signifie « repartir de zéro » ?', a: ['Abandonner', 'Recommencer sans tenir compte du passé', 'Compter à rebours', 'Diviser par deux'], correct: 1, hint: 'Compteur remis à neuf.', why: 'On efface les compteurs précédents.' },
  { cat: 'Temps', level: 3, q: 'À quelle heure bascule-t-on du 31 décembre au 1er janvier ?', a: ['23:00', '00:00', '01:00', '12:00'], correct: 1, hint: 'Les douze coups.', why: 'Minuit marque le passage au 1er janvier.' }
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

function isOpenAnswerCorrect(q, textAnswer) {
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

function shuffleQuestions(list) {
  const copy = list.map((item) => ({ ...item, a: item.a ? [...item.a] : [] }));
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
          type: q.type || 'mcq',
          cat: q.cat,
          level: q.level,
          q: q.q,
          a: q.type === 'open' ? [] : q.a,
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
  room.endsAt = Date.now() + 25000;
  io.to(room.code).emit('room:update', publicRoom(room));
  room.qTimer = setTimeout(() => revealQuestion(room), 25000);
}

function revealQuestion(room) {
  if (room.status !== 'playing') return;
  clearTimers(room);
  const q = room.questions[room.qIndex];
  const isOpen = q.type === 'open';
  const basePoints = q.level === 3 ? 2 : 1;
  const rows = [];

  let fastestWinnerId = null;
  if (q.roundIndex === 4) {
    let bestTime = Infinity;
    for (const p of room.players.values()) {
      const ans = room.answers.get(p.id);
      const ok = ans && (isOpen ? isOpenAnswerCorrect(q, ans.text) : ans.choice === q.correct);
      if (ok && ans.at < bestTime) {
        bestTime = ans.at;
        fastestWinnerId = p.id;
      }
    }
  }

  for (const p of room.players.values()) {
    const ans = room.answers.get(p.id);
    const correct = ans && (isOpen ? isOpenAnswerCorrect(q, ans.text) : ans.choice === q.correct);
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
      correctCount: p.correctCount,
      fastest: q.roundIndex === 4 && p.id === fastestWinnerId
    });
  }

  room.status = 'reveal';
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

  socket.on('answer:submit', ({ choice, text }) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.status !== 'playing' || room.answers.has(socket.id)) return;
    const q = room.questions[room.qIndex];
    const entry = q.type === 'open'
      ? { text: String(text || '').trim().slice(0, 80), at: Date.now(), endsAt: room.endsAt }
      : { choice, at: Date.now(), endsAt: room.endsAt };
    room.answers.set(socket.id, entry);
    io.to(room.code).emit('room:update', publicRoom(room));

    if (room.answers.size >= room.players.size) {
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

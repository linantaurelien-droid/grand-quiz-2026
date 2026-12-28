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
  'Manche 3 · Pop Culture, TV & Cinéma (Validation Animateur)',
  'Manche 4 · Anecdotes & Records (Vol de Vedette)',
  'Manche 5 · Spéciale 31 Décembre (×2 rapide)'
];

const QUESTIONS = [
  // Manche 1 · Traditions & Coutumes (QCM corsés)
  { cat: 'Traditions', level: 2, q: 'Dans quel pays les « uvas de la suerte » imposent-elles d’avaler 12 grains de raisin au rythme des 12 coups de minuit ?', a: ['Espagne', 'Portugal', 'Argentine', 'Italie'], correct: 0, hint: 'Puerta del Sol.', why: 'La tradition s’est répandue en Espagne à la fin du XIXe siècle puis en Amérique hispanophone.' },
  { cat: 'Traditions', level: 3, q: 'Quelle coutume du Nouvel An consiste à briser de la vaisselle contre la porte des proches ?', a: ['Suède', 'Danemark', 'Islande', 'Estonie'], correct: 1, hint: 'Plus il y a d’assiettes, plus on est entouré.', why: 'Au Danemark, les tas de vaisselle cassée symbolisent l’amitié et la chance.' },
  { cat: 'Traditions', level: 3, q: 'En Écosse, comment appelle-t-on le rituel du premier visiteur après minuit ?', a: ['Hogmanay', 'First-footing', 'Ceilidh', 'Beltane'], correct: 1, hint: 'Premier seuil franchi.', why: 'Le first-footing associe la première visite de l’année à des présents symboliques.' },
  { cat: 'Traditions', level: 2, q: 'En Amérique latine, quelle couleur de sous-vêtements est traditionnellement choisie pour attirer la prospérité financière ?', a: ['Rouge', 'Jaune / Or', 'Bleu nuit', 'Blanc'], correct: 1, hint: 'Pas celle de la passion.', why: 'Le jaune ou l’or est associé à la chance matérielle, le rouge à l’amour.' },
  { cat: 'Traditions', level: 3, q: 'Au Japon, combien de coups résonnent sur les cloches des temples (Joya no Kane) au passage de l’an ?', a: ['64', '108', '144', '365'], correct: 1, hint: 'Chiffre bouddhique lié aux passions humaines.', why: 'Les 108 coups symbolisent la purification des désirs terrestres.' },
  { cat: 'Traditions', level: 2, q: 'À Naples, quelle pratique ancienne du 31 décembre a donné lieu à des campagnes de prévention ?', a: ['Lancer de pétards à l’eau', 'Jeter de vieilles objets/vaisselle par la fenêtre', 'Brûler des calendriers', 'Sonner les cloches des tramways'], correct: 1, hint: 'Attention aux passants.', why: 'L’usage consistait à se débarrasser du vieux matériel pour faire place nette.' },
  { cat: 'Traditions', level: 3, q: 'Quel fuseau horaire ouvre officiellement le passage à la nouvelle année sur Terre ?', a: ['UTC+12', 'UTC+13', 'UTC+14', 'UTC+10'], correct: 2, hint: 'Ligne des îles de la Ligne (Kiribati).', why: 'Kiritimati (Kiribati) est à UTC+14.' },
  { cat: 'Traditions', level: 2, q: 'En Italie, quel aliment du dîner du 31 décembre évoque des pièces de monnaie ?', a: ['Les gnocchis', 'Les lentilles', 'Les châtaignes', 'Les fèves'], correct: 1, hint: 'Légumineuse.', why: 'Les lentilles symbolisent l’abondance à venir.' },
  { cat: 'Traditions', level: 3, q: 'Quel recueil ou auteur a fixé la version écossaise la plus connue de « Auld Lang Syne » ?', a: ['Walter Scott', 'Robert Burns', 'Robert Louis Stevenson', 'Thomas Carlyle'], correct: 1, hint: 'Fin du XVIIIe siècle.', why: 'Robert Burns a transcrit et publié le poème en 1796.' },
  { cat: 'Traditions', level: 2, q: 'Quelle plante parasite est traditionnellement associée aux baisers du Nouvel An en Europe ?', a: ['Le houx', 'Le gui', 'Le lierre', 'Le fusain'], correct: 1, hint: 'Baies nacrées.', why: 'Le gui figure dans le folklore hivernal européen.' },

  // Manche 2 · Gastronomie & Table (QCM corsés)
  { cat: 'Gastronomie', level: 2, q: 'Quelle méthode donne ses bulles au champagne traditionnel ?', a: ['Gazéification sous pression', 'Prise de mousse en bouteille (méthode champenoise)', 'Fermentation en cuve close unique', 'Macération carbonique'], correct: 1, hint: 'Seconde fermentation.', why: 'La seconde fermentation en bouteille piège le CO₂.' },
  { cat: 'Gastronomie', level: 3, q: 'Quel terme désigne un champagne sans ajout de liqueur d’expédition sucrée après dégorgement ?', a: ['Extra-Sec', 'Brut Nature (Pas dosé)', 'Blanc de Noirs', 'Millésimé'], correct: 1, hint: '0 g/L de sucre ajouté.', why: 'Brut Nature ou Pas dosé indique l’absence de dosage sucré.' },
  { cat: 'Gastronomie', level: 2, q: 'Quel condiment acidulé ou fruité équilibre le mieux un foie gras poêlé ?', a: ['Chutney de figue / compotée d’oignon', 'Raifort pur', 'Sauce soja claire', 'Vinaigre balsamique blanc seul'], correct: 0, hint: 'Douceur et légère acidité.', why: 'Le sucre et l’acidité coupent la richesse lipidique.' },
  { cat: 'Gastronomie', level: 3, q: 'Qu’est-ce qui distingue légalement une poularde d’un chapon ?', a: ['Son alimentation au maïs', 'C’est une femelle (le chapon est un mâle castré)', 'Son âge d’abattage supérieur à 1 an', 'Sa cuisson obligatoire en cocotte'], correct: 1, hint: 'Question de sexe et de castration.', why: 'La poularde est une femelle engraissée ; le chapon est un mâle castré.' },
  { cat: 'Gastronomie', level: 2, q: 'Quel appareil de pâtisserie est indispensable pour rouler une génoise de bûche sans la casser ?', a: ['Un moule à manqué', 'Un torchon ou papier cuisson humide', 'Un cercle à tarte', 'Un bain-marie inversé'], correct: 1, hint: 'Maintien de la souplesse.', why: 'Rouler à chaud ou sur support humide évite les fissures.' },
  { cat: 'Gastronomie', level: 3, q: 'Dans la cuisine classique française, que désigne une garniture « forestière » ?', a: ['Champignons, lardons et oignons', 'Marrons, céleri et airelles', 'Échalotes, vin rouge et moelle', 'Poireaux, crème et moutarde'], correct: 0, hint: 'Sous-bois et fumé.', why: 'Elle associe généralement champignons, lardons/poitrine et oignons ou échalotes.' },
  { cat: 'Gastronomie', level: 2, q: 'Quel fromage AOP français est affiné dans les caves naturelles de Cambalou ?', a: ['Fourme d’Ambert', 'Roquefort', 'Bleu d’Auvergne', 'Bresse Bleu'], correct: 1, hint: 'Brebis.', why: 'Le Roquefort est affiné dans les fleurines de Roquefort-sur-Soulzon.' },
  { cat: 'Gastronomie', level: 3, q: 'Quelle réaction chimique donne la coloration dorée et les arômes d’une viande saisie à la poêle ?', a: ['La caramélisation pure du lactose', 'La réaction de Maillard', 'L’émulsion protéique', 'La gélatinisation'], correct: 1, hint: 'Acides aminés + sucres réducteurs.', why: 'La réaction de Maillard crée des centaines de composés aromatiques.' },
  { cat: 'Gastronomie', level: 2, q: 'Quel élevage ostréicole produit des huîtres plus charnues et souvent plus sucrées en fin d’année ?', a: ['L’affinage en claires (spéciales/pousses en claire)', 'Le captage en eau douce', 'Le séchage en saumure', 'La pasteurisation à froid'], correct: 0, hint: 'Marennes-Oléron.', why: 'Les claires favorisent le développement de la navicule bleue et la chair.' },
  { cat: 'Gastronomie', level: 3, q: 'Quel composant chimique est responsable du piquant du gingembre frais ?', a: ['La capsaïcine', 'Le gingérol', 'La pipérine', 'L’allicine'], correct: 1, hint: 'Pas le piment.', why: 'Le gingérol est le principal composé actif piquant du rhizome frais.' },

  // Manche 3 · Pop Culture, TV & Cinéma (RÉPONSE LIBRE · validation orthographique animateur)
  { cat: 'Cinéma', level: 2, type: 'open', q: 'Quel réalisateur a signé « Le Père Noël est une ordure » (1982) ?', answer: 'Jean-Marie Poiré', accept: ['jean marie poire', 'poire'], hint: 'Troupe du Splendid.', why: 'Adaptation du spectacle du Splendid.' },
  { cat: 'Cinéma', level: 3, type: 'open', q: 'Quel compositeur a écrit la musique originale de « Star Wars » (1977) ?', answer: 'John Williams', accept: ['williams'], hint: 'Cinq Oscars.', why: 'John Williams a composé le thème emblématique.' },
  { cat: 'TV', level: 2, type: 'open', q: 'Quel jeu télévisé a popularisé « L’addition, s’il vous plaît » ou « Est-ce votre dernier mot ? » ?', answer: 'Qui veut gagner des millions ?', accept: ['qui veut gagner des millions', 'qvgdm'], hint: 'Paliers jusqu’au million.', why: 'Format créé au Royaume-Uni puis adapté en France.' },
  { cat: 'Cinéma', level: 3, type: 'open', q: 'Quel cinéaste sud-coréen a réalisé « Parasite » (Palme d’or 2019) ?', answer: 'Bong Joon-ho', accept: ['bong joon ho', 'bong'], hint: 'Également réalisateur de Memories of Murder.', why: 'Bong Joon-ho a remporté la Palme d’or et l’Oscar du meilleur film.' },
  { cat: 'Littérature/Cinéma', level: 2, type: 'open', q: 'Quel objet magique dans Harry Potter reflète le désir le plus profond de celui qui le regarde ?', answer: 'Miroir du Riséd', accept: ['miroir du rised', 'rised'], hint: 'Anagramme inversée de « désir ».', why: 'Il ne montre ni le passé ni l’avenir certain.' },
  { cat: 'Musique', level: 3, type: 'open', q: 'Dans quel album de Queen (1975) figure « Bohemian Rhapsody » ?', answer: 'A Night at the Opera', accept: ['night at the opera'], hint: 'Référence aux frères Marx.', why: 'Quatrième album studio du groupe.' },
  { cat: 'Séries', level: 2, type: 'open', q: 'Quel créateur a imaginé « Les Simpson » ?', answer: 'Matt Groening', accept: ['groening'], hint: 'Aussi créateur de Futurama.', why: 'D’abord de courts sketchs dans le Tracey Ullman Show.' },
  { cat: 'Cinéma', level: 3, type: 'open', q: 'Quel réalisateur français a tourné « La Haine » (1995) ?', answer: 'Mathieu Kassovitz', accept: ['kassovitz'], hint: 'Prix de la mise en scène à Cannes.', why: 'Film en noir et blanc devenu culte.' },
  { cat: 'Jeux vidéo', level: 3, type: 'open', q: 'Quel studio a créé la licence « The Legend of Zelda » ?', answer: 'Nintendo', accept: ['nintendo'], hint: 'Kyoto.', why: 'Créée par Shigeru Miyamoto et Takashi Tezuka en 1986.' },
  { cat: 'Cinéma', level: 2, type: 'open', q: 'Quel personnage de Dr. Seuss tente de voler Noël au Mont Crumpit ?', answer: 'Le Grinch', accept: ['grinch'], hint: 'Créature verte.', why: 'Publié en 1957.' },

  // Manche 4 · Anecdotes & Records (QCM corsés)
  { cat: 'Records', level: 2, q: 'En quelle année a eu lieu la première descente de la boule à Times Square ?', a: ['1899', '1907', '1923', '1936'], correct: 1, hint: 'Début du XXe siècle.', why: 'La tradition a débuté le 31 décembre 1907.' },
  { cat: 'Insolite', level: 3, q: 'Quel animal possède des sillons cutanés si proches des empreintes humaines qu’ils ont déjà troublé des experts ?', a: ['Le macaque rhésus', 'Le koala', 'Le raton laveur', 'Le chinchilla'], correct: 1, hint: 'Marsupial arboricole.', why: 'Les empreintes du koala ressemblent fortement aux nôtres.' },
  { cat: 'Histoire', level: 2, q: 'Quelle règle détermine une année bissextile dans le calendrier grégorien ?', a: ['Multiple de 4 uniquement', 'Multiple de 4, sauf multiples de 100 non divisibles par 400', 'Multiple de 2 et de 3', 'Toutes les années paires'], correct: 1, hint: 'L’an 1900 ne l’était pas, 2000 oui.', why: 'Cette correction affine la durée de l’année tropique.' },
  { cat: 'Insolite', level: 3, q: 'Quelle marque de jouets a commencé comme pâte nettoyante pour papier peint ?', a: ['Silly Putty', 'Play-Doh', 'Fimo', 'Sculpey'], correct: 1, hint: 'Kutol Products.', why: 'Elle servait à retirer la suie des murs.' },
  { cat: 'Géographie', level: 2, q: 'Quel pays possède le plus grand nombre de fuseaux horaires (en incluant ses territoires) ?', a: ['Russie', 'France', 'États-Unis', 'Royaume-Uni'], correct: 1, hint: 'Outre-mer.', why: 'Avec ses territoires d’outre-mer, la France couvre 12 fuseaux horaires.' },
  { cat: 'Histoire', level: 3, q: 'Quel module lunaire s’est posé dans la mer de la Tranquillité en juillet 1969 ?', a: ['Challenger', 'Eagle', 'Orion', 'Intrepid'], correct: 1, hint: 'Apollo 11.', why: 'Eagle s’est posé le 20 juillet 1969.' },
  { cat: 'Langage', level: 3, q: 'Comment appelle-t-on une phrase complète qui est un palindrome (lettres, hors ponctuation) ?', a: ['Un anagramme', 'Un holorime', 'Un palindrome phrastique', 'Un lipogramme'], correct: 2, hint: '« Élu par cette crapule ».', why: 'La lecture reste identique dans les deux sens.' },
  { cat: 'Sciences', level: 3, q: 'Quel terme désigne la tendance à percevoir des formes familières (visages) dans du bruit visuel ?', a: ['Apophénie', 'Paréidolie', 'Prosopagnosie', 'Palinopsie'], correct: 1, hint: 'Nuages, prises électriques.', why: 'La paréidolie est un cas particulier d’apophénie.' },
  { cat: 'Histoire', level: 2, q: 'En quelle année a été commercialisé le Coca-Cola à Atlanta ?', a: ['1865', '1886', '1905', '1929'], correct: 1, hint: 'Fin du XIXe siècle.', why: 'Formule lancée en 1886 par John Pemberton.' },
  { cat: 'Insolite', level: 3, q: 'Lors de la « guerre des émeus » (1932), dans quel État australien l’opération a-t-elle eu lieu ?', a: ['Queensland', 'Australie-Occidentale', 'Tasmanie', 'Nouvelle-Galles du Sud'], correct: 1, hint: 'Région de Campion.', why: 'L’armée australienne est intervenue en Australie-Occidentale.' },

  // Manche 5 · Spéciale 31 Décembre (QCM corsés · ×2 rapide)
  { cat: 'Temps', level: 2, q: 'Pourquoi janvier porte-t-il le nom de Janus ?', a: ['Dieu des récoltes', 'Dieu des commencements et des passages', 'Dieu de l’hiver', 'Dieu des étoiles'], correct: 1, hint: 'Deux visages.', why: 'Janus regarde vers le passé et l’avenir.' },
  { cat: 'Histoire', level: 3, q: 'Combien de jours ont été sautés en France lors du passage au calendrier grégorien en décembre 1582 ?', a: ['7 jours', '10 jours', '11 jours', '13 jours'], correct: 2, hint: 'Après le 9 décembre venait le 20.', why: 'Le lendemain du dimanche 9 décembre 1582 fut le lundi 20 décembre.' },
  { cat: 'Temps', level: 2, q: 'Combien de secondes compte une journée civile standard (hors seconde intercalaire) ?', a: ['84 600', '86 400', '88 200', '90 000'], correct: 1, hint: '24 × 3600.', why: '86 400 secondes.' },
  { cat: 'Temps', level: 3, q: 'Quelle différence existe entre UTC et GMT en métrologie moderne ?', a: ['Aucune, ce sont des synonymes stricts', 'UTC est une échelle atomique, GMT est une heure solaire/historique', 'GMT inclut toujours l’heure d’été', 'UTC est décalé d’une heure'], correct: 1, hint: 'Temps atomique coordonné.', why: 'UTC sert de référence scientifique ; GMT reste une référence historique/civile.' },
  { cat: 'Astronomie', level: 2, q: 'Qu’est-ce que l’année sidérale par rapport à l’année tropique ?', a: ['La durée entre deux solstices', 'La révolution complète de la Terre par rapport aux étoiles fixes', 'Une année avec 366 jours', 'Le cycle lunaire complet'], correct: 1, hint: 'Environ 20 minutes plus longue.', why: 'La précession des équinoxes crée cet écart.' },
  { cat: 'Astronomie', level: 3, q: 'À quel moment la Terre est-elle au périhélie (plus proche du Soleil) ?', a: ['Début juillet', 'Début janvier', 'Fin septembre', 'Fin mars'], correct: 1, hint: 'En plein hiver boréal.', why: 'La Terre passe au périhélie début janvier (~147 millions de km).' },
  { cat: 'Calendrier', level: 2, q: 'Quel pape a succédé à Sylvestre Ier ? (Indice piège : qui est le saint du 31 décembre ?)', a: ['Marc', 'Damase Ier', 'Jules Ier', 'Libère'], correct: 0, hint: 'Pontificat bref en 336.', why: 'Marc a succédé à Sylvestre Ier en 336.' },
  { cat: 'Sciences', level: 3, q: 'Quel atome sert de référence historique à la définition de la seconde dans le SI ?', a: ['Rubidium-87', 'Césium-133', 'Strontium-87', 'Hydrogène-1'], correct: 1, hint: '9 192 631 770 périodes.', why: 'La transition hyperfine du césium-133 définit la seconde.' },
  { cat: 'Langage', level: 2, q: 'Que signifie l’expression « faire table rase » ?', a: ['Reporter une décision', 'Faire abstraction du passé pour repartir sur de nouvelles bases', 'Partager équitablement', 'Annuler un contrat'], correct: 1, hint: 'Tabula rasa.', why: 'On efface ce qui précède.' },
  { cat: 'Temps', level: 3, q: 'Qu’est-ce qu’une seconde intercalaire (leap second) ?', a: ['Un ajustement lié à l’heure d’été', 'Un ajout d’une seconde pour recaler UTC sur la rotation terrestre', 'Une erreur d’horloge atomique', 'Un décalage de fuseau'], correct: 1, hint: 'UT1 vs UTC.', why: 'Elle compense les variations de rotation de la Terre.' }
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
      return {
        ...item,
        a: [],
        number: idx + 1,
        roundIndex,
        roundQuestion: (idx % 10) + 1,
        roundTitle: ROUNDS[roundIndex]
      };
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
  return { fifty: true, time: true, double: true, hint: true, shield: true };
}

function pushJokerFeed(room, playerName, joker, detail = '') {
  room.jokerFeed.unshift({ playerName, joker, detail });
  if (room.jokerFeed.length > 10) room.jokerFeed.pop();
}

function publicRoom(room) {
  const q = room.questions[room.qIndex] || null;
  const hostPlayer = room.hostName ? { id: room.hostId, name: room.hostName } : null;
  return {
    code: room.code,
    hostId: room.hostId,
    hostPlayer,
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
  room.pendingShield = new Set();
  room.endsAt = Date.now() + 25000;
  io.to(room.code).emit('room:update', publicRoom(room));
  room.qTimer = setTimeout(() => onQuestionTimeUp(room), 25000);
}

function onQuestionTimeUp(room) {
  if (room.status !== 'playing') return;
  const q = room.questions[room.qIndex];
  if (q.type === 'open') {
    openHostReview(room);
  } else {
    revealQuestion(room);
  }
}

function openHostReview(room) {
  if (room.status !== 'playing') return;
  clearTimers(room);
  const q = room.questions[room.qIndex];
  const entries = Array.from(room.players.values()).map((p) => {
    const ans = room.answers.get(p.id);
    const text = ans ? ans.text : '';
    return {
      id: p.id,
      name: p.name,
      text,
      at: ans ? ans.at : Infinity,
      approved: ans ? suggestOpenCorrect(q, text) : false
    };
  });
  room.status = 'review';
  room.pendingReview = {
    answerText: q.answer,
    why: q.why,
    entries
  };
  io.to(room.code).emit('room:update', publicRoom(room));
}

function revealQuestion(room, overrideMap = null) {
  if (room.status !== 'playing' && room.status !== 'review') return;
  clearTimers(room);
  const q = room.questions[room.qIndex];
  const isOpen = q.type === 'open';
  const basePoints = q.level === 3 ? 2 : 1;
  const rows = [];

  const correctnessById = new Map();
  for (const p of room.players.values()) {
    const ans = room.answers.get(p.id);
    let ok = false;
    if (isOpen && overrideMap && overrideMap.has(p.id)) {
      ok = Boolean(overrideMap.get(p.id));
    } else if (isOpen) {
      ok = ans ? suggestOpenCorrect(q, ans.text) : false;
    } else {
      ok = Boolean(ans && ans.choice === q.correct);
    }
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
      if (ans && room.pendingShield.has(p.id)) {
        io.to(p.id).emit('joker:message', 'Bouclier activé : aucun point perdu.');
      }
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
      players: new Map(), // L'animateur n'est PAS dans players
      answers: new Map(),
      pendingDouble: new Set(),
      pendingShield: new Set(),
      jokerFeed: [],
      pendingReview: null,
      result: null,
      qTimer: null
    };
    rooms.set(code, room);
    socket.join(code);
    socket.data.roomCode = code;
    socket.data.isHost = true;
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
    if (room.players.size >= 6) return cb?.({ ok: false, error: 'Salon complet (6 joueurs max).' });

    const taken =
      room.hostName?.toLowerCase() === cleanName.toLowerCase() ||
      Array.from(room.players.values()).some((p) => p.name.toLowerCase() === cleanName.toLowerCase());
    if (taken) return cb?.({ ok: false, error: 'Ce pseudo est déjà pris.' });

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
    socket.data.isHost = false;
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
    for (const e of room.pendingReview.entries) {
      map.set(e.id, Boolean(e.approved));
    }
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
      ? { text: String(text || '').trim().slice(0, 80), at: Date.now(), endsAt: room.endsAt }
      : { choice, at: Date.now(), endsAt: room.endsAt };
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
    player.jokers[joker] = false;
    player.usedJokers.push(joker);

    const q = room.questions[room.qIndex];
    if (joker === 'fifty' && q.type !== 'open') {
      const wrong = [0, 1, 2, 3].filter((i) => i !== q.correct).slice(0, 2);
      socket.emit('joker:effect', { joker: 'fifty', remove: wrong });
      pushJokerFeed(room, player.name, joker, '2 choix retirés');
    } else if (joker === 'time') {
      room.endsAt += 15000;
      clearTimers(room);
      room.qTimer = setTimeout(() => onQuestionTimeUp(room), Math.max(0, room.endsAt - Date.now()));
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
    if (socket.id === room.hostId) {
      clearTimers(room);
      rooms.delete(code);
      io.to(code).emit('joker:message', 'L’animateur a quitté le salon.');
      return;
    }
    room.players.delete(socket.id);
    io.to(code).emit('room:update', publicRoom(room));
  });
});

server.listen(PORT, () => {
  console.log(`Serveur lancé sur le port ${PORT}`);
});

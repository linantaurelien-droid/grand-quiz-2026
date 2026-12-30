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
  'Manche 1 · Prime Time Réveillon (Filet Anti-Boulette)',
  'Manche 2 · Prime Time Table & Pièges (Bluff de Table)',
  'Manche 3 · Littérature & Réponses Libres (Validation Animateur)',
  'Manche 4 · Géo, Histoire & Science (Vol de Vedette)',
  'Manche 5 · Final Prime Time 2026 (×2 rapide)'
];

const QUESTIONS = [
  // ================= MANCHE 1 · PRIME TIME RÉVEILLON (10) =================
  { cat: 'Prime Time', level: 2, q: 'Dans quel pays les « uvas de la suerte » imposent-elles 12 grains de raisin aux 12 coups de minuit ?', a: ['Espagne', 'Portugal', 'Argentine', 'Italie'], correct: 0, hint: 'Puerta del Sol.', why: 'Tradition espagnole devenue un classique du 31 décembre.' },
  { cat: 'Prime Time · Estimation', level: 3, q: 'Au Japon, combien de coups frappe-t-on traditionnellement sur les cloches des temples au passage de l’an ?', a: ['64', '108', '144', '365'], correct: 1, hint: 'Symbolique bouddhiste.', why: 'Les 108 coups correspondent à la purification des passions humaines.' },
  { cat: 'Prime Time · TV', level: 2, q: 'Quel jeu télévisé a popularisé « Est-ce votre dernier mot ? » pour faire grimper le suspense ?', a: ['Qui veut gagner des millions ?', 'Questions pour un champion', 'Tout le monde veut prendre sa place', 'Le Maillon faible'], correct: 0, hint: 'Paliers jusqu’au million.', why: 'Réplique iconique du format.' },
  { cat: 'Prime Time · Piège', level: 3, q: 'En quelle année a eu lieu la toute première descente de la boule lumineuse à Times Square ?', a: ['1899', '1907', '1923', '1936'], correct: 1, hint: 'Début du XXe siècle.', why: 'La tradition a débuté le 31 décembre 1907.' },
  { cat: 'Prime Time · Coutume', level: 2, q: 'Quelle coutume du Nouvel An consiste à briser de la vaisselle contre la porte des proches ?', a: ['Danemark', 'Suède', 'Islande', 'Finlande'], correct: 0, hint: 'Plus il y a de tessons, plus on a d’amis.', why: 'Coutume emblématique du réveillon danois.' },
  { cat: 'Prime Time · Estimation', level: 3, q: 'Quel fuseau horaire ouvre officiellement le passage à la nouvelle année sur Terre ?', a: ['UTC+12', 'UTC+13', 'UTC+14', 'UTC+10'], correct: 2, hint: 'Ligne des îles de la Ligne (Kiribati).', why: 'Kiritimati (Kiribati) est à UTC+14.' },
  { cat: 'Prime Time · TV', level: 2, q: 'Quel format de soirée consiste à deviner un titre en quelques secondes de musique ?', a: ['Blind test', 'Karaoké', 'Lip sync', 'Jukebox'], correct: 0, hint: 'Deux mots anglais.', why: 'Incontournable de fin de repas.' },
  { cat: 'Prime Time · Piège', level: 3, q: 'En Écosse, comment appelle-t-on le rituel du premier visiteur porte-bonheur après minuit ?', a: ['First-footing', 'Hogmanay', 'Ceilidh', 'Beltane'], correct: 0, hint: 'Premier seuil franchi.', why: 'Le first-footing marque l’entrée dans la nouvelle année.' },
  { cat: 'Prime Time · Coutume', level: 2, q: 'En Amérique latine, quelle couleur de sous-vêtements est associée à la prospérité financière ?', a: ['Jaune / Or', 'Rouge', 'Bleu nuit', 'Blanc'], correct: 0, hint: 'Pas celle de la passion.', why: 'Le jaune ou l’or évoque la chance matérielle.' },
  { cat: 'Prime Time · Piège', level: 3, q: 'Quel pape a succédé à Sylvestre Ier, dont on fête la Saint-Sylvestre le 31 décembre ?', a: ['Marc', 'Damase Ier', 'Jules Ier', 'Libère'], correct: 0, hint: 'Pontificat bref en 336.', why: 'Marc a succédé à Sylvestre Ier en 336.' },

  // ================= MANCHE 2 · PRIME TIME TABLE & PIÈGES (10) =================
  { cat: 'Prime Time · Table', level: 2, q: 'Quel terme désigne un champagne sans ajout de liqueur d’expédition sucrée après dégorgement ?', a: ['Brut Nature', 'Extra-Sec', 'Blanc de Noirs', 'Demi-sec'], correct: 0, hint: '0 g/L de sucre ajouté.', why: 'Brut Nature (ou Pas dosé) indique l’absence de dosage sucré.' },
  { cat: 'Prime Time · Science', level: 3, q: 'Quelle réaction chimique donne la croûte dorée et les arômes d’une viande saisie à la poêle ?', a: ['Réaction de Maillard', 'Caramélisation pure du lactose', 'Émulsion protéique', 'Gélatinisation'], correct: 0, hint: 'Acides aminés + sucres réducteurs.', why: 'La réaction de Maillard crée les arômes de cuisson vive.' },
  { cat: 'Prime Time · Table', level: 2, q: 'Qu’est-ce qui distingue légalement une poularde d’un chapon ?', a: ['C’est une femelle (le chapon est un mâle castré)', 'Son alimentation au maïs', 'Son âge d’abattage > 2 ans', 'Sa cuisson obligatoire en cocotte'], correct: 0, hint: 'Question de sexe et d’élevage.', why: 'La poularde est une femelle engraissée ; le chapon est un mâle castré.' },
  { cat: 'Prime Time · Estimation', level: 3, q: 'Combien de secondes compte une journée civile standard (hors seconde intercalaire) ?', a: ['84 600', '86 400', '88 200', '90 000'], correct: 1, hint: '24 × 3600.', why: '86 400 secondes.' },
  { cat: 'Prime Time · Piège', level: 2, q: 'En Italie, quel aliment du dîner du 31 décembre rappelle des pièces de monnaie ?', a: ['Les lentilles', 'Les gnocchis', 'Les châtaignes', 'Les fèves'], correct: 0, hint: 'Légumineuse.', why: 'Les lentilles symbolisent l’abondance.' },
  { cat: 'Prime Time · Table', level: 3, q: 'Dans la cuisine classique française, que désigne une garniture « forestière » ?', a: ['Champignons, lardons et oignons', 'Marrons, céleri et airelles', 'Échalotes, vin rouge et moelle', 'Poireaux, crème et moutarde'], correct: 0, hint: 'Sous-bois et fumé.', why: 'Base aromatique des sauces et garnitures forestières.' },
  { cat: 'Prime Time · Piège', level: 3, q: 'Quelle différence majeure sépare UTC de GMT en métrologie moderne ?', a: ['UTC est une échelle atomique, GMT est historique/solaire', 'Aucune, synonymes stricts', 'GMT inclut toujours l’heure d’été', 'UTC est décalé d’une heure'], correct: 0, hint: 'Temps atomique coordonné.', why: 'UTC sert de référence scientifique ; GMT reste une référence historique.' },
  { cat: 'Prime Time · Table', level: 2, q: 'Quel fromage AOP français est affiné dans les caves naturelles de Cambalou ?', a: ['Roquefort', 'Fourme d’Ambert', 'Bleu d’Auvergne', 'Bresse Bleu'], correct: 0, hint: 'Brebis.', why: 'Le Roquefort est affiné dans les fleurines de Roquefort-sur-Soulzon.' },
  { cat: 'Prime Time · Piège', level: 3, q: 'Qu’est-ce qu’une seconde intercalaire (leap second) ?', a: ['Un ajustement pour recaler UTC sur la rotation terrestre', 'Un décalage d’heure d’été', 'Une erreur d’horloge atomique', 'Un fuseau maritime'], correct: 0, hint: 'UT1 vs UTC.', why: 'Elle compense les variations de rotation de la Terre.' },
  { cat: 'Prime Time · Table', level: 2, q: 'Quel condiment acidulé ou fruité équilibre classiquement un foie gras poêlé ?', a: ['Chutney de figue / compotée d’oignon', 'Raifort pur', 'Sauce soja claire', 'Vinaigre balsamique blanc seul'], correct: 0, hint: 'Contraste sucré-acide.', why: 'La douceur acidulée coupe la richesse lipidique.' },

  // ================= MANCHE 3 · LITTÉRATURE (RÉPONSE LIBRE · 10) =================
  { cat: 'Littérature', level: 2, type: 'open', q: 'Quel écrivain français a écrit « Les Misérables » et « Notre-Dame de Paris » ?', answer: 'Victor Hugo', accept: ['hugo'], hint: 'XIXe siècle.', why: 'Monument de la littérature française (1862 pour Les Misérables).' },
  { cat: 'Littérature', level: 3, type: 'open', q: 'Quel auteur a imaginé le personnage d’Edmond Dantès dans « Le Comte de Monte-Cristo » ?', answer: 'Alexandre Dumas', accept: ['dumas'], hint: 'Publié en feuilleton en 1844-1846.', why: 'Alexandre Dumas signe l’un des grands romans d’aventure.' },
  { cat: 'Littérature', level: 3, type: 'open', q: 'Quel roman de George Orwell met en scène Big Brother et la novlangue ?', answer: '1984', accept: ['mille neuf cent quatre-vingt-quatre', 'nineteen eighty-four'], hint: 'Paru en 1949.', why: 'Roman dystopique majeur du XXe siècle.' },
  { cat: 'Littérature', level: 2, type: 'open', q: 'Quel auteur britannique a créé Sherlock Holmes ?', answer: 'Arthur Conan Doyle', accept: ['conan doyle', 'doyle'], hint: 'Baker Street.', why: 'Première apparition en 1887 dans Une étude en rouge.' },
  { cat: 'Littérature', level: 3, type: 'open', q: 'Quel écrivain colombien a publié « Cent Ans de solitude » (1967) ?', answer: 'Gabriel García Márquez', accept: ['garcia marquez', 'marquez'], hint: 'Macondo.', why: 'Chef-d’œuvre du réalisme magique.' },
  { cat: 'Littérature', level: 3, type: 'open', q: 'Quel roman d’Albert Camus s’ouvre sur « Aujourd’hui, maman est morte » ?', answer: 'L’Étranger', accept: ['letranger', 'l etranger'], hint: '1942.', why: 'Meursault est le narrateur de ce roman.' },
  { cat: 'Littérature', level: 2, type: 'open', q: 'Quel auteur a écrit « Orgueil et Préjugés » ?', answer: 'Jane Austen', accept: ['austen'], hint: 'Régence anglaise.', why: 'Roman paru en 1813.' },
  { cat: 'Littérature', level: 3, type: 'open', q: 'Quel écrivain russe a signé « Crime et Châtiment » ?', answer: 'Fiodor Dostoïevski', accept: ['dostoievski', 'dostoevsky'], hint: 'Saint-Pétersbourg.', why: 'Publié en 1866.' },
  { cat: 'Littérature', level: 3, type: 'open', q: 'Quel poète français est l’auteur des « Fleurs du mal » ?', answer: 'Charles Baudelaire', accept: ['baudelaire'], hint: '1857.', why: 'Recueil majeur de la poésie moderne.' },
  { cat: 'Littérature', level: 2, type: 'open', q: 'Quel auteur a écrit « Le Petit Prince » ?', answer: 'Antoine de Saint-Exupéry', accept: ['saint exupery', 'saint-exupery'], hint: '1943.', why: 'Conte philosophique traduit dans le monde entier.' },

  // ================= MANCHE 4 · GÉO, HISTOIRE & SCIENCE (10) =================
  { cat: 'Géographie', level: 3, q: 'Quel pays possède le plus grand nombre de fuseaux horaires (en incluant ses territoires) ?', a: ['France', 'Russie', 'États-Unis', 'Royaume-Uni'], correct: 0, hint: 'Outre-mer.', why: 'Avec ses territoires d’outre-mer, la France couvre 12 fuseaux horaires.' },
  { cat: 'Géographie', level: 3, q: 'Quel détroit sépare l’Asie de l’Amérique du Nord ?', a: ['Détroit de Béring', 'Détroit d’Ormuz', 'Détroit de Malacca', 'Détroit de Magellan'], correct: 0, hint: 'Mer de Béring / mer des Tchouktches.', why: 'Le détroit de Béring relie l’océan Pacifique et l’océan Arctique.' },
  { cat: 'Histoire', level: 3, q: 'En quelle année a été signée la paix de Westphalie, mettant fin à la guerre de Trente Ans ?', a: ['1648', '1618', '1659', '1713'], correct: 0, hint: 'Milieu du XVIIe siècle.', why: 'Traités de Münster et d’Osnabrück en 1648.' },
  { cat: 'Histoire', level: 3, q: 'Combien de jours ont été sautés en France lors du passage au calendrier grégorien en décembre 1582 ?', a: ['10 jours', '7 jours', '11 jours', '13 jours'], correct: 0, hint: 'Après le 9 décembre venait le 20.', why: 'Le lendemain du 9 décembre 1582 fut le 20 décembre.' },
  { cat: 'Histoire', level: 3, q: 'Quel traité a mis fin à la Première Guerre mondiale avec l’Allemagne en 1919 ?', a: ['Traité de Versailles', 'Traité de Saint-Germain', 'Traité de Brest-Litovsk', 'Traité de Sèvres'], correct: 0, hint: 'Galerie des Glaces.', why: 'Signé le 28 juin 1919.' },
  { cat: 'Science et vie', level: 3, q: 'Quel atome sert de référence historique à la définition de la seconde dans le SI ?', a: ['Césium-133', 'Rubidium-87', 'Hydrogène-1', 'Carbone-12'], correct: 0, hint: '9 192 631 770 périodes.', why: 'La transition hyperfine du césium-133 définit la seconde.' },
  { cat: 'Science et vie', level: 3, q: 'Quel organite cellulaire produit l’essentiel de l’ATP par respiration cellulaire ?', a: ['Mitochondrie', 'Appareil de Golgi', 'Lysosome', 'Réticulum lisse'], correct: 0, hint: 'Double membrane et ADN propre.', why: 'La mitochondrie assure la phosphorylation oxydative.' },
  { cat: 'Science et vie', level: 3, q: 'Quel phénomène explique la déviation apparente des vents et courants due à la rotation terrestre ?', a: ['Force de Coriolis', 'Effet Venturi', 'Diffusion de Rayleigh', 'Poussée d’Archimède'], correct: 0, hint: 'Déviation vers la droite dans l’hémisphère nord.', why: 'La force de Coriolis agit sur les masses en mouvement dans un référentiel tournant.' },
  { cat: 'Géographie', level: 3, q: 'Quelle capitale d’Amérique du Sud est la plus élevée en altitude ?', a: ['La Paz (siège du gouvernement)', 'Bogotá', 'Quito', 'Lima'], correct: 0, hint: 'Au-dessus de 3 600 m.', why: 'La Paz dépasse 3 600 m d’altitude (Sucre étant la capitale constitutionnelle).' },
  { cat: 'Science et vie', level: 3, q: 'Quel processus permet aux plantes de fixer le carbone atmosphérique via le cycle de Calvin ?', a: ['Photosynthèse', 'Transpiration stomatique', 'Chimiotrophie', 'Photopériodisme'], correct: 0, hint: 'Chloroplastes.', why: 'La phase sombre de la photosynthèse utilise le cycle de Calvin.' },

  // ================= MANCHE 5 · FINAL PRIME TIME 2026 (10 · ×2 rapide) =================
  { cat: 'Prime Time · Astro', level: 3, q: 'À quel moment la Terre est-elle au périhélie (plus proche du Soleil) ?', a: ['Début janvier', 'Début juillet', 'Fin septembre', 'Fin mars'], correct: 0, hint: 'En plein hiver boréal.', why: 'La Terre passe au périhélie début janvier (~147 millions de km).' },
  { cat: 'Prime Time · Géo', level: 3, q: 'Quel fleuve traverse le plus de pays en Europe ?', a: ['Danube', 'Rhin', 'Elbe', 'Loire'], correct: 0, hint: 'De la Forêt-Noire à la mer Noire.', why: 'Le Danube traverse ou borde une dizaine de pays.' },
  { cat: 'Prime Time · Histoire', level: 3, q: 'Quel empire a été dirigé par Soliman le Magnifique au XVIe siècle ?', a: ['Empire ottoman', 'Empire safavide', 'Empire moghol', 'Empire byzantin'], correct: 0, hint: 'Istanbul.', why: 'Règne de 1520 à 1566.' },
  { cat: 'Prime Time · Science', level: 3, q: 'Quelle enzyme déroule la double hélice d’ADN lors de la réplication ?', a: ['Hélicase', 'Ligase', 'Polymérase bêta', 'Transcriptase'], correct: 0, hint: 'Casse les liaisons hydrogène.', why: 'L’hélicase sépare les deux brins matriciels.' },
  { cat: 'Prime Time · Littérature', level: 3, q: 'Quel auteur a écrit « Voyage au bout de la nuit » (1932) ?', a: ['Louis-Ferdinand Céline', 'André Malraux', 'Jean Giono', 'Henri Barbusse'], correct: 0, hint: 'Prix Renaudot refusé/manqué.', why: 'Roman majeur de 1932.' },
  { cat: 'Prime Time · Estimation', level: 3, q: 'Quelle est la vitesse approximative de la lumière dans le vide ?', a: ['300 000 km/s', '150 000 km/s', '30 000 km/s', '1 080 km/h'], correct: 0, hint: 'Constante c.', why: 'Environ 299 792 km/s.' },
  { cat: 'Prime Time · Géo', level: 3, q: 'Quel désert est le plus vaste désert chaud du monde ?', a: ['Sahara', 'Gobi', 'Atacama', 'Kalahari'], correct: 0, hint: 'Afrique du Nord.', why: 'Plus de 9 millions de km².' },
  { cat: 'Prime Time · Histoire', level: 3, q: 'En quelle année a eu lieu la chute du mur de Berlin ?', a: ['1989', '1987', '1991', '1985'], correct: 0, hint: '9 novembre.', why: 'Ouverture des points de passage le 9 novembre 1989.' },
  { cat: 'Prime Time · Science', level: 3, q: 'Quel type de liaison chimique assure la complémentarité des bases azotées dans l’ADN ?', a: ['Liaisons hydrogène', 'Liaisons covalentes peptidiques', 'Liaisons ioniques fortes', 'Ponts disulfures'], correct: 0, hint: 'A=T (2) et G≡C (3).', why: 'Les liaisons hydrogène permettent l’appariement réversible des brins.' },
  { cat: 'Prime Time · Final', level: 3, q: 'Qu’est-ce que l’année sidérale par rapport à l’année tropique ?', a: ['La révolution complète par rapport aux étoiles fixes', 'L’intervalle entre deux solstices', 'Une année bissextile', 'Le cycle lunaire complet'], correct: 0, hint: 'Environ 20 minutes plus longue.', why: 'La précession des équinoxes crée cet écart.' }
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
  return { fifty: true, double: true, chrono: true };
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

    const q = room.questions[room.qIndex];
    const isOpen = q.type === 'open';

    // Pas de 50/50 ni de Chrono -10s sur les questions à réponse libre
    if (isOpen && (joker === 'fifty' || joker === 'chrono')) {
      socket.emit('joker:message', 'Ce joker est désactivé sur une question sans proposition.');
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
      socket.emit('joker:message', 'Points ×2 activés pour cette question.');
      pushJokerFeed(room, player.name, joker, 'question en cours');
    } else if (joker === 'chrono') {
      room.endsAt = Math.max(Date.now() + 3000, room.endsAt - 10000);
      clearTimers(room);
      room.qTimer = setTimeout(() => onQuestionTimeUp(room), Math.max(0, room.endsAt - Date.now()));
      io.to(room.code).emit('joker:message', `⚡ ${player.name} déclenche Chrono -10s !`);
      pushJokerFeed(room, player.name, joker, '-10 s sur le plateau');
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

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
  'Manche 1 · Animaux & Absurdités',
  'Manche 2 · Inventions & Histoire perchée',
  'Manche 3 · Pièges du cerveau & Sciences',
  'Manche 4 · Langage & Coïncidences',
  'Manche 5 · Finale Déjantée (×2 rapide)'
];

const QUESTIONS = [
  // Manche 1 · Animaux & Absurdités
  { cat: 'Animaux', level: 2,
    q: 'Quelle est la particularité la plus célèbre des crottes du wombat ?',
    a: ['Elles brillent dans le noir', 'Elles sont cubiques', 'Elles sentent la lavande', 'Elles rebondissent'], correct: 1,
    hint: 'Un fan de Tetris apprécierait.',
    why: 'Leur forme cubique évite qu’elles ne roulent et aide au marquage du territoire.' },
  { cat: 'Animaux', level: 3,
    q: 'Quel animal a des empreintes si proches des nôtres qu’elles ont déjà faussé des analyses ?',
    a: ['Le raton laveur', 'Le koala', 'La loutre', 'Le pigeon'], correct: 1,
    hint: 'Il vit dans les eucalyptus.',
    why: 'Les empreintes du koala ressemblent fortement aux empreintes humaines, même de près.' },
  { cat: 'Animaux', level: 2,
    q: 'Pourquoi les flamants roses tiennent-ils souvent sur une patte ?',
    a: ['Défi d’équilibre', 'Limiter la perte de chaleur', 'L’autre est en RTT', 'Capter le Wi-Fi'], correct: 1,
    hint: 'Question de thermostat.',
    why: 'Replier une patte réduit les déperditions thermiques.' },
  { cat: 'Animaux', level: 2,
    q: 'Quel oiseau est réputé pour reconnaître des visages humains ?',
    a: ['Le dindon', 'Le corbeau / la corneille', 'L’autruche', 'Le paon'], correct: 1,
    hint: 'Famille des corvidés.',
    why: 'Ils mémorisent les humains qui les nourrissent ou les dérangent.' },
  { cat: 'Animaux', level: 2,
    q: 'Quel mammifère marin peut dormir en gardant un œil ouvert ?',
    a: ['Le panda', 'Le dauphin', 'Le hérisson', 'Le koala'], correct: 1,
    hint: 'Sommeil hémisphérique.',
    why: 'Un hémisphère cérébral veille pendant que l’autre se repose.' },
  { cat: 'Animaux', level: 3,
    q: 'Que font les loutres de mer pour ne pas dériver pendant leur sieste ?',
    a: ['Elles s’ancrent au fond', 'Elles se tiennent la patte ou s’enroulent dans des algues', 'Elles dorment sur le ventre', 'Elles nagent à reculons'], correct: 1,
    hint: 'Duo de choc ou ceinture végétale.',
    why: 'Cela les maintient groupées dans le courant.' },
  { cat: 'Animaux', level: 2,
    q: 'Quel animal marin possède trois cœurs et du sang bleu ?',
    a: ['Le requin', 'La pieuvre', 'La méduse', 'L’hippocampe'], correct: 1,
    hint: 'Huit bras.',
    why: 'Son sang utilise l’hémocyanine (à base de cuivre) au lieu du fer.' },
  { cat: 'Animaux', level: 3,
    q: 'À quoi correspond vraiment le « rire » de la hyène ?',
    a: ['Une moquerie', 'Un signal social lié au stress ou à l’excitation', 'Un appel d’accouplement', 'Une imitation'], correct: 1,
    hint: 'Pas une blague.',
    why: 'Les vocalisations renseignent sur le statut et la tension du groupe.' },
  { cat: 'Animaux', level: 2,
    q: 'Quel mammifère pond des œufs ?',
    a: ['La chauve-souris', 'L’ornithorynque', 'Le castor', 'Le kangourou'], correct: 1,
    hint: 'Bec de canard.',
    why: 'C’est l’un des rares mammifères monotrèmes encore vivants.' },
  { cat: 'Animaux', level: 3,
    q: 'Pourquoi les chats ronronnent-ils parfois chez le vétérinaire ?',
    a: ['Pour se moquer', 'Mécanisme d’apaisement / auto-régulation', 'Réflexe digestif', 'Pour faire vibrer la table'], correct: 1,
    hint: 'Pas uniquement lié au plaisir.',
    why: 'Le ronronnement accompagne aussi la douleur, le stress ou la récupération.' },

  // Manche 2 · Inventions & Histoire perchée
  { cat: 'Inventions', level: 2,
    q: 'À l’origine, à quoi servait la pâte à modeler Play-Doh ?',
    a: ['Calfeutrer des fenêtres', 'Nettoyer le papier peint (suie)', 'Faire des moules', 'Polir l’argenterie'], correct: 1,
    hint: 'Chauffage au charbon.',
    why: 'Elle retirait la suie laissée par les poêles sur les murs.' },
  { cat: 'Histoire', level: 3,
    q: 'Quel pays a mené la fameuse « guerre des émeus » en 1932 ?',
    a: ['Nouvelle-Zélande', 'Australie', 'Canada', 'Afrique du Sud'], correct: 1,
    hint: 'Gros oiseaux incapables de voler.',
    why: 'Les autorités ont tenté de limiter les dégâts agricoles causés par les émeus.' },
  { cat: 'Pop culture', level: 2,
    q: 'D’où vient le surnom « spam » pour les messages indésirables ?',
    a: ['Un bug informatique', 'Un sketch des Monty Python', 'Une marque de timbre', 'Un code militaire'], correct: 1,
    hint: 'Boîte de conserve.',
    why: 'La répétition envahissante du mot dans le sketch a inspiré le terme.' },
  { cat: 'Inventions', level: 2,
    q: 'Quel objet de bureau est né d’une colle jugée « ratée » ?',
    a: ['Le trombone', 'Le Post-it', 'L’agrafeuse', 'Le surligneur'], correct: 1,
    hint: 'Se décolle sans trace.',
    why: 'L’adhésif repositionnable a trouvé son usage sur les notes.' },
  { cat: 'Société', level: 3,
    q: 'Qu’est-ce que le « syndrome de Paris » ?',
    a: ['Le prix du café', 'Un choc lié au décalage entre mythe touristique et réalité', 'La peur des parapluies', 'Le jet-lag du métro'], correct: 1,
    hint: 'Carte postale vs quotidien.',
    why: 'Une forte idéalisation peut rendre la confrontation au réel déstabilisante.' },
  { cat: 'Histoire', level: 3,
    q: 'En quelle décennie a été envoyé le premier SMS ?',
    a: ['Années 1970', 'Années 1990', 'Années 2000', 'Années 2010'], correct: 1,
    hint: '1992.',
    why: 'Le premier SMS a été envoyé en décembre 1992.' },
  { cat: 'Histoire', level: 3,
    q: 'Quel condiment a déjà été vendu comme remède au XIXe siècle ?',
    a: ['La moutarde', 'Le ketchup', 'Le vinaigre', 'Le curry'], correct: 1,
    hint: 'Tomate en flacon.',
    why: 'Des préparations à base de tomate ont été commercialisées avec des vertus supposées.' },
  { cat: 'Histoire', level: 3,
    q: 'Quelle épreuve figurait au programme des JO de 1900 à Paris ?',
    a: ['Curling sur herbe', 'Tir à la corde', 'Lancer de tong', 'Ping-pong en double'], correct: 1,
    hint: 'Travail d’équipe.',
    why: 'Le tir à la corde faisait partie des disciplines olympiques au début du XXe siècle.' },
  { cat: 'Histoire', level: 2,
    q: 'Quelle astuce a aidé à populariser la pomme de terre en France ?',
    a: ['L’interdire aux nobles', 'La faire garder par des soldats pour attiser la curiosité', 'La vendre en pharmacie', 'La peindre en rouge'], correct: 1,
    hint: 'Parmentier et mise en scène.',
    why: 'La surveillance apparente a piqué la curiosité des habitants.' },
  { cat: 'Design', level: 2,
    q: 'Pourquoi les boîtes à pizza sont-elles souvent carrées alors que la pizza est ronde ?',
    a: ['Moins de carton', 'Plus simples à fabriquer, plier et empiler', 'Aérer les angles', 'Tradition italienne'], correct: 1,
    hint: 'Logistique.',
    why: 'Le carré facilite la découpe à plat et le stockage.' },

  // Manche 3 · Pièges du cerveau & Sciences
  { cat: 'Sciences', level: 2,
    q: 'Si un glaçon fond dans un verre d’eau à ras bord, que se passe-t-il ?',
    a: ['Ça déborde toujours', 'Le niveau ne monte pas (en première approximation)', 'L’eau devient salée', 'Le verre rétrécit'], correct: 1,
    hint: 'Archimède.',
    why: 'L’eau fondue occupe le volume de la partie immergée.' },
  { cat: 'Botanique', level: 3,
    q: 'Quel fruit n’est PAS une baie en botanique, contrairement à la banane ?',
    a: ['La tomate', 'La fraise', 'Le kiwi', 'L’avocat'], correct: 1,
    hint: 'Akènes à l’extérieur.',
    why: 'La botanique classe la fraise à part des baies vraies.' },
  { cat: 'Sciences', level: 2,
    q: 'Pourquoi les oignons font-ils pleurer ?',
    a: ['Ils sont susceptibles', 'Composés soufrés irritants libérés à la coupe', 'Acidité du couteau', 'Humidité de l’air'], correct: 1,
    hint: 'Chimie de cuisine.',
    why: 'Les cellules libèrent des précurseurs qui irritent la cornée.' },
  { cat: 'Biologie', level: 2,
    q: 'Quel est l’intrus parmi ces espèces ?',
    a: ['Hippocampe', 'Étoile de mer', 'Raie', 'Anguille'], correct: 1,
    hint: 'Échinoderme.',
    why: 'L’étoile de mer n’est pas un poisson.' },
  { cat: 'Santé', level: 2,
    q: 'Quelle durée correspond en général à une sieste flash efficace ?',
    a: ['2 heures', '10 à 20 minutes', '45 minutes', '1 heure pile'], correct: 1,
    hint: 'Éviter l’inertie du sommeil profond.',
    why: 'Une sieste courte recharge l’attention sans lourdeur au réveil.' },
  { cat: 'Technique', level: 2,
    q: 'Quelle couleur ont le plus souvent les « boîtes noires » d’avion ?',
    a: ['Noir mat', 'Orange vif', 'Jaune fluo', 'Argenté'], correct: 1,
    hint: 'Visibilité après crash.',
    why: 'La teinte haute visibilité facilite la localisation.' },
  { cat: 'Géographie', level: 3,
    q: 'Quel continent ne compte aucun désert majeur ?',
    a: ['Asie', 'Europe', 'Amérique du Sud', 'Océanie'], correct: 1,
    hint: 'Climat majoritairement tempéré.',
    why: 'L’Europe n’a pas de grand désert au sens climatique.' },
  { cat: 'Physique', level: 3,
    q: 'Pourquoi le ciel paraît-il bleu en journée ?',
    a: ['Reflet de l’océan', 'Diffusion de Rayleigh plus forte sur les courtes longueurs d’onde', 'CO₂', 'Ozone'], correct: 1,
    hint: 'Optique atmosphérique.',
    why: 'La lumière bleue est davantage diffusée par l’atmosphère.' },
  { cat: 'Alimentation', level: 2,
    q: 'Quelle est la particularité du miel pur bien conservé ?',
    a: ['Il devient toxique', 'Il ne se périme pratiquement pas', 'Il tourne au vinaigre', 'Il perd tout sucre'], correct: 1,
    hint: 'Faible teneur en eau.',
    why: 'Son environnement défavorise la prolifération microbienne.' },
  { cat: 'Psychologie', level: 3,
    q: 'Qu’est-ce que l’effet Stroop ?',
    a: ['Une illusion d’optique', 'Le ralentissement quand le mot contredit sa couleur d’encre', 'Un biais de survie', 'Une amnésie éclair'], correct: 1,
    hint: 'Lire « ROUGE » écrit en bleu.',
    why: 'La lecture automatique entre en conflit avec la dénomination de couleur.' },

  // Manche 4 · Langage & Coïncidences
  { cat: 'Langage', level: 2,
    q: 'Qu’est-ce qu’un palindrome ?',
    a: ['Mot sans voyelle', 'Mot ou phrase lisible dans les deux sens', 'Anagramme', 'Faute d’accord'], correct: 1,
    hint: 'Kayak, radar.',
    why: 'La suite de lettres reste identique à l’endroit et à l’envers.' },
  { cat: 'Mémoire', level: 3,
    q: 'À quoi correspond l’effet Mandela ?',
    a: ['Bug de calculatrice', 'Faux souvenir collectif partagé', 'Illusion d’optique', 'Paradoxe temporel'], correct: 1,
    hint: 'Souvenir commun mais faux.',
    why: 'Plusieurs personnes se souviennent d’un détail qui ne s’est pas produit ainsi.' },
  { cat: 'Langage', level: 2,
    q: 'Que signifie « noyer le poisson » ?',
    a: ['Vider l’aquarium', 'Embrouiller un sujet pour éviter de répondre clairement', 'Oublier l’apéro', 'Pêcher trop tôt'], correct: 1,
    hint: 'Rhétorique.',
    why: 'On détourne l’attention de la question centrale.' },
  { cat: 'Psychologie', level: 2,
    q: 'Que désigne le « syndrome de l’imposteur » ?',
    a: ['Tricher à un jeu', 'Douter de sa légitimité malgré des preuves de réussite', 'Oublier son mot de passe', 'Jouer un rôle'], correct: 1,
    hint: 'Impression d’usurper sa place.',
    why: 'La personne attribue ses succès à la chance plutôt qu’à ses compétences.' },
  { cat: 'Langage', level: 3,
    q: 'Quel mot a été forgé pour se moquer de la peur des mots très longs ?',
    a: ['Logophobie', 'Hippopotomonstrosesquippedaliophobie', 'Lexicomanie', 'Bibliophrénie'], correct: 1,
    hint: 'Ironie maximale.',
    why: 'Un mot-valise humoristique volontairement démesuré.' },
  { cat: 'Langage', level: 2,
    q: 'Que signifie « avoir le compas dans l’œil » ?',
    a: ['Être bricoleur', 'Estimer juste distances et proportions à vue', 'Avoir bon goût', 'Être myope'], correct: 1,
    hint: 'Géométrie.',
    why: 'C’est la capacité à évaluer une mesure sans instrument.' },
  { cat: 'Langage', level: 3,
    q: 'Quel est le sens premier d’un « lapsus » ?',
    a: ['Oubli définitif', 'Glissement involontaire de parole ou d’écriture', 'Néologisme', 'Citation'], correct: 1,
    hint: 'Dire un mot pour un autre.',
    why: 'Le terme latin renvoie à une glissade ou une erreur.' },
  { cat: 'Langage', level: 3,
    q: 'D’où vient l’expression « poser un lapin » ?',
    a: ['Jeu de cartes', 'Argot du XIXe lié au fait de ne pas payer / honorer', 'Chasse ratée', 'Pari perdu'], correct: 1,
    hint: 'Rendez-vous manqué.',
    why: 'L’expression s’est fixée dans l’argot parisien au XIXe siècle.' },
  { cat: 'Culture', level: 3,
    q: 'Qu’est-ce qu’un « pangramme » ?',
    a: ['Phrase utilisant toutes les lettres de l’alphabet', 'Anagramme de prénom', 'Mot à double sens', 'Suite de chiffres'], correct: 0,
    hint: 'Phrases de test de police.',
    why: 'Il sert notamment à vérifier l’affichage typographique.' },
  { cat: 'Culture', level: 3,
    q: 'Quel phénomène explique qu’on voie des visages dans des prises électriques ou des nuages ?',
    a: ['Paréidolie', 'Synesthésie', 'Astigmatisme', 'Déjà-vu'], correct: 0,
    hint: 'Détection de motifs familiers.',
    why: 'Le cerveau cherche spontanément des visages dans des formes ambiguës.' },

  // Manche 5 · Finale Déjantée (×2 rapide)
  { cat: 'Botanique', level: 3,
    q: 'Les tournesols adultes suivent-ils toujours le Soleil d’est en ouest ?',
    a: ['Oui, toute leur vie', 'Non, surtout jeunes ; matures, ils restent tournés vers l’est', 'Seulement la nuit', 'Sous la pluie'], correct: 1,
    hint: 'Héliotropisme.',
    why: 'La croissance différentielle ralentit à maturité.' },
  { cat: 'Géographie', level: 3,
    q: 'L’Everest est-il le point le plus éloigné du centre de la Terre ?',
    a: ['Oui', 'Non, le Chimborazo profite du renflement équatorial', 'Oui, de 5 km', 'Non, le K2'], correct: 1,
    hint: 'Forme de la Terre.',
    why: 'Le renflement à l’équateur éloigne davantage le sommet du Chimborazo.' },
  { cat: 'Physique', level: 2,
    q: 'Les bananes sont-elles légèrement radioactives ?',
    a: ['Oui, dangereuses', 'Très légèrement (potassium-40 naturel, sans danger)', 'Jamais', 'Uniquement bio'], correct: 1,
    hint: 'Radioactivité naturelle.',
    why: 'Le potassium naturel contient une infime part d’isotope radioactif.' },
  { cat: 'Physique', level: 2,
    q: 'Peut-on entendre des sons dans le vide spatial ?',
    a: ['Oui, comme un vent', 'Non, il manque un milieu matériel pour propager l’onde', 'Oui, près du Soleil', 'En tendant l’oreille'], correct: 1,
    hint: 'Acoustique.',
    why: 'Le son a besoin d’un support (air, eau, métal) pour se déplacer.' },
  { cat: 'Biologie', level: 3,
    q: 'Les escargots ont-ils des « dents » ?',
    a: ['Non', 'Oui, des milliers de minuscules denticules sur leur radula', 'Deux canines', 'Seulement l’hiver'], correct: 1,
    hint: 'Langue râpeuse.',
    why: 'La radula râpe la nourriture végétale.' },
  { cat: 'Physique', level: 3,
    q: 'L’eau chaude gèle-t-elle toujours plus vite que l’eau froide ?',
    a: ['Oui, loi universelle', 'Non, l’effet Mpemba n’est ni constant ni garanti', 'Jamais', 'Seulement salée'], correct: 1,
    hint: 'Thermodynamique.',
    why: 'Les conditions initiales et l’environnement jouent un rôle décisif.' },
  { cat: 'Biologie', level: 2,
    q: 'Les caméléons changent-ils de couleur uniquement pour se camoufler ?',
    a: ['Oui', 'Non, surtout pour l’humeur, la température et la communication', 'Pour faire peur', 'Pour dormir'], correct: 1,
    hint: 'Signal social.',
    why: 'Leur teinte reflète d’abord leur état physiologique et émotionnel.' },
  { cat: 'Histoire', level: 2,
    q: 'La Grande Muraille de Chine est-elle visible à l’œil nu depuis la Lune ?',
    a: ['Oui', 'Non, c’est un mythe', 'Avec des jumelles', 'Seulement l’hiver'], correct: 1,
    hint: 'Question d’échelle.',
    why: 'Sa largeur reste trop faible par rapport à la distance.' },
  { cat: 'Biologie', level: 2,
    q: 'Les chauves-souris sont-elles aveugles ?',
    a: ['Oui', 'Non, elles voient, en plus de l’écholocalisation', 'Uniquement le jour', 'Daltoniennes'], correct: 1,
    hint: 'Idée reçue.',
    why: 'La vision existe chez toutes les espèces, même si l’acuité varie.' },
  { cat: 'Histoire', level: 3,
    q: 'Existait-il un zéro dédié dans la numération romaine classique ?',
    a: ['Oui, le Z', 'Non, pas de symbole dédié dans le système classique', 'Oui, le O', 'Oui, un point'], correct: 1,
    hint: 'Chiffres romains.',
    why: 'Le système romain classique n’utilisait pas de zéro positionnel.' }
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
  const basePoints = q.level === 3 ? 2 : 1;
  const rows = [];

  let fastestWinnerId = null;
  if (q.roundIndex === 4) {
    let bestTime = Infinity;
    for (const p of room.players.values()) {
      const ans = room.answers.get(p.id);
      if (ans && ans.choice === q.correct && ans.at < bestTime) {
        bestTime = ans.at;
        fastestWinnerId = p.id;
      }
    }
  }

  for (const p of room.players.values()) {
    const ans = room.answers.get(p.id);
    const correct = ans && ans.choice === q.correct;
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

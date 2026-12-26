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
  'Manche 1 · Anatomie & Physiologie',
  'Manche 2 · Nutrition & Métabolisme',
  'Manche 3 · Microbiologie & Immunité',
  'Manche 4 · Prévention & Urgences',
  'Manche 5 · Grande Finale Santé (×2 rapide)'
];

const QUESTIONS = [
  // ANATOMIE & PHYSIOLOGIE (10)
  { cat: 'Anatomie', level: 2,
    q: 'Quelle cavité du cœur propulse le sang oxygéné dans l’aorte ?',
    a: ['L’oreillette droite', 'Le ventricule gauche', 'Le ventricule droit', 'L’oreillette gauche'], correct: 1,
    hint: 'C’est la chambre la plus musclée du cœur.',
    why: 'Le ventricule gauche envoie le sang riche en dioxygène dans la grande circulation via l’aorte.' },
  { cat: 'Anatomie', level: 2,
    q: 'Quel organe produit la bile, stockée ensuite dans la vésicule biliaire ?',
    a: ['Le pancréas', 'Le foie', 'La rate', 'L’estomac'], correct: 1,
    hint: 'La plus volumineuse glande de l’organisme.',
    why: 'Le foie synthétise la bile, qui aide à l’émulsion des lipides dans l’intestin.' },
  { cat: 'Physiologie', level: 3,
    q: 'Quelle hormone pancréatique fait baisser la glycémie en favorisant l’entrée du glucose dans les cellules ?',
    a: ['Le glucagon', 'L’insuline', 'Le cortisol', 'L’adrénaline'], correct: 1,
    hint: 'Son déficit est central dans le diabète de type 1.',
    why: 'L’insuline est l’hormone hypoglycémiante principale ; le glucagon a l’effet inverse.' },
  { cat: 'Anatomie', level: 2,
    q: 'Quel os forme la mâchoire inférieure mobile ?',
    a: ['Le maxillaire', 'La mandibule', 'Le zygomatique', 'L’ethmoïde'], correct: 1,
    hint: 'Le seul os mobile du massif facial.',
    why: 'La mandibule s’articule avec l’os temporal pour la mastication et la parole.' },
  { cat: 'Physiologie', level: 3,
    q: 'Quelle structure du rein constitue l’unité fonctionnelle de filtration ?',
    a: ['L’alvéole', 'Le néphron', 'Le sarcomère', 'L’axone'], correct: 1,
    hint: 'On en compte environ un million par rein.',
    why: 'Chaque néphron filtre le sang et réabsorbe ou sécrète des substances pour former l’urine.' },
  { cat: 'Anatomie', level: 3,
    q: 'Quel nerf crânien (Xe paire) joue un rôle majeur dans le système parasympathique thoraco-abdominal ?',
    a: ['Le nerf trijumeau', 'Le nerf vague', 'Le nerf facial', 'Le nerf optique'], correct: 1,
    hint: 'Aussi appelé nerf pneumogastrique.',
    why: 'Le nerf vague ralentit notamment la fréquence cardiaque et stimule la digestion.' },
  { cat: 'Physiologie', level: 2,
    q: 'Quelle protéine des globules rouges transporte le dioxygène ?',
    a: ['L’albumine', 'L’hémoglobine', 'La kératine', 'La myosine'], correct: 1,
    hint: 'Elle contient du fer.',
    why: 'L’hémoglobine fixe l’O₂ dans les poumons et le libère dans les tissus.' },
  { cat: 'Anatomie', level: 3,
    q: 'Quelle membrane enveloppe directement les poumons (feuillet viscéral) et la paroi thoracique ?',
    a: ['Le péricarde', 'La plèvre', 'Le péritoine', 'La dure-mère'], correct: 1,
    hint: 'Un épanchement liquidien s’y appelle pleurésie.',
    why: 'La plèvre limite les frottements respiratoires et maintient le couplage mécanique.' },
  { cat: 'Physiologie', level: 3,
    q: 'Quelle zone du cerveau régule prioritairement la température corporelle, la faim et la soif ?',
    a: ['Le cervelet', 'L’hypothalamus', 'Le lobe occipital', 'Le bulbe rachidien'], correct: 1,
    hint: 'À la base du cerveau, au-dessus de l’hypophyse.',
    why: 'L’hypothalamus coordonne l’homéostasie thermique, énergétique et hydrique.' },
  { cat: 'Anatomie', level: 2,
    q: 'Quel est le tendon le plus volumineux et résistant du corps humain ?',
    a: ['Le tendon rotulien', 'Le tendon d’Achille', 'Le tendon bicipital', 'Le tendon quadricipital'], correct: 1,
    hint: 'Il relie les muscles du mollet au calcanéus.',
    why: 'Le tendon calcanéen (d’Achille) transmet la force de propulsion de la marche et de la course.' },

  // NUTRITION & MÉTABOLISME (10)
  { cat: 'Nutrition', level: 2,
    q: 'Quelle vitamine est synthétisée dans la peau sous l’effet des UVB ?',
    a: ['Vitamine A', 'Vitamine D', 'Vitamine E', 'Vitamine K'], correct: 1,
    hint: 'Essentielle au métabolisme calcique et osseux.',
    why: 'Les UVB déclenchent la synthèse cutanée de vitamine D3.' },
  { cat: 'Nutrition', level: 3,
    q: 'Quelle vitamine est indispensable à la synthèse de nombreux facteurs de coagulation hépatiques ?',
    a: ['Vitamine B12', 'Vitamine K', 'Vitamine C', 'Vitamine B9'], correct: 1,
    hint: 'Présente dans les légumes verts à feuilles.',
    why: 'La vitamine K est requise pour la gamma-carboxylation des facteurs II, VII, IX et X.' },
  { cat: 'Nutrition', level: 2,
    q: 'Quel type de fibres alimentaires est particulièrement fermenté par le microbiote colique ?',
    a: ['Les fibres insolubles pures', 'Les fibres solubles / prébiotiques', 'La cellulose lignifiée', 'Le glycogène'], correct: 1,
    hint: 'Elles produisent des acides gras à chaîne courte.',
    why: 'Les fibres fermentescibles nourrissent les bactéries commensales et soutiennent la barrière intestinale.' },
  { cat: 'Nutrition', level: 3,
    q: 'Quel oligo-élément est un cofacteur clé des hormones thyroïdiennes ?',
    a: ['Le zinc', 'L’iode', 'Le cuivre', 'Le chrome'], correct: 1,
    hint: 'Sa carence peut entraîner un goitre.',
    why: 'La thyroïde incorpore l’iode pour fabriquer T3 et T4.' },
  { cat: 'Métabolisme', level: 3,
    q: 'Comment appelle-t-on la forme de stockage du glucose dans le foie et les muscles ?',
    a: ['L’amidon', 'Le glycogène', 'Le lactate', 'Le pyruvate'], correct: 1,
    hint: 'Un polymère ramifié de glucose.',
    why: 'Le glycogène hépatique maintient la glycémie entre les repas ; le glycogène musculaire sert à l’effort.' },
  { cat: 'Nutrition', level: 2,
    q: 'Quel acide gras appartient à la famille des oméga-3 et se trouve surtout dans les poissons gras ?',
    a: ['Acide linoléique', 'EPA / DHA', 'Acide oléique', 'Acide palmitique'], correct: 1,
    hint: 'Deux sigles à trois lettres.',
    why: 'L’EPA et le DHA sont des oméga-3 à chaîne longue d’origine marine.' },
  { cat: 'Métabolisme', level: 3,
    q: 'Quelle carence vitaminique historique provoque le scorbut ?',
    a: ['Vitamine B1', 'Vitamine C', 'Vitamine B3', 'Vitamine D'], correct: 1,
    hint: 'Affecte la synthèse du collagène.',
    why: 'Le déficit sévère en vitamine C (acide ascorbique) fragilise les tissus conjonctifs et les gencives.' },
  { cat: 'Nutrition', level: 2,
    q: 'Quel est l’intérêt principal de limiter les acides gras trans industriels ?',
    a: ['Éviter l’hypoglycémie', 'Réduire le risque cardiovasculaire', 'Augmenter la masse osseuse', 'Améliorer la vision nocturne'], correct: 1,
    hint: 'Ils dégradent le profil lipidique sanguin.',
    why: 'Les acides gras trans font monter le LDL-cholestérol et baissent le HDL.' },
  { cat: 'Métabolisme', level: 3,
    q: 'Quel paramètre biologique reflète la glycémie moyenne sur environ 2 à 3 mois ?',
    a: ['La glycémie à jeun', 'L’hémoglobine glyquée (HbA1c)', 'Le peptide C', 'La fructosamine'], correct: 1,
    hint: 'Exprimée en pourcentage.',
    why: 'L’HbA1c mesure la glycation de l’hémoglobine, proportionnelle à l’exposition moyenne au glucose.' },
  { cat: 'Nutrition', level: 2,
    q: 'Quelle boisson ne doit pas être considérée comme un équivalent de l’eau pour l’hydratation quotidienne ?',
    a: ['Une tisane sans sucre', 'L’alcool', 'L’eau pétillante nature', 'Un bouillon clair peu salé'], correct: 1,
    hint: 'Effet diurétique et impact métabolique/hépatique.',
    why: 'L’alcool n’hydrate pas efficacement et comporte des risques sanitaires dès faibles doses.' },

  // MICROBIOLOGIE, IMMUNITÉ & MALADIES (10)
  { cat: 'Immunologie', level: 2,
    q: 'Quel type de globule blanc produit principalement les anticorps ?',
    a: ['Les neutrophiles', 'Les lymphocytes B (plasmocytes)', 'Les monocytes', 'Les éosinophiles'], correct: 1,
    hint: 'Immunité adaptative humorale.',
    why: 'Activés, les lymphocytes B se différencient en plasmocytes sécréteurs d’immunoglobulines.' },
  { cat: 'Microbiologie', level: 2,
    q: 'Contre quel type d’agent infectieux les antibiotiques sont-ils inefficaces ?',
    a: ['Les bactéries', 'Les virus', 'Certaines infections bactériennes cutanées', 'Les pneumonies bactériennes'], correct: 1,
    hint: 'Exemple : la grippe saisonnière.',
    why: 'Les antibiotiques ciblent des structures ou fonctions bactériennes, pas la réplication virale.' },
  { cat: 'Immunologie', level: 3,
    q: 'Quel phénomène décrit la perte d’efficacité d’un antibiotique face à une souche bactérienne ?',
    a: ['L’anaphylaxie', 'L’antibiorésistance', 'La phagocytose', 'L’opsonisation'], correct: 1,
    hint: 'Un enjeu majeur de santé mondiale.',
    why: 'La sélection naturelle favorise les bactéries dotées de mécanismes de résistance (mutations, plasmides).' },
  { cat: 'Maladies', level: 2,
    q: 'Quel examen de référence permet de confirmer une tuberculose pulmonaire active ?',
    a: ['Un électrocardiogramme', 'L’examen microbiologique des crachats (BAAR / culture / PCR)', 'Une échographie abdominale', 'Un dosage de ferritine'], correct: 1,
    hint: 'Recherche de Mycobacterium tuberculosis.',
    why: 'L’analyse des expectorations (PCR moléculaire et culture) confirme le bacille et sa sensibilité.' },
  { cat: 'Immunologie', level: 3,
    q: 'Qu’est-ce qu’une réaction anaphylactique ?',
    a: ['Une infection virale lente', 'Une réaction allergique systémique sévère et rapide', 'Une carence en fer', 'Une maladie auto-immune chronique'], correct: 1,
    hint: 'L’adrénaline est le traitement d’urgence.',
    why: 'Elle provoque vasodilatation, chute tensionnelle et détresse respiratoire potentiellement mortelle.' },
  { cat: 'Maladies', level: 3,
    q: 'Quelle maladie neurodégénérative se caractérise par la perte de neurones dopaminergiques de la substance noire ?',
    a: ['La sclérose en plaques', 'La maladie de Parkinson', 'La maladie de Huntington', 'La myasthénie'], correct: 1,
    hint: 'Tremblement de repos, bradykinésie, rigidité.',
    why: 'La dégénérescence dopaminergique nigro-striée explique les symptômes moteurs cardinaux.' },
  { cat: 'Microbiologie', level: 2,
    q: 'Quel vecteur transmet principalement le paludisme ?',
    a: ['La tique Ixodes', 'Le moustique anophèle femelle', 'La mouche tsé-tsé', 'La puce'], correct: 1,
    hint: 'Transmet des parasites du genre Plasmodium.',
    why: 'Seule la femelle anophèle pique et transmet les sporozoïtes de Plasmodium.' },
  { cat: 'Maladies', level: 3,
    q: 'Quel est le principal facteur de risque modifiable de BPCO (bronchopneumopathie chronique obstructive) ?',
    a: ['La myopie', 'Le tabagisme', 'L’intolérance au lactose', 'Le manque de calcium'], correct: 1,
    hint: 'Actif ou passif, sur le long terme.',
    why: 'Le tabac est la cause majeure d’obstruction bronchique irréversible et d’emphysème.' },
  { cat: 'Immunologie', level: 2,
    q: 'Quel est l’objectif principal de l’immunité collective (immunité de groupe) ?',
    a: ['Supprimer les anticorps', 'Freiner la circulation d’un pathogène y compris chez les personnes vulnérables', 'Remplacer l’hygiène des mains', 'Éviter tout suivi médical'], correct: 1,
    hint: 'Effet bouclier d’une population protégée.',
    why: 'Moins d’hôtes réceptifs réduit le taux de reproduction effectif d’un agent infectieux.' },
  { cat: 'Maladies', level: 3,
    q: 'Quelle complication aiguë grave redoute-t-on en cas d’AVC ischémique non pris en charge ?',
    a: ['Une carie dentaire', 'L’extension de l’ischémie cérébrale et l’œdème', 'Une fracture du fémur', 'Une otite externe'], correct: 1,
    hint: '« Le temps, c’est du cerveau. »',
    why: 'Chaque minute sans reperfusion entraîne la mort de neurones et des séquelles durables.' },

  // PRÉVENTION, PREMIERS SECOURS & SANTÉ PUBLIQUE (10)
  { cat: 'Prévention', level: 2,
    q: 'Quel numéro d’urgence européen fonctionne dans tous les États membres de l’UE ?',
    a: ['112', '114', '115', '118'], correct: 0,
    hint: 'Trois chiffres, gratuit depuis un mobile.',
    why: 'Le 112 est le numéro d’urgence européen unique.' },
  { cat: 'Premiers secours', level: 2,
    q: 'Face à une personne inconsciente qui respire normalement, quelle position privilégie-t-on en attendant les secours ?',
    a: ['Assise tête en arrière', 'Position latérale de sécurité (PLS)', 'Allongée sur le ventre jambes levées', 'Debout appuyée'], correct: 1,
    hint: 'Protège les voies aériennes en cas de vomissement.',
    why: 'La PLS maintient la liberté des voies aériennes et facilite l’écoulement des liquides.' },
  { cat: 'Santé publique', level: 3,
    q: 'Que signifie l’indice R0 en épidémiologie ?',
    a: ['Le taux de létalité hospitalière', 'Le nombre moyen de cas secondaires générés par un cas dans une population naïve', 'La durée d’incubation moyenne', 'Le coût d’un vaccin'], correct: 1,
    hint: 'S’il est inférieur à 1, l’épidémie tend à décroître.',
    why: 'R0 mesure le potentiel de transmission initial d’un agent infectieux.' },
  { cat: 'Prévention', level: 2,
    q: 'Quel geste a l’impact le plus rapide et prouvé sur la prévention des infections manuportées ?',
    a: ['Prendre des vitamines', 'L’hygiène des mains (lavage ou SHA)', 'Porter des lunettes', 'Boire du café'], correct: 1,
    hint: 'Friction hydro-alcoolique ou eau + savon.',
    why: 'La friction hydro-alcoolique ou le lavage soigneux réduit drastiquement la charge microbienne.' },
  { cat: 'Santé publique', level: 3,
    q: 'En dépistage organisé, qu’est-ce qu’un « faux positif » ?',
    a: ['Un test négatif chez un malade', 'Un test positif alors que la personne n’a pas la maladie', 'Un test périmé', 'Un refus de dépistage'], correct: 1,
    hint: 'Nécessite souvent un examen de confirmation.',
    why: 'Un faux positif déclenche des examens complémentaires et de l’anxiété, d’où l’importance de la spécificité.' },
  { cat: 'Prévention', level: 3,
    q: 'Quelle mesure protège le mieux contre le mélanome cutané en complément de l’ombre et des vêtements ?',
    a: ['Une crème solaire d’indice faible', 'Éviter les coups de soleil et l’exposition aux heures de fort UV', 'Appliquer de l’huile végétale', 'Se bronzer en cabine'], correct: 1,
    hint: 'Les UV artificiels sont cancérogènes.',
    why: 'La prévention des UV intenses (notamment dans l’enfance) reste le levier principal.' },
  { cat: 'Premiers secours', level: 3,
    q: 'Lors d’un arrêt cardiaque chez l’adulte, quel geste prioritaire débute la chaîne de survie après l’alerte ?',
    a: ['Donner à boire', 'Les compressions thoraciques (massage cardiaque)', 'Appliquer du froid', 'Relever les jambes'], correct: 1,
    hint: 'Souvent couplé à l’utilisation d’un défibrillateur (DAE).',
    why: 'Le massage cardiaque maintient un débit minimal vers le cerveau et le cœur jusqu’au choc.' },
  { cat: 'Santé publique', level: 2,
    q: 'Quel vaccin est recommandé chaque année pour limiter les formes graves chez les publics à risque ?',
    a: ['Le BCG', 'Le vaccin contre la grippe saisonnière', 'Le vaccin contre la rage', 'Le vaccin contre la fièvre jaune'], correct: 1,
    hint: 'Les souches circulantes évoluent.',
    why: 'L’adaptation annuelle répond à la dérive antigénique des virus grippaux.' },
  { cat: 'Prévention', level: 2,
    q: 'Quel repère simple aide à repérer un AVC (acronyme FAST en médecine d’urgence) ?',
    a: ['Fièvre, toux, courbatures', 'Face (visage), Arm (bras), Speech (parole), Time', 'Douleur abdominale et nausées', 'Vision floue uniquement la nuit'], correct: 1,
    hint: 'Signes neurologiques focaux d’apparition brutale.',
    why: 'FAST permet une reconnaissance rapide et un appel immédiat aux secours.' },
  { cat: 'Santé publique', level: 3,
    q: 'Que mesure la « sensibilité » d’un test de dépistage ?',
    a: ['Sa capacité à détecter les vrais malades', 'Sa capacité à exclure les personnes saines', 'Son coût unitaire', 'Sa rapidité de rendu'], correct: 0,
    hint: 'Plus elle est haute, moins il y a de faux négatifs.',
    why: 'Sensibilité = vrais positifs / (vrais positifs + faux négatifs).' },

  // PHARMACOLOGIE, SOMMEIL & SANTÉ MENTALE (10)
  { cat: 'Pharmacologie', level: 2,
    q: 'Quel est le risque principal d’un surdosage en paracétamol ?',
    a: ['Une insuffisance rénale isolée', 'Une toxicité hépatique sévère (cytolyse)', 'Une surdité définitive', 'Une hypoglycémie'], correct: 1,
    hint: 'Concerne le foie ; attention aux associations cachées.',
    why: 'La saturation des voies de détoxification hépatique génère un métabolite toxique (NAPQI).' },
  { cat: 'Pharmacologie', level: 3,
    q: 'Qu’est-ce que l’effet de premier passage hépatique ?',
    a: ['L’élimination par la sueur', 'La métabolisation d’un médicament par le foie avant d’atteindre la circulation générale', 'L’allergie cutanée initiale', 'La résorption dentaire'], correct: 1,
    hint: 'Particulièrement marqué par voie orale.',
    why: 'Il réduit parfois fortement la biodisponibilité orale d’un principe actif.' },
  { cat: 'Sommeil', level: 2,
    q: 'Quelle hormone favorise l’endormissement en réponse à la baisse de luminosité ?',
    a: ['L’adrénaline', 'La mélatonine', 'La thyroxine', 'L’ocytocine'], correct: 1,
    hint: 'Sensible à la lumière bleue des écrans.',
    why: 'Sécrétée par la glande pinéale, la mélatonine synchronise l’horloge circadienne.' },
  { cat: 'Sommeil', level: 3,
    q: 'Pendant quelle phase du sommeil surviennent le plus souvent les rêves très vivaces et l’atonie musculaire ?',
    a: ['Le sommeil lent léger N1', 'Le sommeil paradoxal (REM)', 'L’éveil calme', 'Le stade N2'], correct: 1,
    hint: 'Rapid Eye Movement.',
    why: 'Le sommeil paradoxal combine forte activité corticale et paralysie motrice protectrice.' },
  { cat: 'Santé mentale', level: 2,
    q: 'Quel facteur améliore durablement la prise en charge d’un trouble anxieux ou dépressif modéré ?',
    a: ['L’isolement social', 'L’association adaptée d’une psychothérapie et, si indiqué, d’un suivi médical', 'L’automédication alcoolisée', 'La suppression totale du sommeil'], correct: 1,
    hint: 'Approche globale et graduée.',
    why: 'Les recommandations privilégient un accompagnement structuré (TCC, thérapies, suivi médical).' },
  { cat: 'Pharmacologie', level: 3,
    q: 'Pourquoi déconseille-t-on souvent le jus de pamplemousse avec certains médicaments ?',
    a: ['Il neutralise l’estomac', 'Il inhibe des enzymes (CYP3A4) et peut faire grimper le taux sanguin du médicament', 'Il provoque une carence en fer immédiate', 'Il empêche la déglutition'], correct: 1,
    hint: 'Interaction enzymatique intestinale/hépatique.',
    why: 'L’inhibition du CYP3A4 augmente l’exposition systémique et le risque d’effets indésirables.' },
  { cat: 'Sommeil', level: 2,
    q: 'Quelle habitude perturbe le plus l’architecture du sommeil en fin de journée ?',
    a: ['Une promenade de 20 minutes', 'La prise tardive de caféine ou d’alcool', 'Une chambre fraîche', 'Une heure de lever régulière'], correct: 1,
    hint: 'La caféine bloque les récepteurs de l’adénosine.',
    why: 'La caféine retarde l’endormissement ; l’alcool fragmente la seconde moitié de nuit.' },
  { cat: 'Santé mentale', level: 3,
    q: 'Quel mécanisme physiologique est activé lors d’un stress aigu ?',
    a: ['L’axe corticotrope (HPA) et le système sympathique', 'La coagulation plaquettaire seule', 'La sécrétion d’insuline maximale', 'La baisse du tonus musculaire'], correct: 0,
    hint: 'Libération d’adrénaline puis de cortisol.',
    why: 'L’organisme mobilise l’énergie via le système nerveux autonome et l’axe hypothalamo-hypophyso-surrénalien.' },
  { cat: 'Pharmacologie', level: 2,
    q: 'Que signifie « posologie » sur une ordonnance ?',
    a: ['La date de péremption du lot', 'La dose et le rythme d’administration d’un médicament', 'Le nom du laboratoire', 'Le prix remboursé'], correct: 1,
    hint: 'À respecter strictement.',
    why: 'Elle précise la quantité à prendre et la fréquence des prises.' },
  { cat: 'Santé mentale', level: 3,
    q: 'Quel est l’un des effets bénéfiques les mieux documentés de l’activité physique régulière sur la santé globale ?',
    a: ['Augmenter l’hypertension', 'Améliorer la régulation émotionnelle, le sommeil et le risque cardiométabolique', 'Réduire la densité osseuse', 'Remplacer les vaccinations'], correct: 1,
    hint: 'Effet à la fois somatique et psychique.',
    why: 'L’exercice régulier agit sur la plasticité cérébrale, l’inflammation de bas grade et la santé cardiovasculaire.' }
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
      if (q.roundIndex === 4 && p.id === fastestWinnerId) {
        points *= 2;
      }
      if (room.pendingDouble.has(p.id)) {
        points *= 2;
      }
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

  // Réservé exclusivement à l'animateur : les joueurs ne peuvent jamais passer de question.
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

  // Enregistrer une réponse n'avance JAMAIS la question : seul l'animateur passe à la suite.
  socket.on('answer:submit', ({ choice }) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.status !== 'playing' || room.answers.has(socket.id)) return;
    room.answers.set(socket.id, { choice, at: Date.now(), endsAt: room.endsAt });
    io.to(room.code).emit('room:update', publicRoom(room));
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

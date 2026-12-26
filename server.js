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
  'Manche 1 · Capitales & Frontières',
  'Manche 2 · Reliefs, Mers & Fleuves',
  'Manche 3 · Géographie de France & Europe',
  'Manche 4 · Grands Espaces & Climats',
  'Manche 5 · Grande Finale Géo (×2)'
];

const QUESTIONS = [
  // MANCHE 1 · Capitales & Frontières (1-10)
  { number: 1, roundIndex: 0, roundQuestion: 1, roundTitle: ROUNDS[0], cat: 'Capitales', level: 2,
    q: 'Quelle est la capitale officielle de la Nouvelle-Zélande ?',
    a: ['Auckland', 'Wellington', 'Christchurch', 'Hamilton'], correct: 1,
    hint: 'Elle se situe à l’extrémité sud de l’île du Nord, face au détroit de Cook.',
    why: 'Bien qu’Auckland soit la plus grande ville, Wellington est la capitale administrative.' },
  { number: 2, roundIndex: 0, roundQuestion: 2, roundTitle: ROUNDS[0], cat: 'Capitales', level: 2,
    q: 'Quelle est la capitale du Kazakhstan ?',
    a: ['Almaty', 'Astana', 'Tachkent', 'Bichkek'], correct: 1,
    hint: 'Elle a repris ce nom court après s’être appelée Noursoultan entre 2019 et 2022.',
    why: 'Astana est la capitale du Kazakhstan depuis 1997 (avec un changement de nom temporaire).' },
  { number: 3, roundIndex: 0, roundQuestion: 3, roundTitle: ROUNDS[0], cat: 'Frontières', level: 3,
    q: 'Quel pays partage une frontière terrestre avec la France en Amérique du Sud ?',
    a: ['Le Suriname', 'Le Brésil', 'Le Guyana', 'Le Venezuela'], correct: 1,
    hint: 'La Guyane française est bordée par deux pays : l’un à l’ouest, l’autre au sud et à l’est.',
    why: 'La Guyane partage une frontière de plus de 700 km avec le Brésil (et avec le Suriname).' },
  { number: 4, roundIndex: 0, roundQuestion: 4, roundTitle: ROUNDS[0], cat: 'Capitales', level: 2,
    q: 'Quelle est la capitale de l’Australie ?',
    a: ['Sydney', 'Melbourne', 'Canberra', 'Brisbane'], correct: 2,
    hint: 'Une ville planifiée à l’intérieur des terres, choisie pour départager deux rivales.',
    why: 'Canberra a été inaugurée comme capitale pour arbitrer la rivalité entre Sydney et Melbourne.' },
  { number: 5, roundIndex: 0, roundQuestion: 5, roundTitle: ROUNDS[0], cat: 'Frontières', level: 3,
    q: 'Combien de pays sont totalement enclavés à l’intérieur d’un seul autre État souverain ?',
    a: ['1', '2', '3', '5'], correct: 2,
    hint: 'Pensez à l’Afrique australe et au cœur de l’Italie.',
    why: 'Les trois enclaves complètes sont le Lesotho (dans l’Afrique du Sud), Saint-Marin et le Vatican (dans l’Italie).' },
  { number: 6, roundIndex: 0, roundQuestion: 6, roundTitle: ROUNDS[0], cat: 'Capitales', level: 2,
    q: 'Quelle est la capitale du Canada ?',
    a: ['Toronto', 'Vancouver', 'Montréal', 'Ottawa'], correct: 3,
    hint: 'Elle se trouve en Ontario, le long de la rivière des Outaouais.',
    why: 'Ottawa est la capitale fédérale du Canada.' },
  { number: 7, roundIndex: 0, roundQuestion: 7, roundTitle: ROUNDS[0], cat: 'Frontières', level: 3,
    q: 'Quel pays possède la plus longue frontière terrestre continue au monde ?',
    a: ['La Russie', 'Le Canada', 'La Chine', 'Le Brésil'], correct: 1,
    hint: 'Elle le relie à son voisin du sud sur près de 8 891 km.',
    why: 'La frontière entre le Canada et les États-Unis est la plus longue frontière terrestre continue.' },
  { number: 8, roundIndex: 0, roundQuestion: 8, roundTitle: ROUNDS[0], cat: 'Capitales', level: 3,
    q: 'Quelle est la capitale du Bhoutan ?',
    a: ['Katmandou', 'Thimphou', 'Paro', 'Dacca'], correct: 1,
    hint: 'Une capitale himalayenne perchée à plus de 2 300 mètres d’altitude.',
    why: 'Thimphou est la capitale du Bhoutan.' },
  { number: 9, roundIndex: 0, roundQuestion: 9, roundTitle: ROUNDS[0], cat: 'Frontières', level: 2,
    q: 'Quel État insulaire partage l’île d’Hispaniola avec Haïti ?',
    a: ['Porto Rico', 'La République dominicaine', 'La Jamaïque', 'Cuba'], correct: 1,
    hint: 'Il occupe la partie orientale de l’île.',
    why: 'La République dominicaine et Haïti se partagent l’île d’Hispaniola.' },
  { number: 10, roundIndex: 0, roundQuestion: 10, roundTitle: ROUNDS[0], cat: 'Capitales', level: 3,
    q: 'Quelle est la capitale de la Bolivie au sens constitutionnel (siège du pouvoir exécutif à La Paz) ?',
    a: ['Santa Cruz', 'Cochabamba', 'Sucre', 'Potosí'], correct: 2,
    hint: 'Son nom rend hommage à un héros de l’indépendance sud-américaine.',
    why: 'Sucre est la capitale constitutionnelle de la Bolivie, tandis que La Paz abrite le gouvernement.' },

  // MANCHE 2 · Reliefs, Mers & Fleuves (11-20)
  { number: 11, roundIndex: 1, roundQuestion: 1, roundTitle: ROUNDS[1], cat: 'Fleuves', level: 2,
    q: 'Quel fleuve traverse Le Caire ?',
    a: ['Le Tigre', 'L’Euphrate', 'Le Nil', 'Le Jourdain'], correct: 2,
    hint: 'Le plus long fleuve d’Afrique.',
    why: 'Le Nil irrigue l’Égypte et traverse Le Caire avant son delta.' },
  { number: 12, roundIndex: 1, roundQuestion: 2, roundTitle: ROUNDS[1], cat: 'Reliefs', level: 2,
    q: 'Quelle chaîne de montagnes sépare naturellement l’Europe de l’Asie en Russie ?',
    a: ['Le Caucase', 'L’Oural', 'Les Carpates', 'L’Altaï'], correct: 1,
    hint: 'Elle s’étire du nord au sud sur environ 2 500 km.',
    why: 'L’Oural constitue la limite géophysique classique entre Europe et Asie.' },
  { number: 13, roundIndex: 1, roundQuestion: 3, roundTitle: ROUNDS[1], cat: 'Mers & Lacs', level: 2,
    q: 'Quel lac est le plus profond de la planète ?',
    a: ['Le lac Tanganyika', 'Le lac Baïkal', 'Le lac Supérieur', 'Le lac Victoria'], correct: 1,
    hint: 'Il se situe en Sibérie méridionale.',
    why: 'Le lac Baïkal dépasse 1 600 m de profondeur et concentre environ 20 % de l’eau douce de surface non gelée.' },
  { number: 14, roundIndex: 1, roundQuestion: 4, roundTitle: ROUNDS[1], cat: 'Détroits', level: 2,
    q: 'Quel détroit sépare l’Asie de l’Amérique du Nord ?',
    a: ['Le détroit de Malacca', 'Le détroit de Béring', 'Le détroit d’Ormuz', 'Le détroit de Magellan'], correct: 1,
    hint: 'Il relie l’océan Arctique à la mer de Béring.',
    why: 'Le détroit de Béring sépare la Russie de l’Alaska.' },
  { number: 15, roundIndex: 1, roundQuestion: 5, roundTitle: ROUNDS[1], cat: 'Fleuves', level: 3,
    q: 'Quel fleuve européen traverse Vienne, Bratislava, Budapest et Belgrade ?',
    a: ['Le Rhin', 'L’Elbe', 'Le Danube', 'La Vistule'], correct: 2,
    hint: 'C’est le fleuve qui traverse le plus de pays au monde (10 États).',
    why: 'Le Danube relie l’Allemagne à la mer Noire en passant par ces quatre capitales.' },
  { number: 16, roundIndex: 1, roundQuestion: 6, roundTitle: ROUNDS[1], cat: 'Reliefs', level: 3,
    q: 'Dans quel pays se situe le mont Kilimandjaro ?',
    a: ['Le Kenya', 'La Tanzanie', 'L’Ouganda', 'L’Éthiopie'], correct: 1,
    hint: 'Son sommet Uhuru est le point culminant de l’Afrique.',
    why: 'Le Kilimandjaro se trouve au nord-est de la Tanzanie, près de la frontière kenyane.' },
  { number: 17, roundIndex: 1, roundQuestion: 7, roundTitle: ROUNDS[1], cat: 'Mers & Lacs', level: 3,
    q: 'Quelle mer intérieure est bordée par la Jordanie, Israël et la Cisjordanie ?',
    a: ['La mer Rouge', 'La mer Morte', 'La mer de Marmara', 'La mer d’Aral'], correct: 1,
    hint: 'C’est la dépression terrestre la plus basse du globe.',
    why: 'La mer Morte est un lac salé endoréique célèbre pour sa flottabilité.' },
  { number: 18, roundIndex: 1, roundQuestion: 8, roundTitle: ROUNDS[1], cat: 'Fleuves', level: 3,
    q: 'Quel est le plus long fleuve d’Amérique du Nord ?',
    a: ['Le Rio Grande', 'Le fleuve Yukon', 'Le système Mississippi–Missouri', 'Le Saint-Laurent'], correct: 2,
    hint: 'Son bassin draine une grande partie des plaines centrales des États-Unis.',
    why: 'L’ensemble Mississippi–Missouri dépasse 6 000 km de long.' },
  { number: 19, roundIndex: 1, roundQuestion: 9, roundTitle: ROUNDS[1], cat: 'Reliefs', level: 2,
    q: 'Quel plateau domine la majeure partie de l’Espagne ?',
    a: ['Le plateau du Deccan', 'La Meseta centrale', 'Le plateau d’Anatolie', 'Le Karst'], correct: 1,
    hint: 'Un mot espagnol qui signifie littéralement « petite table ».',
    why: 'La Meseta centrale occupe une grande partie de l’intérieur de la péninsule Ibérique.' },
  { number: 20, roundIndex: 1, roundQuestion: 10, roundTitle: ROUNDS[1], cat: 'Détroits', level: 3,
    q: 'Quel canal artificiel relie la mer Méditerranée à la mer Rouge ?',
    a: ['Le canal de Panama', 'Le canal de Suez', 'Le canal de Corinthe', 'Le canal Rhin-Main-Danube'], correct: 1,
    hint: 'Il traverse l’Égypte.',
    why: 'Le canal de Suez évite aux navires le contournement de l’Afrique.' },

  // MANCHE 3 · Géographie de France & Europe (21-30)
  { number: 21, roundIndex: 2, roundQuestion: 1, roundTitle: ROUNDS[2], cat: 'France', level: 2,
    q: 'Quel fleuve français se jette dans la Manche au Havre ?',
    a: ['La Loire', 'La Garonne', 'La Seine', 'Le Rhône'], correct: 2,
    hint: 'Il traverse Paris et Rouen.',
    why: 'La Seine forme un vaste estuaire en Normandie qui débouche au Havre.' },
  { number: 22, roundIndex: 2, roundQuestion: 2, roundTitle: ROUNDS[2], cat: 'Europe', level: 2,
    q: 'Quelle péninsule regroupe la Norvège et la Suède ?',
    a: ['La péninsule Ibérique', 'La péninsule scandinave', 'La péninsule des Balkans', 'La péninsule du Jutland'], correct: 1,
    hint: 'Elle s’étend au nord de la mer Baltique.',
    why: 'La péninsule scandinave comprend la Norvège et la Suède (et une partie du nord de la Finlande).' },
  { number: 23, roundIndex: 2, roundQuestion: 3, roundTitle: ROUNDS[2], cat: 'France', level: 3,
    q: 'Quel département français est le plus vaste en superficie ?',
    a: ['La Gironde', 'La Dordogne', 'La Guyane', 'L’Isère'], correct: 2,
    hint: 'C’est un territoire ultramarin plus grand que le Portugal.',
    why: 'La Guyane couvre environ 83 500 km², loin devant la Gironde dans l’Hexagone.' },
  { number: 24, roundIndex: 2, roundQuestion: 4, roundTitle: ROUNDS[2], cat: 'Europe', level: 2,
    q: 'Quelle mer borde les côtes de la Croatie, du Monténégro et de l’Albanie ?',
    a: ['La mer Égée', 'La mer Adriatique', 'La mer Tyrrhénienne', 'La mer Ionienne'], correct: 1,
    hint: 'Elle sépare l’Italie des Balkans.',
    why: 'La mer Adriatique est un bras de la Méditerranée.' },
  { number: 25, roundIndex: 2, roundQuestion: 5, roundTitle: ROUNDS[2], cat: 'France', level: 3,
    q: 'Quel massif sépare le bassin de la Loire du bassin du Rhône ?',
    a: ['Les Vosges', 'Le Massif central', 'Le Jura', 'Les Ardennes'], correct: 1,
    hint: 'Il abrite les monts d’Auvergne et les Cévennes.',
    why: 'Le Massif central forme une ligne de partage des eaux majeure en France.' },
  { number: 26, roundIndex: 2, roundQuestion: 6, roundTitle: ROUNDS[2], cat: 'Europe', level: 3,
    q: 'Quel pays européen compte le plus grand nombre d’îles ?',
    a: ['La Grèce', 'La Norvège', 'La Suède', 'L’Italie'], correct: 2,
    hint: 'Un pays nordique avec plus de 260 000 îles recensées.',
    why: 'La Suède détient le record mondial d’îles recensées (devant la Norvège et la Finlande).' },
  { number: 27, roundIndex: 2, roundQuestion: 7, roundTitle: ROUNDS[2], cat: 'France', level: 2,
    q: 'Dans quel archipel ultramarin se trouve l’île de Grande-Terre reliée à Basse-Terre ?',
    a: ['La Martinique', 'La Guadeloupe', 'La Réunion', 'Mayotte'], correct: 1,
    hint: 'Sa forme évoque un papillon.',
    why: 'Grande-Terre et Basse-Terre forment les deux îles principales de la Guadeloupe.' },
  { number: 28, roundIndex: 2, roundQuestion: 8, roundTitle: ROUNDS[2], cat: 'Europe', level: 3,
    q: 'Quel col alpin relie la France à l’Italie entre Modane et Bardonecchia par un célèbre tunnel ?',
    a: ['Le col du Brenner', 'Le col du Fréjus', 'Le col du Simplon', 'Le col du Grand-Saint-Bernard'], correct: 1,
    hint: 'Il est situé en Savoie / Piémont.',
    why: 'Le tunnel routier et ferroviaire du Fréjus est l’un des grands axes franco-italiens.' },
  { number: 29, roundIndex: 2, roundQuestion: 9, roundTitle: ROUNDS[2], cat: 'France', level: 3,
    q: 'Quel fleuve français prend sa source sur le plateau de Langres et se jette dans l’Atlantique ?',
    a: ['La Charente', 'La Loire', 'La Vilaine', 'La Seine'], correct: 3,
    hint: 'Il arrose Troyes, Paris et Rouen.',
    why: 'La Seine naît sur le plateau de Langres (Côte-d’Or) et rejoint la Manche.' },
  { number: 30, roundIndex: 2, roundQuestion: 10, roundTitle: ROUNDS[2], cat: 'Europe', level: 2,
    q: 'Quelle est la plus grande île de la mer Méditerranée ?',
    a: ['La Sardaigne', 'Chypre', 'La Sicile', 'La Corse'], correct: 2,
    hint: 'Elle est séparée de la Calabre par le détroit de Messine.',
    why: 'La Sicile s’étend sur environ 25 700 km².' },

  // MANCHE 4 · Grands Espaces & Climats (31-40)
  { number: 31, roundIndex: 3, roundQuestion: 1, roundTitle: ROUNDS[3], cat: 'Déserts', level: 2,
    q: 'Dans quel pays se situe principalement le désert d’Atacama ?',
    a: ['Le Pérou', 'Le Chili', 'La Bolivie', 'L’Argentine'], correct: 1,
    hint: 'Entre la cordillère des Andes et l’océan Pacifique.',
    why: 'Le désert d’Atacama est célèbre pour son extrême aridité et la clarté de son ciel.' },
  { number: 32, roundIndex: 3, roundQuestion: 2, roundTitle: ROUNDS[3], cat: 'Climats', level: 2,
    q: 'Quel courant océanique chaud adoucit le climat de l’Europe occidentale ?',
    a: ['Le courant de Humboldt', 'Le Gulf Stream', 'Le courant du Benguela', 'Le courant d’Oyashio'], correct: 1,
    hint: 'Il prend naissance dans le golfe du Mexique.',
    why: 'La dérive nord-atlantique (prolongement du Gulf Stream) contribue à la douceur des façades européennes.' },
  { number: 33, roundIndex: 3, roundQuestion: 3, roundTitle: ROUNDS[3], cat: 'Déserts', level: 3,
    q: 'Quel désert froid s’étend sur le nord de la Chine et le sud de la Mongolie ?',
    a: ['Le désert du Thar', 'Le désert de Gobi', 'Le Taklamakan', 'Le Rub al-Khali'], correct: 1,
    hint: 'Un mot mongol signifiant « lieu sans eau ».',
    why: 'Le désert de Gobi connaît de fortes amplitudes thermiques saisonnières.' },
  { number: 34, roundIndex: 3, roundQuestion: 4, roundTitle: ROUNDS[3], cat: 'Climats', level: 3,
    q: 'Comment appelle-t-on la zone de transition climatique entre le Sahara et la forêt équatoriale ?',
    a: ['La steppe', 'Le Sahel', 'La toundra', 'La pampa'], correct: 1,
    hint: 'De l’arabe sahil, qui signifie « rivage » ou « bordure ».',
    why: 'Le Sahel traverse l’Afrique d’ouest en est au sud du Sahara.' },
  { number: 35, roundIndex: 3, roundQuestion: 5, roundTitle: ROUNDS[3], cat: 'Îles', level: 2,
    q: 'Quel archipel de l’océan Indien appartient au Royaume-Uni ou à l’Île Maurice selon les litiges, au sud des Maldives ?',
    a: ['Les Seychelles', 'L’archipel des Chagos', 'Socotra', 'Zanzibar'], correct: 1,
    hint: 'Il abrite notamment l’atoll de Diego Garcia.',
    why: 'L’archipel des Chagos est un cas emblématique de géographie insulaire et diplomatique.' },
  { number: 36, roundIndex: 3, roundQuestion: 6, roundTitle: ROUNDS[3], cat: 'Climats', level: 3,
    q: 'Quel vent catabatique froid et sec souffle sur la vallée du Rhône ?',
    a: ['La tramontane', 'Le mistral', 'Le sirocco', 'L’autan'], correct: 1,
    hint: 'Il descend vers le golfe du Lion.',
    why: 'Le mistral est un vent du nord à nord-ouest caractérisé par sa violence et son ciel clair.' },
  { number: 37, roundIndex: 3, roundQuestion: 7, roundTitle: ROUNDS[3], cat: 'Îles', level: 3,
    q: 'Quelle est la plus grande île du monde (hors continents) ?',
    a: ['Madagascar', 'Bornéo', 'Le Groenland', 'La Nouvelle-Guinée'], correct: 2,
    hint: 'C’est un territoire autonome rattaché au Danemark.',
    why: 'Le Groenland couvre environ 2,16 millions de km².' },
  { number: 38, roundIndex: 3, roundQuestion: 8, roundTitle: ROUNDS[3], cat: 'Déserts', level: 3,
    q: 'Dans quel continent se trouve le désert du Namib ?',
    a: ['L’Australie', 'L’Afrique', 'L’Amérique du Sud', 'L’Asie'], correct: 1,
    hint: 'Il longe la côte atlantique au sud-ouest du continent.',
    why: 'Le désert du Namib s’étend principalement en Namibie.' },
  { number: 39, roundIndex: 3, roundQuestion: 9, roundTitle: ROUNDS[3], cat: 'Climats', level: 2,
    q: 'Quel biome domine les hautes latitudes subarctiques, au nord de la taïga ?',
    a: ['La savane', 'La toundra', 'Le maquis', 'La mangrove'], correct: 1,
    hint: 'Un sol souvent gelé en profondeur (pergélisol).',
    why: 'La toundra est composée de mousses, lichens et arbustes nains.' },
  { number: 40, roundIndex: 3, roundQuestion: 10, roundTitle: ROUNDS[3], cat: 'Îles', level: 3,
    q: 'Quel pays insulaire est composé de plus de 17 000 îles, dont Java et Sumatra ?',
    a: ['Les Philippines', 'L’Indonésie', 'Le Japon', 'Le Sri Lanka'], correct: 1,
    hint: 'C’est le plus grand archipel d’Asie du Sud-Est.',
    why: 'L’Indonésie s’étire sur plus de 5 000 km le long de l’équateur.' },

  // MANCHE 5 · Grande Finale Géo (×2) (41-50)
  { number: 41, roundIndex: 4, roundQuestion: 1, roundTitle: ROUNDS[4], cat: 'Records', level: 3,
    q: 'Quel pays détient le record du nombre de fuseaux horaires (territoires compris) ?',
    a: ['La Russie', 'Les États-Unis', 'La France', 'Le Royaume-Uni'], correct: 2,
    hint: 'Les territoires d’outre-mer font toute la différence.',
    why: 'Avec ses outre-mer, la France couvre 12 fuseaux horaires (la Russie en compte 11).' },
  { number: 42, roundIndex: 4, roundQuestion: 2, roundTitle: ROUNDS[4], cat: 'Îles', level: 3,
    q: 'Quelle île est partagée entre trois États souverains ?',
    a: ['Hispaniola', 'Bornéo', 'La Nouvelle-Guinée', 'L’Irlande'], correct: 1,
    hint: 'Indonésie, Malaisie et un petit sultanat.',
    why: 'Bornéo est partagée entre l’Indonésie, la Malaisie et Brunei.' },
  { number: 43, roundIndex: 4, roundQuestion: 3, roundTitle: ROUNDS[4], cat: 'Reliefs', level: 3,
    q: 'Quel est le point le plus élevé d’Amérique du Sud ?',
    a: ['Le Chimborazo', 'L’Aconcagua', 'Le Huascarán', 'L’Illimani'], correct: 1,
    hint: 'Il culmine à près de 6 961 m en Argentine.',
    why: 'L’Aconcagua est le plus haut sommet des Andes et de tout l’hémisphère sud/ouest.' },
  { number: 44, roundIndex: 4, roundQuestion: 4, roundTitle: ROUNDS[4], cat: 'Océans', level: 3,
    q: 'Quelle fosse océanique abrite le point connu le plus profond de la Terre ?',
    a: ['La fosse de Porto Rico', 'La fosse des Mariannes', 'La fosse de Java', 'La fosse des Tonga'], correct: 1,
    hint: 'Challenger Deep s’y trouve dans le Pacifique occidental.',
    why: 'La fosse des Mariannes atteint environ 11 000 m de profondeur.' },
  { number: 45, roundIndex: 4, roundQuestion: 5, roundTitle: ROUNDS[4], cat: 'Démographie', level: 3,
    q: 'Quel pays possède la densité de population la plus élevée parmi les États indépendants (hors micro-États cités en débat) ?',
    a: ['Singapour', 'Le Bangladesh', 'Les Pays-Bas', 'Le Liban'], correct: 1,
    hint: 'Parmi les pays de grande taille démographique, c’est un delta très peuplé.',
    why: 'Le Bangladesh affiche l’une des densités les plus élevées au monde hors cités-États comme Monaco ou Singapour.' },
  { number: 46, roundIndex: 4, roundQuestion: 6, roundTitle: ROUNDS[4], cat: 'Frontières', level: 3,
    q: 'Quel pays africain a la plus grande superficie ?',
    a: ['La République démocratique du Congo', 'L’Algérie', 'La Libye', 'Le Soudan'], correct: 1,
    hint: 'Depuis la partition du Soudan en 2011.',
    why: 'L’Algérie est le plus vaste pays d’Afrique (environ 2,38 millions de km²).' },
  { number: 47, roundIndex: 4, roundQuestion: 7, roundTitle: ROUNDS[4], cat: 'Coordonnées', level: 3,
    q: 'Quelle ligne imaginaire relie les pôles Nord et Sud en passant par Greenwich ?',
    a: ['L’équateur', 'Le méridien zéro', 'Le tropique du Cancer', 'Le cercle polaire'], correct: 1,
    hint: 'Il sert de référence pour les longitudes.',
    why: 'Le méridien de Greenwich définit la longitude 0°.' },
  { number: 48, roundIndex: 4, roundQuestion: 8, roundTitle: ROUNDS[4], cat: 'Fleuves', level: 3,
    q: 'Quel fleuve forme une partie de la frontière entre l’Allemagne et la Pologne ?',
    a: ['L’Elbe', 'L’Oder', 'Le Weser', 'Le Main'], correct: 1,
    hint: 'Il se jette dans la mer Baltique avec la Lusatian Neisse en amont.',
    why: 'La ligne Oder–Neisse constitue l’essentiel de la frontière germano-polonaise.' },
  { number: 49, roundIndex: 4, roundQuestion: 9, roundTitle: ROUNDS[4], cat: 'Reliefs', level: 3,
    q: 'Quel haut plateau est surnommé le « toit du monde » ?',
    a: ['L’Altiplano', 'Le plateau du Tibet', 'Le plateau du Colorado', 'Le plateau de Joss'], correct: 1,
    hint: 'Au nord de l’Himalaya.',
    why: 'Le plateau tibétain dépasse en moyenne 4 500 m d’altitude.' },
  { number: 50, roundIndex: 4, roundQuestion: 10, roundTitle: ROUNDS[4], cat: 'Géopolitique', level: 3,
    q: 'Quel détroit relie la mer Méditerranée à l’océan Atlantique ?',
    a: ['Le Bosphore', 'Le détroit de Gibraltar', 'Le détroit de Sicile', 'Le détroit des Dardanelles'], correct: 1,
    hint: 'Entre l’Espagne et le Maroc.',
    why: 'Le détroit de Gibraltar marque l’entrée occidentale de la Méditerranée.' }
];

const rooms = new Map();

function makeCode() {
  let code;
  do { code = String(Math.floor(100000 + Math.random() * 900000)); } while (rooms.has(code));
  return code;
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

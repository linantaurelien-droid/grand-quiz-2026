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
  'Manche 1 · Début 2026 & Monde',
  'Manche 2 · France, Politique & Société',
  'Manche 3 · Espace, Tech & Économie',
  'Manche 4 · Sport, Cinéma & Musique',
  'Manche 5 · Grande Finale 2026 (×2)'
];

const QUESTIONS = [
  // MANCHE 1 · Début 2026 & Monde (1-10)
  { number: 1, roundIndex: 0, roundQuestion: 1, roundTitle: ROUNDS[0], cat: 'Monde', level: 2,
    q: 'Quel drame a frappé le bar « Le Constellation » à Crans-Montana le 1er janvier 2026 ?',
    a: ['Un séisme', 'Un incendie', 'Une avalanche', 'Une explosion de gaz'], correct: 1,
    hint: 'Un sinistre domestique/sécurité dans un établissement nocturne en Suisse.',
    why: 'L’incendie du 1er janvier 2026 à Crans-Montana a fait 40 morts et 116 blessés.' },
  { number: 2, roundIndex: 0, roundQuestion: 2, roundTitle: ROUNDS[0], cat: 'Monde', level: 2,
    q: 'Quel dirigeant a été capturé lors d’une opération militaire américaine au Venezuela début janvier 2026 ?',
    a: ['Nicolás Maduro', 'Daniel Ortega', 'Miguel Díaz-Canel', 'Gustavo Petro'], correct: 0,
    hint: 'Le chef d’État en place à Caracas avant l’opération.',
    why: 'L’opération américaine du 3 janvier 2026 a visé le président vénézuélien Nicolás Maduro.' },
  { number: 3, roundIndex: 0, roundQuestion: 3, roundTitle: ROUNDS[0], cat: 'Monde', level: 3,
    q: 'Quel traité de limitation des armes nucléaires entre les États-Unis et la Russie a expiré en 2026 ?',
    a: ['INF', 'New START', 'SALT II', 'ABM'], correct: 1,
    hint: 'Le dernier grand accord bilatéral encore en vigueur sur les ogives stratégiques.',
    why: 'L’expiration du traité New START en 2026 a marqué un tournant stratégique.' },
  { number: 4, roundIndex: 0, roundQuestion: 4, roundTitle: ROUNDS[0], cat: 'Monde', level: 2,
    q: 'Quel pays a accueilli les Jeux olympiques d’hiver de Milan-Cortina en 2026 ?',
    a: ['La Suisse', 'L’Autriche', 'L’Italie', 'La France'], correct: 2,
    hint: 'Deux villes hôtes du nord de la péninsule.',
    why: 'Les JO d’hiver 2026 se sont tenus à Milan-Cortina en Italie.' },
  { number: 5, roundIndex: 0, roundQuestion: 5, roundTitle: ROUNDS[0], cat: 'Monde', level: 3,
    q: 'Quel détroit stratégique a été au cœur de la crise énergétique liée aux tensions avec l’Iran en 2026 ?',
    a: ['Béring', 'Ormuz', 'Malacca', 'Gibraltar'], correct: 1,
    hint: 'Passage maritime entre le golfe Persique et le golfe d’Oman.',
    why: 'Le détroit d’Ormuz est un point de passage majeur des flux pétroliers mondiaux.' },
  { number: 6, roundIndex: 0, roundQuestion: 6, roundTitle: ROUNDS[0], cat: 'Monde', level: 2,
    q: 'Quel événement majeur a eu lieu au Vatican le 21 avril 2026 ?',
    a: ['Le décès du pape François', 'L’élection d’un cardinal français', 'La fin du Jubilé', 'Un concile extraordinaire'], correct: 0,
    hint: 'La fin d’un pontificat entamé en 2013.',
    why: 'Le pape François est décédé le 21 avril 2026.' },
  { number: 7, roundIndex: 0, roundQuestion: 7, roundTitle: ROUNDS[0], cat: 'Diplomatie', level: 3,
    q: 'Quelle ville française a accueilli le sommet du G7 en juin 2026 ?',
    a: ['Biarritz', 'Évian-les-Bains', 'Lyon', 'Marseille'], correct: 1,
    hint: 'Station thermale au bord du lac Léman.',
    why: 'La présidence française du G7 a réuni les dirigeants à Évian-les-Bains.' },
  { number: 8, roundIndex: 0, roundQuestion: 8, roundTitle: ROUNDS[0], cat: 'Monde', level: 3,
    q: 'Quelle ville a accueilli le sommet de l’OTAN en juin 2026 ?',
    a: ['Madrid', 'La Haye', 'Bruxelles', 'Varsovie'], correct: 1,
    hint: 'Siège de institutions internationales aux Pays-Bas.',
    why: 'Le sommet de l’OTAN s’est ouvert à La Haye le 24 juin 2026.' },
  { number: 9, roundIndex: 0, roundQuestion: 9, roundTitle: ROUNDS[0], cat: 'Monde', level: 3,
    q: 'Quel pays a vu le décès de son roi Harald V le 28 août 2026 ?',
    a: ['Suède', 'Norvège', 'Danemark', 'Pays-Bas'], correct: 1,
    hint: 'Une monarchie scandinave hors de l’UE.',
    why: 'Le roi Harald V de Norvège est mort le 28 août 2026.' },
  { number: 10, roundIndex: 0, roundQuestion: 10, roundTitle: ROUNDS[0], cat: 'Monde', level: 2,
    q: 'Quel pays a élu José Antonio Kast à la présidence en décembre 2026 ?',
    a: ['Argentine', 'Pérou', 'Chili', 'Uruguay'], correct: 2,
    hint: 'Un pays d’Amérique du Sud tout en longueur face au Pacifique.',
    why: 'José Antonio Kast a remporté la présidentielle chilienne en décembre 2026.' },

  // MANCHE 2 · France, Politique & Société (11-20)
  { number: 11, roundIndex: 1, roundQuestion: 1, roundTitle: ROUNDS[1], cat: 'France', level: 2,
    q: 'Quelle date a marqué la promulgation de la loi de finances pour 2026 en France ?',
    a: ['1er janvier 2026', '19 février 2026', '15 avril 2026', '30 juin 2026'], correct: 1,
    hint: 'Au cœur de l’hiver, après le début de l’année civile.',
    why: 'La loi n° 2026-103 de finances pour 2026 a été promulguée le 19 février 2026.' },
  { number: 12, roundIndex: 1, roundQuestion: 2, roundTitle: ROUNDS[1], cat: 'Société', level: 2,
    q: 'Quelle grande cause nationale a été portée en France en 2026 ?',
    a: ['La santé mentale', 'Le sport scolaire', 'La lecture publique', 'La cybersécurité'], correct: 0,
    hint: 'Un enjeu de prévention et d’accès aux soins psychiques.',
    why: 'La santé mentale a été retenue comme grande cause nationale en 2026.' },
  { number: 13, roundIndex: 1, roundQuestion: 3, roundTitle: ROUNDS[1], cat: 'Politique', level: 2,
    q: 'Quel scrutin a eu lieu aux États-Unis le 3 novembre 2026 ?',
    a: ['La présidentielle', 'Les élections de mi-mandat', 'Des primaires fédérales', 'Un référendum national'], correct: 1,
    hint: 'Un renouvellement parlementaire à mi-parcours du mandat présidentiel.',
    why: 'Les élections de mi-mandat (midterms) ont reconfiguré le Congrès américain.' },
  { number: 14, roundIndex: 1, roundQuestion: 4, roundTitle: ROUNDS[1], cat: 'Europe', level: 2,
    q: 'Quel pays a assuré la présidence du Conseil de l’UE au second semestre 2026 ?',
    a: ['Chypre', 'Irlande', 'Malte', 'Finlande'], correct: 1,
    hint: 'Une île anglophone de l’ouest européen.',
    why: 'Après Chypre au 1er semestre, l’Irlande a pris le relais au 2nd semestre.' },
  { number: 15, roundIndex: 1, roundQuestion: 5, roundTitle: ROUNDS[1], cat: 'Société', level: 3,
    q: 'Jusqu’à quelle année l’exonération des pourboires a-t-elle été prolongée par le budget 2026 ?',
    a: ['2027', '2028', '2029', '2030'], correct: 1,
    hint: 'Une prolongation de deux ans au-delà de 2026.',
    why: 'L’exonération fiscale et sociale des pourboires a été prolongée jusqu’en 2028.' },
  { number: 16, roundIndex: 1, roundQuestion: 6, roundTitle: ROUNDS[1], cat: 'Société', level: 3,
    q: 'À quel montant a été fixé le plafond annuel de la Sécurité sociale (PASS) au 1er janvier 2026 ?',
    a: ['44 100 €', '46 368 €', '48 060 €', '50 200 €'], correct: 2,
    hint: 'Environ +2 % par rapport au plafond précédent.',
    why: 'Le PASS 2026 a été porté à 48 060 €.' },
  { number: 17, roundIndex: 1, roundQuestion: 7, roundTitle: ROUNDS[1], cat: 'Société', level: 3,
    q: 'À quel taux est passée la contribution patronale sur la rupture conventionnelle au 1er janvier 2026 ?',
    a: ['25 %', '30 %', '40 %', '50 %'], correct: 2,
    hint: 'Une hausse de 10 points par rapport à l’ancien taux de 30 %.',
    why: 'Elle est passée de 30 % à 40 % en 2026.' },
  { number: 18, roundIndex: 1, roundQuestion: 8, roundTitle: ROUNDS[1], cat: 'Société', level: 2,
    q: 'Quel dispositif RH est devenu accessible aux employeurs en mars 2026 ?',
    a: ['Le passeport de prévention', 'Le bulletin unique européen', 'Le congé mobilité auto', 'Le compte santé universel'], correct: 0,
    hint: 'Il regroupe les formations et attestations santé-sécurité.',
    why: 'Le passeport de prévention a ouvert aux employeurs le 16 mars 2026.' },
  { number: 19, roundIndex: 1, roundQuestion: 9, roundTitle: ROUNDS[1], cat: 'Société', level: 3,
    q: 'Quelle notion a été consacrée par la Cour de cassation (chambre sociale) en mai 2026 ?',
    a: ['Le harcèlement d’ambiance', 'Le droit à l’oubli salarial', 'L’astreinte numérique', 'Le télétravail opposable'], correct: 0,
    hint: 'Un climat délétère au travail même sans ciblage direct unique.',
    why: 'La Cour de cassation s’est alignée sur la reconnaissance du harcèlement d’ambiance.' },
  { number: 20, roundIndex: 1, roundQuestion: 10, roundTitle: ROUNDS[1], cat: 'Société', level: 3,
    q: 'Quelle durée minimale d’indemnisation chômage s’applique aux primo-entrants dès avril 2026 ?',
    a: ['120 jours', '152 jours', '182 jours', '210 jours'], correct: 1,
    hint: 'Environ 5 mois calendaires (30 jours de moins qu’avant).',
    why: 'Elle a été abaissée de 182 à 152 jours calendaires au 1er avril 2026.' },

  // MANCHE 3 · Espace, Tech & Économie (21-30)
  { number: 21, roundIndex: 2, roundQuestion: 1, roundTitle: ROUNDS[2], cat: 'Espace', level: 2,
    q: 'Quelle mission lunaire habitée de la NASA a décollé en avril 2026 ?',
    a: ['Apollo 18', 'Artemis II', 'Orion I', 'Gateway I'], correct: 1,
    hint: 'Le programme successeur d’Apollo.',
    why: 'Artemis II a marqué le retour d’un vol habité vers la Lune en avril 2026.' },
  { number: 22, roundIndex: 2, roundQuestion: 2, roundTitle: ROUNDS[2], cat: 'Tech', level: 2,
    q: 'Quel règlement européen sur l’intelligence artificielle est devenu pleinement applicable en août 2026 ?',
    a: ['DMA', 'IA Act', 'NIS2', 'DSA'], correct: 1,
    hint: 'Son nom contient explicitement « IA ».',
    why: 'L’IA Act européen a franchi son étape de pleine applicabilité en août 2026.' },
  { number: 23, roundIndex: 2, roundQuestion: 3, roundTitle: ROUNDS[2], cat: 'Tech', level: 3,
    q: 'Quelle plateforme d’hébergement de modèles IA a révélé une intrusion liée à des agents IA en juillet 2026 ?',
    a: ['Hugging Face', 'GitLab', 'Bitbucket', 'SourceForge'], correct: 0,
    hint: 'La référence open source des datasets et modèles transformers.',
    why: 'Hugging Face a communiqué sur cette intrusion en juillet 2026.' },
  { number: 24, roundIndex: 2, roundQuestion: 4, roundTitle: ROUNDS[2], cat: 'Économie', level: 2,
    q: 'Avec quel pays l’Union européenne a-t-elle annoncé un accord de libre-échange en janvier 2026 ?',
    a: ['La Chine', 'L’Inde', 'Le Brésil', 'Le Japon'], correct: 1,
    hint: 'Le pays le plus peuplé du monde.',
    why: 'Un accord de libre-échange UE–Inde a été annoncé le 27 janvier 2026.' },
  { number: 25, roundIndex: 2, roundQuestion: 5, roundTitle: ROUNDS[2], cat: 'Économie', level: 3,
    q: 'Quel montant de taxe forfaitaire sur les petits colis importés a été discuté/porté en Europe en 2026 ?',
    a: ['1 €', '3 €', '8 €', '15 €'], correct: 1,
    hint: 'Un tarif unitaire très bas, à un chiffre.',
    why: 'Une taxe forfaitaire de 3 euros sur les petits colis importés a marqué l’agenda 2026.' },
  { number: 26, roundIndex: 2, roundQuestion: 6, roundTitle: ROUNDS[2], cat: 'Espace', level: 2,
    q: 'Quel phénomène astronomique majeur a été observable en Europe à l’été 2026 ?',
    a: ['Une éclipse totale de Soleil', 'Un transit de Vénus', 'La chute de Mir', 'Une éclipse de Mars'], correct: 0,
    hint: 'L’alignement Lune–Soleil qui plonge le jour dans l’obscurité.',
    why: 'Une éclipse totale de Soleil a traversé l’Europe en été 2026.' },
  { number: 27, roundIndex: 2, roundQuestion: 7, roundTitle: ROUNDS[2], cat: 'Espace', level: 3,
    q: 'Quelle opération financière spatiale a fait partie des grands dossiers suivis en 2026 ?',
    a: ['L’entrée en bourse de SpaceX', 'La vente d’Ariane 6', 'La fermeture de Cap Canaveral', 'Le rachat de la NASA'], correct: 0,
    hint: 'Une introduction en bourse très attendue dans le secteur privé.',
    why: 'L’IPO de SpaceX a figuré parmi les dossiers majeurs de 2026.' },
  { number: 28, roundIndex: 2, roundQuestion: 8, roundTitle: ROUNDS[2], cat: 'Économie', level: 3,
    q: 'Quel crédit d’impôt français a été prorogé jusqu’au 31 décembre 2028 par le budget 2026 ?',
    a: ['C3IV (industrie verte)', 'Crédit charbon', 'Bonus diesel', 'Prime fibre optique'], correct: 0,
    hint: 'Un sigle lié aux investissements bas carbone.',
    why: 'Le C3IV soutient les investissements dans l’industrie verte.' },
  { number: 29, roundIndex: 2, roundQuestion: 9, roundTitle: ROUNDS[2], cat: 'Tech', level: 2,
    q: 'Par quel service les salariés français peuvent-ils consulter leur passeport de prévention depuis novembre 2026 ?',
    a: ['Mon Compte Formation', 'Ameli', 'Impots.gouv', 'Doctolib'], correct: 0,
    hint: 'Le portail officiel lié aux droits à la formation.',
    why: 'L’ouverture aux salariés via Mon Compte Formation a eu lieu le 16 novembre 2026.' },
  { number: 30, roundIndex: 2, roundQuestion: 10, roundTitle: ROUNDS[2], cat: 'Économie', level: 3,
    q: 'Qu’a rétabli la loi de finances 2026 concernant les logiciels de caisse ?',
    a: ['L’attestation individuelle éditeur', 'L’interdiction des cartes bancaires', 'Le ticket papier obligatoire à 100 %', 'La fermeture des caisses auto'], correct: 0,
    hint: 'Un justificatif délivré par le fournisseur du logiciel.',
    why: 'Elle a rétabli la possibilité de produire une attestation individuelle de l’éditeur.' },

  // MANCHE 4 · Sport, Cinéma & Musique (31-40)
  { number: 31, roundIndex: 3, roundQuestion: 1, roundTitle: ROUNDS[3], cat: 'Sport', level: 2,
    q: 'Quelle équipe a remporté la finale de la Coupe du monde de football en juillet 2026 ?',
    a: ['France', 'Espagne', 'Argentine', 'Angleterre'], correct: 1,
    hint: 'La Roja.',
    why: 'L’Espagne a remporté la finale du 19 juillet 2026.' },
  { number: 32, roundIndex: 3, roundQuestion: 2, roundTitle: ROUNDS[3], cat: 'Sport', level: 2,
    q: 'Sur quel continent s’est déroulée la Coupe du monde de football 2026 ?',
    a: ['Amérique du Nord', 'Europe', 'Amérique du Sud', 'Asie'], correct: 0,
    hint: 'Trois pays hôtes : Canada, États-Unis et Mexique.',
    why: 'Organisée conjointement par le Canada, les États-Unis et le Mexique.' },
  { number: 33, roundIndex: 3, roundQuestion: 3, roundTitle: ROUNDS[3], cat: 'Musique', level: 2,
    q: 'Quel artiste a remporté l’Album de l’année aux Grammy Awards 2026 avec DeBÍ TiRAR MáS FOToS ?',
    a: ['Bad Bunny', 'Kendrick Lamar', 'Billie Eilish', 'Bruno Mars'], correct: 0,
    hint: 'Une star portoricaine du reggaeton / trap latino.',
    why: 'Bad Bunny a remporté le prix majeur de la 68e cérémonie en 2026.' },
  { number: 34, roundIndex: 3, roundQuestion: 4, roundTitle: ROUNDS[3], cat: 'Musique', level: 2,
    q: 'Quel rappeur a mené le palmarès des Grammys 2026 avec 5 trophées ?',
    a: ['Drake', 'Kendrick Lamar', 'Travis Scott', 'Tyler, The Creator'], correct: 1,
    hint: 'Originaire de Compton, Californie.',
    why: 'Kendrick Lamar a cumulé cinq récompenses aux Grammy Awards 2026.' },
  { number: 35, roundIndex: 3, roundQuestion: 5, roundTitle: ROUNDS[3], cat: 'Musique', level: 2,
    q: 'Quelle chanson de Billie Eilish a remporté la Chanson de l’année aux Grammys 2026 ?',
    a: ['LUNCH', 'WILDFLOWER', 'CHIHIRO', 'BIRDS OF A FEATHER'], correct: 1,
    hint: 'Un titre issu de Hit Me Hard and Soft, évoquant une fleur.',
    why: 'WILDFLOWER a été sacrée Chanson de l’année en 2026.' },
  { number: 36, roundIndex: 3, roundQuestion: 6, roundTitle: ROUNDS[3], cat: 'Musique', level: 2,
    q: 'Qui a décroché le Grammy du Meilleur nouvel artiste en 2026 ?',
    a: ['Olivia Dean', 'Chappell Roan', 'Lola Young', 'Addison Rae'], correct: 0,
    hint: 'Une chanteuse soul/pop britannique.',
    why: 'Olivia Dean a été distinguée comme Meilleur nouvel artiste 2026.' },
  { number: 37, roundIndex: 3, roundQuestion: 7, roundTitle: ROUNDS[3], cat: 'Musique', level: 3,
    q: 'Avec quel album Lady Gaga a-t-elle remporté le Best Pop Vocal Album aux Grammys 2026 ?',
    a: ['Chromatica', 'MAYHEM', 'Harlequin', 'Joanne'], correct: 1,
    hint: 'Un mot qui signifie « chaos » en anglais.',
    why: 'Lady Gaga a été récompensée pour MAYHEM.' },
  { number: 38, roundIndex: 3, roundQuestion: 8, roundTitle: ROUNDS[3], cat: 'Cinéma', level: 2,
    q: 'Quel film a remporté la Palme d’or au Festival de Cannes 2026 ?',
    a: ['Un simple accident', 'Anora', 'Titane', 'Emilia Pérez'], correct: 0,
    hint: 'Un titre sobre qui contraste avec l’ampleur d’un drame.',
    why: 'Un simple accident s’est imposé au palmarès de Cannes 2026.' },
  { number: 39, roundIndex: 3, roundQuestion: 9, roundTitle: ROUNDS[3], cat: 'Cinéma', level: 2,
    q: 'Quel réalisateur a signé la superproduction L’Odyssée en 2026 ?',
    a: ['Christopher Nolan', 'Ridley Scott', 'Denis Villeneuve', 'Steven Spielberg'], correct: 0,
    hint: 'Réalisateur d’Oppenheimer et d’Interstellar.',
    why: 'L’Odyssée de Christopher Nolan a été l’un des grands événements cinéma 2026.' },
  { number: 40, roundIndex: 3, roundQuestion: 10, roundTitle: ROUNDS[3], cat: 'Culture', level: 3,
    q: 'Quel auteur de BD franco-belge a célébré le centenaire de sa naissance le 14 août 2026 ?',
    a: ['Hergé', 'René Goscinny', 'Albert Uderzo', 'André Franquin'], correct: 1,
    hint: 'Le scénariste d’Astérix et du Petit Nicolas.',
    why: 'Le 14 août 2026 marquait les 100 ans de la naissance de René Goscinny.' },

  // MANCHE 5 · Grande Finale 2026 (×2) (41-50)
  { number: 41, roundIndex: 4, roundQuestion: 1, roundTitle: ROUNDS[4], cat: 'People', level: 3,
    q: 'Dans quelle ville française Bad Bunny a-t-il donné un concert très médiatisé en juillet 2026 ?',
    a: ['Paris', 'Marseille', 'Lyon', 'Nice'], correct: 1,
    hint: 'La cité phocéenne.',
    why: 'Son passage à Marseille le 1er juillet 2026 a fait le tour des réseaux.' },
  { number: 42, roundIndex: 4, roundQuestion: 2, roundTitle: ROUNDS[4], cat: 'People', level: 3,
    q: 'Quelle maison de couture a habillé Dua Lipa lors de son mariage avec Callum Turner en 2026 ?',
    a: ['Chanel', 'Dior', 'Versace', 'Givenchy'], correct: 0,
    hint: 'Maison française au double C.',
    why: 'Chanel a signé la tenue de Dua Lipa pour cette union très commentée.' },
  { number: 43, roundIndex: 4, roundQuestion: 3, roundTitle: ROUNDS[4], cat: 'Musique', level: 3,
    q: 'Quel duo a collaboré sur le tube APT. mis à l’honneur lors de la saison Grammys 2026 ?',
    a: ['ROSÉ & Bruno Mars', 'SZA & Kendrick Lamar', 'Dua Lipa & Elton John', 'Billie Eilish & Finneas'], correct: 0,
    hint: 'Une membre de BLACKPINK et un crooner pop/funk.',
    why: 'APT. a été l’un des succès mondiaux phares de la saison 2026.' },
  { number: 44, roundIndex: 4, roundQuestion: 4, roundTitle: ROUNDS[4], cat: 'Musique', level: 3,
    q: 'Quel remix français d’Abracadabra (Lady Gaga) a été distingué aux Grammys 2026 ?',
    a: ['Gesaffelstein', 'DJ Snake', 'Kungs', 'Kavinsky'], correct: 0,
    hint: 'Producteur électro réputé pour son esthétique sombre et métallique.',
    why: 'Gesaffelstein a signé ce remix remarqué.' },
  { number: 45, roundIndex: 4, roundQuestion: 5, roundTitle: ROUNDS[4], cat: 'Musique', level: 3,
    q: 'Quel duo britannique a enchaîné les records dans les charts UK en 2026 avec Rein Me In ?',
    a: ['Olivia Dean & Sam Fender', 'RAYE & Central Cee', 'Ed Sheeran & Stormzy', 'Coldplay & Dua Lipa'], correct: 0,
    hint: 'Une voix soul londonienne et un auteur-compositeur du nord-est anglais.',
    why: 'Rein Me In a marqué les classements britanniques en 2026.' },
  { number: 46, roundIndex: 4, roundQuestion: 6, roundTitle: ROUNDS[4], cat: 'Culture', level: 3,
    q: 'Quel monument de Barcelone a franchi une étape majeure de finalisation structurelle en 2026 ?',
    a: ['La Sagrada Família', 'Le Park Güell', 'La Casa Batlló', 'La Torre Glòries'], correct: 0,
    hint: 'La basilique emblématique conçue par Antoni Gaudí.',
    why: 'La Sagrada Família a figuré parmi les grands repères architecturaux de 2026.' },
  { number: 47, roundIndex: 4, roundQuestion: 7, roundTitle: ROUNDS[4], cat: 'People', level: 3,
    q: 'Quel moment viral européen de janvier 2026 à Davos a été largement détourné en mème ?',
    a: ['Le « For sure » d’Emmanuel Macron', 'Un appel en visio coupé', 'Une chanson sur scène', 'Une erreur de traduction'], correct: 0,
    hint: 'Une courte formule en anglais devenue viralité.',
    why: 'Cette séquence a rapidement été reprise sur les réseaux sociaux.' },
  { number: 48, roundIndex: 4, roundQuestion: 8, roundTitle: ROUNDS[4], cat: 'Musique', level: 3,
    q: 'Quel titre de Sabrina Carpenter a figuré parmi les nommés phares des Grammys 2026 ?',
    a: ['Manchild', 'Halo', 'Levitating', 'Umbrella'], correct: 0,
    hint: 'Un mot désignant un homme immature.',
    why: 'Manchild a marqué sa saison 2026.' },
  { number: 49, roundIndex: 4, roundQuestion: 9, roundTitle: ROUNDS[4], cat: 'Musique', level: 3,
    q: 'Quel morceau de Doechii s’est distingué parmi les nominations aux Grammys 2026 ?',
    a: ['Anxiety', 'Vogue', 'Formation', 'Toxic'], correct: 0,
    hint: 'Le nom d’un trouble / sentiment d’inquiétude.',
    why: 'Anxiety a figuré parmi les titres marquants de la 68e édition.' },
  { number: 50, roundIndex: 4, roundQuestion: 10, roundTitle: ROUNDS[4], cat: 'Finale 2026', level: 3,
    q: 'Quel hommage rock a été salué lors de la cérémonie des Grammys 2026 ?',
    a: ['Ozzy Osbourne (War Pigs)', 'David Bowie (Heroes)', 'Freddie Mercury', 'Kurt Cobain'], correct: 0,
    hint: 'Le chanteur de Black Sabbath.',
    why: 'Un hommage à Ozzy Osbourne a ponctué la soirée des Grammy Awards 2026.' }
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

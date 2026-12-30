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
  { cat: 'Traditions', level: 3, q: 'Quel fuseau horaire ouvre officiellement le passage à la nouvelle année sur Terre ?', a

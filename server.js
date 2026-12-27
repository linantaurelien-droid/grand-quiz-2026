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

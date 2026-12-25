const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('Grand Quiz 2026 serveur actif');
});

io.on('connection', (socket) => {
  console.log('Joueur connecté :', socket.id);
});

server.listen(PORT, () => {
  console.log(`Serveur lancé sur le port ${PORT}`);
});

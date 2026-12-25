const socket = io();
const $ = (id) => document.getElementById(id);

let room = null;
let answered = false;
let removed = [];
let ticker = null;
let shownQuestion = null;

const sections = ["home", "lobby", "game", "reveal", "finished"];

function show(id) {
  sections.forEach((x) => $(x).classList.toggle("hidden", x !== id));
}

function toast(msg) {
  const el = $("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add("hidden"), 3000);
}

function nickname() {
  return ($("nickname")?.value || "").trim() || "Joueur";
}

socket.on("connect_error", () => {
  toast("Connexion au serveur impossible (réessaie dans 10 s).");
});

$("create").onclick = () => {
  if (!socket.connected) {
    toast("Connexion en cours… réessaie dans 2 secondes.");
    return;
  }
  toast("Création du salon…");
  socket.emit("room:create", { name: nickname() }, (r) => {
    if (!r || !r.ok) {
      toast(r?.error || "Erreur lors de la création.");
    }
  });
};

$("join").onclick = () => {
  const code = ($("roomcode")?.value || "").trim();
  if (!code) return toast("Entre le code à 6 chiffres.");
  socket.emit("room:join", { code, name: nickname() }, (r) => {
    if (!r || !r.ok) toast(r?.error || "Impossible de rejoindre.");
  });
};

$("start").onclick = () => socket.emit("game:start");

socket.on("room:update", (r) => {
  room = r;
  renderRoom();
});

function renderRoom() {
  if (!room) return;
  if (room.status === "lobby") {
    show("lobby");
    $("codeDisplay").textContent = room.code;
    $("players").innerHTML = room.players
      .map(
        (p) =>
          `<div class="player"><span>${esc(p.name)} ${p.id === room.hostId ? "👑" : ""}</span><b>Prêt</b></div>`
      )
      .join("");
    const isHost = socket.id === room.hostId;
    $("start").classList.toggle("hidden", !isHost);
    $("start").disabled = room.players.length < 2;
    $("lobbyHint").textContent = isHost
      ? room.players.length < 2
        ? "Attends au moins un autre joueur."
        : "Tout le monde est là ? À toi de lancer !"
      : "En attente du lancement par l'animateur…";
  } else if (room.status === "playing") {
    show("game");
    renderQuestion();
    renderScores();
  } else if (room.status === "reveal") {
    show("reveal");
    renderReveal();
    renderScores();
  } else if (room.status === "finished") {
    show("finished");
    const sorted = [...room.players].sort((a, b) => b.score - a.score);
    $("winner").textContent = (sorted[0]?.name || "Quelqu'un") + " remporte la partie !";
    $("finalScores").innerHTML = sorted.map((p, i) => scoreLine(p, i)).join("");
  }
}

function renderQuestion() {
  if (!room.question) return;
  const q = room.question;
  if (shownQuestion !== q.number) {
    shownQuestion = q.number;
    answered = room.answeredBy.includes(socket.id);
    removed = [];
    $("jokerNote").textContent = "";
    $("answers").innerHTML = "";
  }
  $("round").textContent = `MANCHE ${q.roundIndex + 1}/5 · QUESTION ${q.roundQuestion}/10`;
  $("roundTitle").textContent = q.roundTitle + (q.roundIndex === 4 ? " · FINALE ×2" : "");
  $("category").textContent = q.cat.toUpperCase();
  $("level").textContent = ["", "FACILE", "INTERMÉDIAIRE", "EXPERT"][q.level] || "";
  $("question").textContent = q.q;

  if (!$("answers").children.length) {
    $("answers").innerHTML = q.a
      .map((a, i) => `<button class="answer" data-choice="${i}"><span>${"ABCD"[i]}</span>${esc(a)}</button>`)
      .join("");
    document.querySelectorAll(".answer").forEach((b) => {
      b.onclick = () => {
        if (answered || removed.includes(+b.dataset.choice)) return;
        answered = true;
        b.classList.add("selected");
        socket.emit("answer:submit", { choice: +b.dataset.choice });
        document.querySelectorAll(".answer").forEach((x) => (x.disabled = true));
      };
    });
  }

  document.querySelectorAll(".answer").forEach((b) => {
    b.classList.toggle("removed", removed.includes(+b.dataset.choice));
  });

  const p = room.players.find((x) => x.id === socket.id);
  document.querySelectorAll("[data-joker]").forEach((b) => {
    const key = b.dataset.joker;
    const ok = !!p?.jokers?.[key];
    b.classList.toggle("used", !ok);
    b.disabled = answered || !ok;
  });

  clearInterval(ticker);
  const updateClock = () => {
    const left = Math.max(0, Math.ceil((q.endsAt - Date.now()) / 1000));
    $("clock").textContent = left;
    $("meterFill").style.width = (left / 20) * 100 + "%";
    $("clock").style.color = left <= 5 ? "#ff8585" : "";
  };
  updateClock();
  ticker = setInterval(updateClock, 200);
}

document.querySelectorAll("[data-joker]").forEach((b) => {
  b.onclick = () => {
    const joker = b.dataset.joker;
    if (joker === "steal") {
      const targets = room.players.filter((p) => p.id !== socket.id);
      if (!targets.length) return toast("Aucun adversaire à cibler.");
      const name = prompt("Nom du joueur à cibler : " + targets.map((p) => p.name).join(", "));
      const target = targets.find((p) => p.name.toLowerCase() === String(name || "").toLowerCase());
      if (!target) return toast("Joueur introuvable.");
      socket.emit("joker:use", { joker, targetId: target.id });
    } else {
      socket.emit("joker:use", { joker });
    }
    b.classList.add("used");
    b.disabled = true;
  };
});

socket.on("joker:effect", (e) => {
  if (e.joker === "fifty") {
    removed = e.remove;
    document.querySelectorAll(".answer").forEach((b) => {
      b.classList.toggle("removed", removed.includes(+b.dataset.choice));
    });
    $("jokerNote").textContent = "Deux mauvaises réponses ont été éliminées.";
  }
});

socket.on("joker:message", toast);

function renderScores() {
  const sorted = [...room.players].sort((a, b) => b.score - a.score);
  $("scores").innerHTML = sorted.map((p, i) => scoreLine(p, i)).join("");
  $("answered").textContent = `${room.answerCount}/${room.players.length} réponses reçues`;
}

function scoreLine(p, i) {
  return `<div class="scoreline"><span>${["🥇", "🥈", "🥉"][i] || "•"} ${esc(p.name)}</span><b>${p.score} pts</b></div>`;
}

function renderReveal() {
  if (!room.result) return;
  clearInterval(ticker);
  $("revealTitle").textContent = "La bonne réponse : " + room.question.a[room.result.correct];
  $("explanation").textContent = room.result.why;
  $("roundScores").innerHTML = [...room.result.rows]
    .sort((a, b) => b.score - a.score)
    .map((p) => `<div class="scoreline"><span>${esc(p.name)} ${p.correct ? "✓" : "—"}</span><b>+${p.points} · ${p.score} pts</b></div>`)
    .join("");
  const endRound = room.roundQuestion === 10;
  $("nextHint").textContent = endRound
    ? room.roundIndex === 4
      ? "Dernière question de la partie !"
      : "Fin de manche : le classement continue, prochaine manche dans quelques secondes…"
    : "La prochaine question arrive automatiquement…";
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

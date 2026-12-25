const socket = io();
const $ = (id) => document.getElementById(id);
let me = null, room = null, answered = false, removed = [], ticker = null, shownQuestion = null;
const sections = ["home", "lobby", "game", "reveal", "finished"];

const JOKER_HELP = {
  fifty: "50/50 : élimine deux mauvaises réponses sur la question en cours.",
  time: "+15s : ajoute 15 secondes au minuteur du salon.",
  double: "×2 : double les points gagnés si ta réponse est juste.",
  steal: "Vol : transfère jusqu'à 100 points d'un adversaire vers toi.",
  shield: "Bouclier : protège en cas de mauvaise réponse."
};

const JOKER_LABEL = {
  fifty: "50/50",
  time: "+15s",
  double: "×2",
  steal: "Vol",
  shield: "Bouclier"
};

function show(id) { sections.forEach((x) => $(x).classList.toggle("hidden", x !== id)); }
function toast(msg) { $("toast").textContent = msg; $("toast").classList.remove("hidden"); setTimeout(() => $("toast").classList.add("hidden"), 2600); }
function nickname() { return $("nickname").value.trim() || "Joueur"; }

$("create").onclick = () => socket.emit("room:create", { name: nickname() }, (r) => { if (r?.ok) { me = socket.id; toast("Salon créé !"); } });
$("join").onclick = () => socket.emit("room:join", { code: $("roomcode").value, name: nickname() }, (r) => { if (!r?.ok) toast(r?.error || "Erreur"); else me = socket.id; });
$("start").onclick = () => socket.emit("game:start");
socket.on("room:update", (r) => { room = r; renderRoom(); });

function renderRoom() {
  if (!room) return;
  if (room.status === "lobby") {
    show("lobby");
    $("codeDisplay").textContent = room.code;
    $("players").innerHTML = room.players.map((p) => `<div class="player"><span>${esc(p.name)} ${p.id === room.hostId ? "👑" : ""}</span><b>Prêt</b></div>`).join("");
    const isHost = socket.id === room.hostId;
    $("start").classList.toggle("hidden", !isHost);
    $("start").disabled = room.players.length < 2;
    $("lobbyHint").textContent = isHost ? (room.players.length < 2 ? "Attends au moins un autre joueur." : "Tout le monde est là ? À toi de lancer !") : "En attente du lancement par l'animateur…";
  } else if (room.status === "playing") {
    show("game");
    renderQuestion();
    renderScores();
    renderJokerFeed();
  } else if (room.status === "reveal") {
    show("reveal");
    renderReveal();
    renderScores();
    renderJokerFeed();
  } else if (room.status === "finished") {
    show("finished");
    const sorted = [...room.players].sort((a, b) => b.score - a.score || b.correctCount - a.correctCount);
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
    $("answers").innerHTML = q.a.map((a, i) => `<button class="answer" data-choice="${i}"><span>${"ABCD"[i]}</span>${esc(a)}</button>`).join("");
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
  document.querySelectorAll(".answer").forEach((b) => { b.classList.toggle("removed", removed.includes(+b.dataset.choice)); });
  const p = room.players.find((x) => x.id === socket.id);
  document.querySelectorAll("[data-joker]").forEach((b) => {
    const key = b.dataset.joker;
    b.classList.toggle("used", !p?.jokers?.[key]);
    b.disabled = answered || !p?.jokers?.[key];
  });
  clearInterval(ticker);
  ticker = setInterval(() => {
    const left = Math.max(0, Math.ceil((q.endsAt - Date.now()) / 1000));
    $("clock").textContent = left;
    $("meterFill").style.width = (left / 20 * 100) + "%";
    if (left <= 5) $("clock").style.color = "#ff8585";
    else $("clock").style.color = "";
  }, 200);
  $("clock").textContent = Math.max(0, Math.ceil((q.endsAt - Date.now()) / 1000));
}

document.querySelectorAll("[data-joker]").forEach((b) => {
  const help = JOKER_HELP[b.dataset.joker];
  if (help) b.title = help;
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
    document.querySelectorAll(".answer").forEach((b) => { b.classList.toggle("removed", removed.includes(+b.dataset.choice)); });
    $("jokerNote").textContent = "Deux mauvaises réponses ont été éliminées.";
  }
});
socket.on("joker:message", toast);

function formatUsedJokers(usedList) {
  if (!usedList || !usedList.length) return "aucun joker utilisé";
  return "jokers utilisés : " + usedList.map((k) => JOKER_LABEL[k] || k).join(", ");
}

function renderScores() {
  const sorted = [...room.players].sort((a, b) => b.score - a.score || b.correctCount - a.correctCount);
  $("scores").innerHTML = sorted.map((p, i) => scoreLine(p, i)).join("");
  $("answered").textContent = `${room.answerCount}/${room.players.length} réponses reçues`;
}

function renderJokerFeed() {
  const el = $("jokerFeed");
  if (!el) return;
  const feed = room.jokerFeed || [];
  if (!feed.length) {
    el.textContent = "Aucun joker utilisé pour l'instant.";
    return;
  }
  el.innerHTML = feed.map((item) => `<div>• <b>${esc(item.playerName)}</b> → ${esc(JOKER_LABEL[item.joker] || item.joker)}${item.detail ? " (" + esc(item.detail) + ")" : ""}</div>`).join("");
}

function scoreLine(p, i) {
  const ok = p.correctCount ?? 0;
  const streak = p.streak >= 2 ? ` · 🔥${p.streak}` : "";
  const used = formatUsedJokers(p.usedJokers);
  return `<div class="scoreline"><div><span>${["🥇", "🥈", "🥉"][i] || "•"} ${esc(p.name)}</span><div class="muted tiny">✓ ${ok} bonne${ok > 1 ? "s" : ""} réponse${ok > 1 ? "s" : ""}${streak} · ${esc(used)}</div></div><b>${p.score} pts</b></div>`;
}

function renderReveal() {
  if (!room.result) return;
  clearInterval(ticker);
  $("revealTitle").textContent = "La bonne réponse : " + room.question.a[room.result.correct];
  $("explanation").textContent = room.result.why;
  $("roundScores").innerHTML = [...room.result.rows].sort((a, b) => b.score - a.score).map((p) => `<div class="scoreline"><span>${esc(p.name)} ${p.correct ? "✓" : "—"} (total ✓ ${p.correctCount ?? 0})</span><b>+${p.points} · ${p.score} pts</b></div>`).join("");
  const endRound = room.roundQuestion === 10;
  $("nextHint").textContent = endRound ? (room.roundIndex === 4 ? "Dernière question de la partie !" : "Fin de manche : le classement continue, prochaine manche dans quelques secondes…") : "La prochaine question arrive automatiquement…";
}

function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

const socket = io();
const $ = (id) => document.getElementById(id);
let room = null, answered = false, removed = [], ticker = null, shownQuestion = null;
const sections = ["home", "lobby", "game", "checkpoint", "reveal", "finished"];

const JOKER_LABEL = {
  fifty: "50/50",
  time: "+15s",
  double: "×2",
  steal: "Vol",
  shield: "Bouclier"
};

function show(id) {
  sections.forEach((x) => $(x)?.classList.toggle("hidden", x !== id));
}

function toast(msg) {
  const el = $("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add("hidden"), 2800);
}

function hostNickname() {
  return ($("nickname")?.value || "").trim();
}

function guestNickname() {
  return ($("joinNickname")?.value || "").trim() || hostNickname();
}

$("create").onclick = () => {
  const name = hostNickname();
  if (!name) return toast("Entre ton pseudo d'animateur.");
  socket.emit("room:create", { name }, (r) => {
    if (!r?.ok) toast(r?.error || "Erreur création.");
    else toast("Salon créé !");
  });
};

$("join").onclick = () => {
  const code = ($("roomcode")?.value || "").trim();
  const name = guestNickname();
  if (!code) return toast("Entre le code à 6 chiffres.");
  if (!name) return toast("Entre un pseudo pour rejoindre la partie.");
  socket.emit("room:join", { code, name }, (r) => {
    if (!r?.ok) toast(r?.error || "Impossible de rejoindre.");
  });
};

$("start").onclick = () => socket.emit("game:start");
$("hostNext").onclick = () => socket.emit("host:next");
$("hostNextFromReveal").onclick = () => socket.emit("host:next");
$("hostCheckpoint").onclick = () => socket.emit("host:checkpoint");
$("hostCheckpointFromReveal").onclick = () => socket.emit("host:checkpoint");
$("hostResume").onclick = () => socket.emit("host:resume");
$("hostFinish").onclick = () => socket.emit("host:finish");

socket.on("room:update", (r) => {
  room = r;
  renderRoom();
});

function isHost() {
  return !!(room && socket.id === room.hostId);
}

function renderRoom() {
  if (!room) return;
  const host = isHost();

  if (room.status === "lobby") {
    show("lobby");
    $("codeDisplay").textContent = room.code;
    $("players").innerHTML = room.players
      .map((p) => `<div class="player"><span>${esc(p.name)} ${p.id === room.hostId ? "👑" : ""}</span><b>Prêt</b></div>`)
      .join("");
    $("hostJokerBrief")?.classList.toggle("hidden", !host);
    $("start").classList.toggle("hidden", !host);
    $("start").disabled = room.players.length < 2;
    $("lobbyHint").textContent = host
      ? (room.players.length < 2 ? "Attends au moins un autre joueur." : "Tout le monde est prêt ? Lance la partie.")
      : "En attente du lancement par l'animateur…";
  } else if (room.status === "playing") {
    show("game");
    $("hostControls").classList.toggle("hidden", !host);
    renderQuestion();
    renderScores();
    renderJokerFeed();
  } else if (room.status === "checkpoint") {
    show("checkpoint");
    renderCheckpoint(host);
  } else if (room.status === "reveal") {
    show("reveal");
    renderReveal(host);
    renderScores();
    renderJokerFeed();
  } else if (room.status === "finished") {
    show("finished");
    const sorted = [...room.players].sort((a, b) => b.score - a.score || b.correctCount - a.correctCount);
    $("winner").textContent = (sorted[0]?.name || "Quelqu'un") + " remporte la partie !";
    $("finalScores").innerHTML = sorted.map((p, i) => scoreLine(p, i)).join("");
  }
}

function renderCheckpoint(host) {
  clearInterval(ticker);
  const sorted = [...room.players].sort((a, b) => b.score - a.score || b.correctCount - a.correctCount);
  $("checkpointScores").innerHTML = sorted.map((p, i) => scoreLine(p, i)).join("");
  $("checkpointJokers").innerHTML = sorted
    .map((p) => {
      const restants = Object.entries(p.jokers || {})
        .filter(([, ok]) => ok)
        .map(([k]) => JOKER_LABEL[k] || k);
      const utilises = (p.usedJokers || []).map((k) => JOKER_LABEL[k] || k);
      return `<div class="scoreline"><div><b>${esc(p.name)}</b><div class="muted tiny">Restants : ${restants.length ? restants.join(", ") : "aucun"} · Utilisés : ${utilises.length ? utilises.join(", ") : "aucun"}</div></div></div>`;
    })
    .join("");
  $("checkpointHostActions").classList.toggle("hidden", !host);
  $("checkpointWait").classList.toggle("hidden", host);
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
  $("round").textContent = `MANCHE ${q.roundIndex + 1}/5 · QUESTION ${q.roundQuestion}/${room.totalQuestions}`;
  $("roundTitle").textContent = q.roundTitle + (q.roundIndex === 4 ? " · FINALE ×2" : "");
  $("category").textContent = q.cat.toUpperCase();
  $("level").textContent = ["", "FACILE", "MOYEN", "DIFFICILE"][q.level] || "";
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
    b.classList.toggle("used", !p?.jokers?.[key]);
    b.disabled = answered || !p?.jokers?.[key];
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

function formatUsedJokers(usedList) {
  if (!usedList || !usedList.length) return "aucun joker utilisé";
  return "utilisés : " + usedList.map((k) => JOKER_LABEL[k] || k).join(", ");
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
  el.innerHTML = feed
    .map((item) => `<div>• <b>${esc(item.playerName)}</b> → ${esc(JOKER_LABEL[item.joker] || item.joker)}${item.detail ? " (" + esc(item.detail) + ")" : ""}</div>`)
    .join("");
}

function scoreLine(p, i) {
  const ok = p.correctCount ?? 0;
  const streak = p.streak >= 2 ? ` · 🔥${p.streak}` : "";
  const used = formatUsedJokers(p.usedJokers);
  return `<div class="scoreline"><div><span>${["🥇", "🥈", "🥉"][i] || "•"} ${esc(p.name)}</span><div class="muted tiny">✓ ${ok} · ${esc(used)}${streak}</div></div><b>${p.score} pts</b></div>`;
}

function renderReveal(host) {
  if (!room.result) return;
  clearInterval(ticker);
  $("revealTitle").textContent = "La bonne réponse : " + room.question.a[room.result.correct];
  $("explanation").textContent = room.result.why;
  $("roundScores").innerHTML = [...room.result.rows]
    .sort((a, b) => b.score - a.score)
    .map((p) => `<div class="scoreline"><span>${esc(p.name)} ${p.correct ? "✓" : "—"}</span><b>+${p.points} · ${p.score} pts</b></div>`)
    .join("");
  $("revealHostActions").classList.toggle("hidden", !host);
  $("nextHint").textContent = host
    ? "Choisis l'étape suivante ci-dessus."
    : "L'animateur va passer à la question suivante…";
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

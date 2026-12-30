const socket = io();
const $ = (id) => document.getElementById(id);
let room = null, answered = false, removed = [], ticker = null, shownQuestion = null, lastTickSec = null;
let soundEnabled = false, audioCtx = null, tvMode = false;
const sections = ["home", "lobby", "game", "review", "checkpoint", "reveal", "finished"];

const JOKER_LABEL = {
  fifty: "50/50",
  double: "×2",
  chrono: "Chrono -10s"
};

function beep(freq = 660, duration = 0.09, type = "sine", gainVal = 0.08) {
  if (!soundEnabled) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = gainVal;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (_) {}
}

$("soundToggle").onclick = () => {
  soundEnabled = !soundEnabled;
  $("soundToggle").textContent = soundEnabled ? "🔊 Son ON" : "🔇 Son OFF";
  if (soundEnabled) beep(880, 0.08, "triangle", 0.07);
};

$("tvToggle").onclick = () => {
  tvMode = !tvMode;
  document.body.classList.toggle("tv-mode", tvMode);
  $("tvToggle").textContent = tvMode ? "📱 Vue Joueur" : "📺 Mode TV";
};

function show(id) {
  let el = $(id);
  if (!el && id === "review") {
    const main = document.querySelector("main.shell") || document.body;
    el = document.createElement("section");
    el.id = "review";
    el.className = "panel hidden";
    el.innerHTML = `
      <div class="eyebrow">VALIDATION ORTHOGRAPHE · ANIMATEUR</div>
      <h2>Réponses libres à valider</h2>
      <p class="muted tiny" id="reviewExpected"></p>
      <div id="reviewList" class="players"></div>
      <div id="reviewActions" class="hidden" style="margin-top:12px;">
        <button id="confirmReview" class="primary" type="button">Valider les points</button>
      </div>
      <p class="muted tiny" id="reviewWait">En attente de la validation de l'animateur…</p>
    `;
    main.appendChild(el);
    $("confirmReview").onclick = () => socket.emit("host:review:confirm");
  }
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

function hostNickname() { return ($("nickname")?.value || "").trim(); }
function guestNickname() { return ($("joinNickname")?.value || "").trim() || hostNickname(); }

$("create").onclick = () => {
  const name = hostNickname();
  if (!name) return toast("Entre ton pseudo d'animateur.");
  socket.emit("room:create", { name }, (r) => {
    if (!r?.ok) toast(r?.error || "Erreur création.");
    else toast("Salon créé (animateur hors jeu).");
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
  const prevStatus = room?.status;
  room = r;
  if (prevStatus !== "reveal" && r.status === "reveal") {
    beep(987.77, 0.14, "triangle", 0.08);
  } else if (prevStatus !== "finished" && r.status === "finished") {
    beep(523.25, 0.12, "triangle", 0.08);
    setTimeout(() => beep(659.25, 0.12, "triangle", 0.08), 120);
    setTimeout(() => beep(783.99, 0.22, "triangle", 0.09), 240);
  }
  renderRoom();
});

function isHost() { return !!(room && socket.id === room.hostId); }

function renderRoundSteps(activeIdx) {
  const steps = $("roundSteps")?.children;
  if (!steps) return;
  Array.from(steps).forEach((el, i) => {
    el.classList.toggle("done", i < activeIdx);
    el.classList.toggle("active", i === activeIdx);
  });
}

function renderRoom() {
  if (!room) return;
  const host = isHost();
  $("tvToggle")?.classList.toggle("hidden", !host);

  if (room.status === "lobby") {
    show("lobby");
    $("codeDisplay").textContent = room.code;
    const hostLine = room.hostPlayer
      ? `<div class="player"><span>👑 ${esc(room.hostPlayer.name)} (Animateur)</span><b>Hors jeu</b></div>`
      : "";
    const playerLines = room.players
      .map((p) => `<div class="player"><span>${esc(p.name)}</span><b>Prêt</b></div>`)
      .join("");
    $("players").innerHTML = hostLine + playerLines;
    $("hostJokerBrief")?.classList.toggle("hidden", !host);
    $("start").classList.toggle("hidden", !host);
    $("start").disabled = room.players.length < 1;
    $("lobbyHint").textContent = host
      ? (room.players.length < 1 ? "Attends qu'au moins un joueur rejoigne." : "Tout le monde est prêt ? Lance la partie.")
      : "En attente du lancement par l'animateur…";
  } else if (room.status === "playing") {
    show("game");
    $("hostControls").classList.toggle("hidden", !host);
    renderRoundSteps(room.roundIndex);
    renderQuestion();
    renderScores();
    renderJokerFeed();
  } else if (room.status === "review") {
    show("review");
    renderReview(host);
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

function renderReview(host) {
  clearInterval(ticker);
  const pr = room.pendingReview;
  if (!pr) return;
  $("reviewExpected").textContent = `Réponse attendue : ${pr.answerText} — ${pr.why}`;
  $("reviewList").innerHTML = pr.entries
    .map((e) => {
      const badge = e.approved ? "✓ Point accordé" : "✕ Refusé";
      const controls = host
        ? `<div style="display:flex;gap:6px;">
             <button type="button" class="secondary tiny" data-rev-id="${esc(e.id)}" data-rev-ok="1">✓</button>
             <button type="button" class="secondary tiny" data-rev-id="${esc(e.id)}" data-rev-ok="0">✕</button>
           </div>`
        : `<b>${badge}</b>`;
      return `<div class="player"><div><b>${esc(e.name)}</b> : <span>${esc(e.text || "(aucune réponse)")}</span> <span class="muted tiny">(${badge})</span></div>${controls}</div>`;
    })
    .join("");
  if (host) {
    document.querySelectorAll("[data-rev-id]").forEach((btn) => {
      btn.onclick = () => {
        socket.emit("host:review:toggle", {
          playerId: btn.dataset.revId,
          approved: btn.dataset.revOk === "1"
        });
      };
    });
  }
  $("reviewActions").classList.toggle("hidden", !host);
  $("reviewWait").classList.toggle("hidden", host);
}

function renderCheckpoint(host) {
  clearInterval(ticker);
  const sorted = [...room.players].sort((a, b) => b.score - a.score || b.correctCount - a.correctCount);
  $("checkpointScores").innerHTML = sorted.map((p, i) => scoreLine(p, i)).join("");
  $("checkpointJokers").innerHTML = sorted
    .map((p) => {
      const restants = Object.entries(p.jokers || {}).filter(([, ok]) => ok).map(([k]) => JOKER_LABEL[k] || k);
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
  const host = isHost();
  if (shownQuestion !== q.number) {
    shownQuestion = q.number;
    lastTickSec = null;
    answered = room.answeredBy.includes(socket.id);
    removed = [];
    $("jokerNote").textContent = "";
    $("answers").innerHTML = "";
    beep(587.33, 0.08, "sine", 0.06);
  }
  const basePts = q.level === 3 ? 2 : 1;
  $("round").textContent = `MANCHE ${q.roundIndex + 1}/5 · QUESTION ${q.roundQuestion}/10 (total ${q.number}/${room.totalQuestions})`;
  $("roundTitle").textContent = q.roundTitle;
  $("roundRule").textContent = q.type === "open" ? "RÉPONSE LIBRE · 50/50 & CHRONO -10S BLOQUÉS" : (q.roundIndex === 4 ? "FINALE · ×2 AU PLUS RAPIDE" : "BARÈME STANDARD");
  $("category").textContent = q.cat.toUpperCase();
  $("level").textContent = `${["", "FACILE", "MOYEN", "DIFFICILE"][q.level] || ""} · ${basePts} PT${basePts > 1 ? "S" : ""}`;
  $("question").textContent = q.q;

  if (!$("answers").children.length) {
    if (host) {
      $("answers").innerHTML = `<div class="muted tiny">Tu es animateur (hors jeu) : observe les réponses en direct et contrôle le plateau.</div>`;
    } else if (q.type === "open") {
      $("answers").innerHTML = `
        <div class="open-answer">
          <input id="openInput" maxlength="80" placeholder="Écris ta réponse ici..." autocomplete="off">
          <button id="openSubmit" class="primary" type="button">Valider</button>
        </div>
      `;
      const sendOpen = () => {
        const inp = $("openInput");
        const text = (inp?.value || "").trim();
        if (answered || !text) return toast("Écris une réponse avant de valider.");
        answered = true;
        beep(740, 0.06, "sine", 0.06);
        socket.emit("answer:submit", { text });
        inp.disabled = true;
        $("openSubmit").disabled = true;
      };
      $("openSubmit").onclick = sendOpen;
      $("openInput").onkeydown = (e) => { if (e.key === "Enter") sendOpen(); };
    } else {
      $("answers").innerHTML = q.a
        .map((a, i) => `<button class="answer" data-choice="${i}"><span>${"ABCD"[i]}</span>${esc(a)}</button>`)
        .join("");
      document.querySelectorAll(".answer").forEach((b) => {
        b.onclick = () => {
          if (answered || removed.includes(+b.dataset.choice)) return;
          answered = true;
          b.classList.add("selected");
          beep(740, 0.06, "sine", 0.06);
          socket.emit("answer:submit", { choice: +b.dataset.choice });
          document.querySelectorAll(".answer").forEach((x) => (x.disabled = true));
        };
      });
    }
  }

  document.querySelectorAll(".answer").forEach((b) => {
    b.classList.toggle("removed", removed.includes(+b.dataset.choice));
  });

  const p = room.players.find((x) => x.id === socket.id);
  document.querySelectorAll("[data-joker]").forEach((b) => {
    const key = b.dataset.joker;
    const blockedByType = q.type === "open" && (key === "fifty" || key === "chrono");
    b.classList.toggle("used", !host && !p?.jokers?.[key]);
    b.disabled = host || answered || blockedByType || !p?.jokers?.[key];
  });

  clearInterval(ticker);
  const updateClock = () => {
    const left = Math.max(0, Math.ceil((q.endsAt - Date.now()) / 1000));
    $("clock").textContent = left;
    $("meterFill").style.width = (left / 25) * 100 + "%";
    const urgent = left > 0 && left <= 5;
    $("clock").classList.toggle("urgent", urgent);
    $("clock").style.color = urgent ? "#ff8585" : "";
    if (urgent && left !== lastTickSec) {
      lastTickSec = left;
      beep(1046.5, 0.04, "square", 0.03);
    }
  };
  updateClock();
  ticker = setInterval(updateClock, 200);
}

document.querySelectorAll("[data-joker]").forEach((b) => {
  b.onclick = () => {
    if (isHost()) return;
    const joker = b.dataset.joker;
    if (room?.question?.type === "open" && (joker === "fifty" || joker === "chrono")) {
      return toast("Indisponible en réponse libre.");
    }
    beep(880, 0.08, "triangle", 0.07);
    socket.emit("joker:use", { joker });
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
  $("revealTitle").textContent = "La bonne réponse : " + (room.result.answerText ?? room.question.a[room.result.correct]);
  $("explanation").textContent = room.result.why;
  $("roundScores").innerHTML = [...room.result.rows]
    .sort((a, b) => b.score - a.score)
    .map((p) => {
      const rep = p.text ? ` — « ${esc(p.text)} »` : "";
      return `<div class="scoreline"><span>${esc(p.name)}${rep} ${p.correct ? "✓" : "—"}${p.fastest ? " ⚡" : ""}</span><b>+${p.points} · ${p.score} pts</b></div>`;
    })
    .join("");
  $("revealHostActions").classList.toggle("hidden", !host);
  $("nextHint").textContent = host ? "Choisis l'étape suivante ci-dessus." : "L'animateur va passer à la question suivante…";
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

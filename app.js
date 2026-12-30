const socket = io();
const $ = (id) => document.getElementById(id);
let room = null, answered = false, removed = [], ticker = null, shownQuestion = null, lastTickSec = null;
let soundEnabled = false, audioCtx = null, tvMode = false;
const sections = ["home", "lobby", "game", "review", "checkpoint", "reveal", "finished"];

const JOKER_LABEL = {
  fifty: "✂️ 50/50",
  double: "✨ ×2",
  chrono: "⚡ -10s"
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
function guestNickname() { return ($("joinNickname")?.value || "").trim() || host

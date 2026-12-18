import { DEFAULT_CONFIG, THEMES, THEME_KEYS, encodeConfig, decodeConfig, getPhrasesForName } from "./data.js";
import { AudioEngine } from "./audioEngine.js";
import { RoseEngine } from "./roseEngine.js";

// Register Service Worker for Installable Offline PWA
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

let config = { ...DEFAULT_CONFIG };
const params = new URLSearchParams(window.location.search);

if (params.get("d")) {
  const parsed = decodeConfig(params.get("d"));
  if (parsed) config = { ...config, ...parsed };
} else if (params.get("name")) {
  config.name = params.get("name").slice(0, 28);
}

const audio = new AudioEngine();
audio.setMood(config.music);

// DOM references
const $ = (id) => document.getElementById(id);
const termBody = $("termBody");

function logTerm(html) {
  const div = document.createElement("div");
  div.className = "term-line";
  div.innerHTML = html;
  termBody.appendChild(div);
  while (termBody.children.length > 35) termBody.removeChild(termBody.firstChild);
  termBody.scrollTop = termBody.scrollHeight;
}

function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2500);
}

function applyThemeToDOM(key) {
  const t = THEMES[key] || THEMES.crimson;
  const r = document.documentElement.style;
  r.setProperty("--bg", t.bg);
  r.setProperty("--accent", t.accent);
  r.setProperty("--accent-soft", t.accentSoft);
  r.setProperty("--accent-glow", t.glow);
}

function syncBranding() {
  const cleanName = config.name || "Aradhya Sahu";
  const phrases = getPhrasesForName(cleanName);
  document.title = `${cleanName} — Living 3D Rose`;
  $("brandNameHighlight").textContent = `"${cleanName}"`;
  $("brandSubtitle").textContent = config.subtitle;
  $("termCmd").textContent = `~/${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-rose $ npm run bloom`;
  $("loveQuoteText").innerHTML = (config.quote || "").replace(/\n/g, "<br />");
  $("letterRecipient").textContent = cleanName;
  $("letterSign").textContent = config.signature || "— Forever Yours";
  $("statScripts").textContent = phrases.length;
  $("lockTitle").textContent = `For ${cleanName}`;
}

applyThemeToDOM(config.theme);
syncBranding();

// Passcode Gate if configured
if (config.passcode && config.passcode.trim() !== "") {
  $("lockScreen").classList.remove("hidden");
  const unlock = () => {
    if ($("lockInput").value.trim().toLowerCase() === config.passcode.trim().toLowerCase()) {
      $("lockScreen").classList.add("hidden");
      audio.start();
      $("btnMusic").classList.add("active");
    } else {
      $("lockError").textContent = "Incorrect passcode — try again.";
    }
  };
  $("lockUnlockBtn").addEventListener("click", unlock);
  $("lockInput").addEventListener("keydown", (e) => { if (e.key === "Enter") unlock(); });
}

// Initialize 3D Botanical Rose Engine
const rose = new RoseEngine($("roseCanvas"), {
  onStageChange(stage) {
    document.querySelectorAll(".pill").forEach((b) => {
      b.classList.toggle("active", b.dataset.stage === stage);
    });
    $("loveQuoteBox").classList.toggle("hidden", stage !== "love");

    if (stage === "bud") {
      logTerm(`<span class="k">bud</span> weaving 42 golden-angle petal layers for <span class="ok">${config.name}</span>`);
    } else if (stage === "stem") {
      logTerm(`<span class="k">stem</span> growing emerald stalk · calyx · 5 sepals · 2 veined leaves`);
    } else if (stage === "bloom") {
      logTerm(`<span class="k">bloom</span> unfurling ${rose.totalInstances.toLocaleString()} whispers <span class="dim">outer → inner</span>`);
      audio.playChime();
    } else if (stage === "read") {
      logTerm(`<span class="k">macro pass</span> · depth focus on · reading scripts`);
    } else if (stage === "love") {
      logTerm(`<span class="ok">✓ ${rose.totalInstances.toLocaleString()} whispers · 1 eternal rose · ${config.name}</span>`);
      $("termStatusText").textContent = "bloomed";
      audio.playChime();
    }
  },

  onReadPhrase(item) {
    const spot = $("readSpotlight");
    const card = $("nowReadingCard");
    if (!item) {
      spot.classList.add("hidden");
      card.classList.add("hidden");
      return;
    }
    spot.classList.remove("hidden");
    card.classList.remove("hidden");

    const big = $("readBigText");
    big.style.animation = "none";
    void big.offsetWidth;
    big.style.animation = "";
    big.textContent = item.text;

    $("nrLang").textContent = item.lang;
    $("nrScript").textContent = item.text;
    $("nrMean").textContent = `"${config.name}" · ${item.note}`;

    logTerm(`<span class="k">read</span> ${item.lang.toLowerCase()} · <span class="dim">${item.text}</span>`);
  },

  onTick(t, wovenCount, scriptCount) {
    $("statCount").textContent = wovenCount.toLocaleString();
    $("statScripts").textContent = scriptCount;
    const mins = String(Math.floor(t / 60)).padStart(2, "0");
    const secs = String(Math.floor(t % 60)).padStart(2, "0");
    $("hudClock").textContent = `${mins}:${secs}`;
  },

  onManualChange(isManual) {
    $("resumeCinemaBtn").classList.toggle("hidden", !isManual);
  },

  onBurst() {
    audio.playChime();
  }
});

rose.setTheme(config.theme);
rose.setName(config.name);
$("brandTitle").innerHTML = `${rose.totalInstances.toLocaleString()} ways to write <span id="brandNameHighlight">"${config.name}"</span>`;
logTerm(`<span class="dim">• initializing WebGL2 botanical rose engine...</span>`);
logTerm(`<span class="k">target</span> <span class="ok">${config.name}</span> · double-tap anywhere for stardust`);

// Stage Pill Clicks
document.querySelectorAll(".pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    rose.jumpToStage(btn.dataset.stage);
    $("termStatusText").textContent = "running";
  });
});

$("resumeCinemaBtn").addEventListener("click", () => rose.resumeCinema());

// Dock Controls
$("btnPlayPause").addEventListener("click", () => {
  rose.paused = !rose.paused;
  $("btnPlayPause").textContent = rose.paused ? "▶" : "⏸";
  showToast(rose.paused ? "Paused" : "Playing");
});

const SPEEDS = [0.45, 0.7, 1.0, 1.45];
let speedIdx = 1;
$("btnSpeed").addEventListener("click", () => {
  speedIdx = (speedIdx + 1) % SPEEDS.length;
  rose.speed = SPEEDS[speedIdx];
  $("btnSpeed").textContent = `${rose.speed}x`;
  showToast(`Animation Speed: ${rose.speed}x`);
});

$("btnMusic").addEventListener("click", () => {
  const playing = audio.toggle();
  $("btnMusic").classList.toggle("active", playing);
  showToast(playing ? `Music On (${config.music})` : "Music Muted");
});

$("btnTheme").addEventListener("click", () => {
  const idx = (THEME_KEYS.indexOf(config.theme) + 1) % THEME_KEYS.length;
  config.theme = THEME_KEYS[idx];
  applyThemeToDOM(config.theme);
  rose.setTheme(config.theme);
  showToast(`Theme: ${THEMES[config.theme].label}`);
});

// Typewriter Wax-Sealed Shayari Letter
let letterTimer = null;
$("btnLetter").addEventListener("click", () => {
  $("letterModal").classList.remove("hidden");
  const box = $("letterBody");
  box.textContent = "";
  clearInterval(letterTimer);
  const full = config.letter || "";
  let i = 0;
  letterTimer = setInterval(() => {
    if (i < full.length) {
      box.textContent += full.charAt(i++);
    } else {
      clearInterval(letterTimer);
    }
  }, 26);
});

// HD Snapshot Export
$("btnSnap").addEventListener("click", () => {
  const dataUrl = rose.captureSnapshot(`For ${config.name}`);
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `${config.name.toLowerCase().replace(/\s+/g, "-")}-rose.png`;
  a.click();
  showToast("HD Rose Snapshot Saved!");
});

// Toggle Terminal for Pure Fullscreen
$("btnToggleTerm").addEventListener("click", () => {
  document.body.classList.toggle("term-hidden");
  $("btnToggleTerm").classList.toggle("active", document.body.classList.contains("term-hidden"));
});

// Creator Studio (?edit=true)
function openStudio() {
  $("inName").value = config.name;
  $("inSub").value = config.subtitle;
  $("inQuote").value = config.quote;
  $("inLetter").value = config.letter;
  $("inTheme").value = config.theme;
  $("inMusic").value = config.music;
  $("inSign").value = config.signature;
  $("inPass").value = config.passcode || "";
  $("shareResult").classList.add("hidden");
  $("studioModal").classList.remove("hidden");
}

$("btnStudio").addEventListener("click", openStudio);

function readStudioForm() {
  return {
    name: $("inName").value.trim() || "Aradhya Sahu",
    subtitle: $("inSub").value.trim() || "one rose · 24 scripts · pure code",
    quote: $("inQuote").value.trim() || DEFAULT_CONFIG.quote,
    letter: $("inLetter").value.trim() || DEFAULT_CONFIG.letter,
    theme: $("inTheme").value,
    music: $("inMusic").value,
    signature: $("inSign").value.trim() || "— Forever Yours",
    passcode: $("inPass").value.trim()
  };
}

function applyStudioConfig(next) {
  config = next;
  applyThemeToDOM(config.theme);
  audio.setMood(config.music);
  rose.setTheme(config.theme);
  rose.setName(config.name);
  syncBranding();
  $("brandTitle").innerHTML = `${rose.totalInstances.toLocaleString()} ways to write <span id="brandNameHighlight">"${config.name}"</span>`;
  rose.jumpToStage("bud");
}

$("btnApplyPreview").addEventListener("click", () => {
  applyStudioConfig(readStudioForm());
  $("studioModal").classList.add("hidden");
  showToast("Preview Updated ✨");
});

$("btnGenLink").addEventListener("click", () => {
  const next = readStudioForm();
  applyStudioConfig(next);
  const token = encodeConfig(next);
  const base = window.location.origin + window.location.pathname;
  const shareUrl = `${base}?d=${token}`;

  $("shareUrlBox").value = shareUrl;
  $("shareResult").classList.remove("hidden");
  $("btnWhatsapp").href = `https://wa.me/?text=${encodeURIComponent(`I made a living 3D rose just for you, ${next.name} 🌹✨\n${shareUrl}`)}`;

  if (navigator.clipboard) {
    navigator.clipboard.writeText(shareUrl).catch(() => {});
  }
  showToast("Private Share Link Copied!");
});

// Close Modals
document.querySelectorAll("[data-close]").forEach((btn) => {
  btn.addEventListener("click", () => {
    $(btn.dataset.close).classList.add("hidden");
  });
});

if (params.get("edit") === "true") {
  openStudio();
}

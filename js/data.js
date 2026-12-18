export const DEFAULT_CONFIG = {
  name: "Aradhya Sahu",
  subtitle: "one rose · 24 scripts · pure code",
  quote: "Some names don't belong on paper,\nthey belong woven into an eternal rose.",
  letter:
    "Har pankhudi mein bas tumhara hi naam likha hai, Aradhya...\n\nDuniya ki hazaaron zubaanon mein pyaar ke alag-alag lafz honge, par mere liye har khoobsurat ehsaas ka sirf ek hi naam hai — Aradhya Sahu.\n\nYeh gulaab kabhi murjhayega nahi, bilkul us ehsaas ki tarah jo tumhare hone se dil mein khilta hai.",
  signature: "— Woven forever in petals & code",
  theme: "crimson",
  music: "piano",
  passcode: ""
};

export const THEMES = {
  crimson: {
    label: "Crimson Velvet",
    bg: "#050205",
    accent: "#ff477e",
    accentSoft: "#ff9ebb",
    glow: "rgba(255, 71, 126, 0.48)",
    innerPetal: [0.46, 0.02, 0.14],
    midPetal: [0.96, 0.24, 0.48],
    outerPetal: [1.0, 0.72, 0.82],
    tipFrost: [1.0, 0.96, 0.98],
    stemDark: [0.09, 0.36, 0.22],
    stemBright: [0.38, 0.88, 0.56],
    sparkle: [1.0, 0.78, 0.88]
  },
  sakura: {
    label: "Blush Sakura",
    bg: "#070308",
    accent: "#ff80bf",
    accentSoft: "#ffd1ea",
    glow: "rgba(255, 128, 191, 0.46)",
    innerPetal: [0.76, 0.16, 0.42],
    midPetal: [1.0, 0.55, 0.76],
    outerPetal: [1.0, 0.86, 0.93],
    tipFrost: [1.0, 0.98, 1.0],
    stemDark: [0.14, 0.42, 0.28],
    stemBright: [0.54, 0.92, 0.68],
    sparkle: [1.0, 0.9, 0.96]
  },
  sapphire: {
    label: "Midnight Sapphire",
    bg: "#02040a",
    accent: "#38bdf8",
    accentSoft: "#bae6fd",
    glow: "rgba(56, 189, 248, 0.48)",
    innerPetal: [0.04, 0.12, 0.52],
    midPetal: [0.14, 0.54, 0.98],
    outerPetal: [0.58, 0.88, 1.0],
    tipFrost: [0.94, 0.99, 1.0],
    stemDark: [0.06, 0.32, 0.36],
    stemBright: [0.28, 0.85, 0.78],
    sparkle: [0.75, 0.94, 1.0]
  },
  gold: {
    label: "Royal 24K Gold",
    bg: "#070501",
    accent: "#f59e0b",
    accentSoft: "#fde68a",
    glow: "rgba(245, 158, 11, 0.48)",
    innerPetal: [0.46, 0.22, 0.02],
    midPetal: [0.96, 0.68, 0.14],
    outerPetal: [1.0, 0.88, 0.48],
    tipFrost: [1.0, 0.98, 0.86],
    stemDark: [0.18, 0.36, 0.14],
    stemBright: [0.55, 0.8, 0.34],
    sparkle: [1.0, 0.92, 0.62]
  },
  lavender: {
    label: "Lavender Dream",
    bg: "#06030a",
    accent: "#c084fc",
    accentSoft: "#e9d5ff",
    glow: "rgba(192, 132, 252, 0.48)",
    innerPetal: [0.32, 0.08, 0.54],
    midPetal: [0.72, 0.38, 0.98],
    outerPetal: [0.9, 0.76, 1.0],
    tipFrost: [0.98, 0.95, 1.0],
    stemDark: [0.12, 0.38, 0.3],
    stemBright: [0.44, 0.88, 0.68],
    sparkle: [0.92, 0.82, 1.0]
  },
  sunset: {
    label: "Sunset Ember",
    bg: "#080302",
    accent: "#fb7185",
    accentSoft: "#fed7aa",
    glow: "rgba(251, 113, 133, 0.48)",
    innerPetal: [0.58, 0.08, 0.14],
    midPetal: [0.99, 0.38, 0.32],
    outerPetal: [1.0, 0.76, 0.56],
    tipFrost: [1.0, 0.95, 0.88],
    stemDark: [0.14, 0.38, 0.2],
    stemBright: [0.48, 0.84, 0.48],
    sparkle: [1.0, 0.84, 0.68]
  }
};

export const THEME_KEYS = Object.keys(THEMES);

// Authentic multi-script renderings specifically crafted for "Aradhya Sahu"
const ARADHYA_SCRIPTS = [
  { lang: "Hindi", text: "आराध्या साहू", note: "Devanagari" },
  { lang: "English", text: "Aradhya Sahu", note: "Classic Serif" },
  { lang: "Urdu", text: "آرادھیا ساہو", note: "Nastaliq Script" },
  { lang: "Japanese", text: "アラディヤ・サフ", note: "Katakana" },
  { lang: "Korean", text: "아라디아 사후", note: "Hangul" },
  { lang: "Bengali", text: "আরাধ্যা সাহু", note: "Bangla Lipi" },
  { lang: "Tamil", text: "ஆராத்யா சாஹு", note: "Tamil Script" },
  { lang: "Telugu", text: "ఆరాధ్య సాహు", note: "Telugu Script" },
  { lang: "Punjabi", text: "ਅਰਾਧਿਆ ਸਾਹੂ", note: "Gurmukhi" },
  { lang: "Gujarati", text: "આરાધ્યા સાહુ", note: "Gujarati Lipi" },
  { lang: "Kannada", text: "ಆರಾಧ್ಯ ಸಾಹು", note: "Kannada Script" },
  { lang: "Malayalam", text: "ആരാധ്യ സാഹു", note: "Malayalam" },
  { lang: "Russian", text: "Арадхья Саху", note: "Cyrillic" },
  { lang: "Greek", text: "Αράντια Σάχου", note: "Hellenic" },
  { lang: "Arabic", text: "أراديا ساهو", note: "Arabic Script" },
  { lang: "Thai", text: "อาราธยา สาหุ", note: "Thai Script" },
  { lang: "Chinese", text: "阿拉迪亚·萨胡", note: "Hanzi" },
  { lang: "French", text: "Chère Aradhya Sahu", note: "Poetic" },
  { lang: "Italian", text: "Mia Aradhya Sahu", note: "Romantic" },
  { lang: "Spanish", text: "Mi Aradhya Sahu", note: "Cariño" },
  { lang: "Sanskrit", text: "आराध्या साहूः", note: "Classical" },
  { lang: "Calligraphy", text: "✦ Aradhya Sahu ✦", note: "Signature" },
  { lang: "Whisper", text: "always Aradhya", note: "Eternal" },
  { lang: "Heartbeat", text: "♥ Aradhya Sahu ♥", note: "Pure Devotion" }
];

export function getPhrasesForName(rawName) {
  const clean = (rawName || "Aradhya Sahu").trim();
  if (clean.toLowerCase() === "aradhya sahu" || clean.toLowerCase() === "aradhya") {
    return ARADHYA_SCRIPTS;
  }
  const first = clean.split(/\s+/)[0] || clean;
  return [
    { lang: "Signature", text: clean, note: "Classic Serif" },
    { lang: "Poetic", text: `✦ ${clean} ✦`, note: "Starlit" },
    { lang: "Devotion", text: `♥ ${clean} ♥`, note: "Heartbeat" },
    { lang: "French", text: `Ma chère ${first}`, note: "Mon Amour" },
    { lang: "Italian", text: `Bellissima ${first}`, note: "Romantic" },
    { lang: "Spanish", text: `Mi vida, ${first}`, note: "Cariño" },
    { lang: "Eternal", text: `forever ${clean}`, note: "Timeless" },
    { lang: "Whisper", text: `only ${first}`, note: "Soft Echo" },
    { lang: "Bloom", text: `for ${clean}`, note: "One Rose" },
    { lang: "Hinglish", text: `bas tum, ${first}`, note: "Dil Se" },
    { lang: "Moonlight", text: `☾ ${clean} ☽`, note: "Nocturne" },
    { lang: "Upper", text: clean.toUpperCase(), note: "Monolith" },
    { lang: "Promise", text: `always ${first}`, note: "Infinite" },
    { lang: "Grace", text: `dear ${clean}`, note: "Handwritten" },
    { lang: "Melody", text: `♪ ${first} ♪`, note: "Serenade" },
    { lang: "Pure", text: `${first} · ${first}`, note: "Echo" }
  ];
}

// UTF-8 safe URL Codec for Zero-Backend Shareable Links
export function encodeConfig(cfg) {
  const json = JSON.stringify(cfg);
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeConfig(token) {
  try {
    let b64 = token.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

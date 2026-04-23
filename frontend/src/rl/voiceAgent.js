let exampleData = [];
let isLoaded = false;
let loadingPromise = null;

/* ----------------------------------
   Load Knowledge Data
----------------------------------- */
async function loadExampleData(force = false) {
  if (loadingPromise && !force) return loadingPromise;

  loadingPromise = (async () => {
    const BACKEND_URL =
      import.meta.env.VITE_BACKEND_URL || window.location.origin;

    const sources = [
      "/assets/example.json",
      `${BACKEND_URL}/api/newexample`
    ];

    let merged = [];

    for (const url of sources) {
      try {
        const res = await fetch(url, { cache: "no-store" });

        if (!res.ok) continue;

        const type = res.headers.get("content-type") || "";
        if (!type.includes("application/json")) continue;

        const json = await res.json();

        if (Array.isArray(json)) {
          merged.push(...json);
        }
      } catch (error) {
        console.warn(`Load failed: ${url}`, error);
      }
    }

    /* fallback from localStorage */
    if (!merged.length) {
      try {
        const saved = localStorage.getItem("exampleData");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) merged = parsed;
        }
      } catch {}
    }

    /* validate */
    merged = merged.filter(
      (item) =>
        item &&
        typeof item.input === "string" &&
        typeof item.response === "string"
    );

    /* deduplicate */
    const map = new Map();

    for (const item of merged) {
      const key = normalize(item.input);
      if (!map.has(key)) map.set(key, item);
    }

    exampleData = [...map.values()];
    isLoaded = true;

    try {
      localStorage.setItem(
        "exampleData",
        JSON.stringify(exampleData)
      );
    } catch {}

    window.exampleData = exampleData;

    return exampleData;
  })();

  return loadingPromise.finally(() => {
    loadingPromise = null;
  });
}

/* auto load */
loadExampleData();

/* ----------------------------------
   Text Utils
----------------------------------- */
function normalize(text = "") {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ");
}

function tokenize(text = "") {
  return normalize(text).split(" ").filter(Boolean);
}

/* ----------------------------------
   Levenshtein Distance
----------------------------------- */
function levenshtein(a = "", b = "") {
  const rows = a.length + 1;
  const cols = b.length + 1;

  const dp = Array.from({ length: rows }, () =>
    Array(cols).fill(0)
  );

  for (let i = 0; i < rows; i++) dp[i][0] = i;
  for (let j = 0; j < cols; j++) dp[0][j] = j;

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 +
            Math.min(
              dp[i - 1][j],
              dp[i][j - 1],
              dp[i - 1][j - 1]
            );
    }
  }

  return dp[a.length][b.length];
}

/* ----------------------------------
   Synonyms
----------------------------------- */
const synonyms = {
  define: ["what is", "explain", "describe", "meaning"],
  computer: ["pc", "laptop", "machine"],
  energy: ["power", "electricity"],
  solar: ["sunlight", "sun"]
};

function applySynonyms(text = "") {
  let output = normalize(text);

  for (const key in synonyms) {
    for (const word of synonyms[key]) {
      const regex = new RegExp(`\\b${word}\\b`, "gi");
      output = output.replace(regex, key);
    }
  }

  return output;
}

/* ----------------------------------
   Similarity Score
----------------------------------- */
function overlapScore(a, b) {
  const wordsA = new Set(tokenize(a));
  const wordsB = new Set(tokenize(b));

  if (!wordsA.size || !wordsB.size) return 0;

  const common = [...wordsA].filter((w) =>
    wordsB.has(w)
  ).length;

  return common / Math.max(wordsA.size, wordsB.size);
}

function score(input, target) {
  const a = applySynonyms(input);
  const b = applySynonyms(target);

  const maxLen = Math.max(a.length, b.length, 1);

  const edit =
    1 - levenshtein(a, b) / maxLen;

  const overlap = overlapScore(a, b);

  return edit * 0.45 + overlap * 0.55;
}

/* ----------------------------------
   Find Matches
----------------------------------- */
function findMatches(input, topN = 3) {
  return exampleData
    .map((item) => ({
      item,
      score: score(input, item.input)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);
}

/* ----------------------------------
   Typing Effect
----------------------------------- */
function streamText(text, onChunk) {
  if (typeof onChunk !== "function") return;

  let index = 0;

  const timer = setInterval(() => {
    index += 1;
    onChunk(text.slice(0, index));

    if (index >= text.length) {
      clearInterval(timer);
    }
  }, 20);
}

/* ----------------------------------
   Response Generator
----------------------------------- */
function buildResponse(input) {
  const matches = findMatches(input, 3);

  if (!matches.length) {
    return "I could not find a matching answer.";
  }

  const best = matches[0];

  if (best.score >= 0.72) {
    return best.item.response;
  }

  if (best.score >= 0.5) {
    const options = matches
      .map((m) => `"${m.item.input}"`)
      .join(", ");

    return `I found related topics: ${options}. Please be more specific.`;
  }

  return `I am not fully sure. Did you mean "${best.item.input}"?`;
}

/* ----------------------------------
   Main Agent
----------------------------------- */
const voiceAgent = {
  async act(input, onChunk = null) {
    if (!input || typeof input !== "string") {
      const msg = "Please say something.";
      streamText(msg, onChunk);
      return msg;
    }

    if (!isLoaded || !exampleData.length) {
      await loadExampleData();
    }

    if (!exampleData.length) {
      const msg = "Knowledge base is empty.";
      streamText(msg, onChunk);
      return msg;
    }

    const reply = buildResponse(input);

    streamText(reply, onChunk);

    return reply;
  },

  async reload() {
    await loadExampleData(true);
    return exampleData.length;
  },

  count() {
    return exampleData.length;
  },

  all() {
    return exampleData;
  }
};

export default voiceAgent;
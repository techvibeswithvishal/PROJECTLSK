let exampleData = [];

// Load example data from frontend static JSON or backend dynamically
(async () => {
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || window.location.origin;
  const files = ["/assets/example.json", `${BACKEND_URL}/api/newexample`];

  for (let file of files) {
    try {
      const res = await fetch(file, { cache: "no-store" });
      if (res.ok && res.headers.get("content-type")?.includes("application/json")) {
        const json = await res.json();
        exampleData = [...exampleData, ...json];
        console.log(`✅ voiceAgent loaded: ${file}`, json.length);
      }
    } catch (err) {
      console.warn(`⚠️ Failed to load ${file}:`, err);
    }
  }
  localStorage.setItem("exampleData", JSON.stringify(exampleData));
  window.exampleData = exampleData;
})();

// Utility functions
function levenshteinDistance(a, b) {
  const dp = Array(a.length + 1).fill(null).map(() => Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

function normalize(str) {
  return str.toLowerCase().trim().replace(/[^\w\s]/g, "");
}

// Word-overlap fuzzy scoring
function wordOverlapScore(s1, s2) {
  const words1 = new Set(normalize(s1).split(" "));
  const words2 = new Set(normalize(s2).split(" "));
  const common = [...words1].filter(word => words2.has(word));
  return common.length / Math.max(words1.size, words2.size);
}

// Synonym replacement
const synonyms = {
  "define": ["what is", "explain", "describe"],
  "computer": ["pc", "laptop", "machine"],
  "energy": ["power", "electricity"],
  "solar": ["sunlight"]
};

function replaceSynonyms(text) {
  let normalized = normalize(text);
  for (const key in synonyms) {
    synonyms[key].forEach(syn => {
      normalized = normalized.replace(new RegExp(`\\b${syn}\\b`, "gi"), key);
    });
  }
  return normalized;
}

// Combined fuzzy score
function fuzzyScore(s1, s2) {
  const a = replaceSynonyms(s1);
  const b = replaceSynonyms(s2);
  const lev = (levenshteinDistance(a, b) / Math.max(a.length, 1));
  const word = wordOverlapScore(a, b);
  return 0.5 * (1 - lev) + 0.5 * word; // weighted combination
}

// Get top N matches
function getTopMatches(input, data, topN = 3) {
  const scored = data.map(item => ({ item, score: fuzzyScore(input, item.input) }));
  scored.sort((a, b) => b.score - a.score);
  return scored.filter(s => s.score >= 0.4).slice(0, topN);
}

// Slow response for human-like typing
function slowResponse(text, onChunk) {
  let i = 0;
  const interval = setInterval(() => {
    if (i < text.length) {
      onChunk(text.slice(0, i + 1));
      i++;
    } else {
      clearInterval(interval);
    }
  }, 50); // adjust for speed
}

// Main agent
export default {
  async act(input, onChunk = null) {
    if (!input || typeof input !== "string") {
      const msg = "Sorry, I didn't hear anything. 😅";
      if (onChunk) slowResponse(msg, onChunk);
      return msg;
    }

    const data = window.exampleData || exampleData || [];
    if (!data.length) {
      const msg = "Hmm… no knowledge data loaded yet. 🌱";
      if (onChunk) slowResponse(msg, onChunk);
      return msg;
    }

    const topMatches = getTopMatches(input, data);

    let response = "";
    if (topMatches.length) {
      if (topMatches[0].score >= 0.6) {
        // Best match is good enough
        response = topMatches[0].item.response;
      } else {
        // Friendly suggestions for partial matches
        const suggestions = topMatches.map(m => `'${m.item.input}'`).join(", ");
        response = `hmmm  yes I found a few things that might help you: ${suggestions}. Which one would you like me to explore? 😊`;
      }
    } else {
      // No match found
      const randomItem = data[Math.floor(Math.random() * data.length)];
      response = `Hmm… I’m not sure about that 😅. Maybe you wanted to ask: '${randomItem.input}'?`;
    }

    if (onChunk) slowResponse(response, onChunk);
    return response;
  }
};

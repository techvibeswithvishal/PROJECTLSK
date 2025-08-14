// frontend/src/rl/voiceAgent.js

let exampleData = [];

// Load example.json once when the module is imported
(async () => {
  try {
    const res = await fetch("/assets/example.json");
    exampleData = await res.json();
    console.log(`✅ voiceAgent loaded example.json: ${exampleData.length} items`);
  } catch (err) {
    console.error("❌ Failed to load example.json:", err);
  }
})();

function levenshteinDistance(a, b) {
  const dp = Array(a.length + 1)
    .fill(null)
    .map(() => Array(b.length + 1).fill(0));

  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) dp[i][j] = dp[i - 1][j - 1];
      else {
        dp[i][j] = 1 + Math.min(
          dp[i - 1][j],    
          dp[i][j - 1],    
          dp[i - 1][j - 1] 
        );
      }
    }
  }

  return dp[a.length][b.length];
}

function normalize(str) {
  return str.toLowerCase().trim().replace(/[^\w\s]/g, "");
}

function similarityScore(s1, s2) {
  s1 = normalize(s1);
  s2 = normalize(s2);

  if (!s1.length && !s2.length) return 1;
  if (!s1.length || !s2.length) return 0;

  const longer = s1.length > s2.length ? s1 : s2;
  const shorter = s1.length > s2.length ? s2 : s1;
  const distance = levenshteinDistance(longer, shorter);

  return (longer.length - distance) / longer.length;
}

export default {
  /**
   * Respond based on input matching exampleData 'input' field
   * @param {string} input 
   * @returns {Promise<string>}
   */
  async act(input) {
    if (!input || typeof input !== "string") {
      return "Sorry, I didn't hear anything. Could you say that again?";
    }

    if (!exampleData.length) {
     return "Hmm... that question isn’t in my knowledge library yet, Vishal ✨. But I’d love to talk about the mysteries of the spiritual world. If you want, ask me — 'What is spiritual world?'";

    }

    let bestMatch = null;
    let highestScore = 0;

    for (const item of exampleData) {
      // Use your keys: 'input' and 'response'
      const score = similarityScore(input, item.input);
      if (score > highestScore) {
        highestScore = score;
        bestMatch = item;
      }
    }

    const THRESHOLD = 0.6;

    if (bestMatch && highestScore >= THRESHOLD) {
      return bestMatch.response;
    } else {
     
     const fallbackResponses = [
  "Hmm... that question isn’t in my knowledge library yet, Vishal ✨. But I’d love to talk about the mysteries of the spiritual world. Try asking — 'What is spiritual world?'",
  "Oops 😅, I don’t have an answer for that yet, Vishal. But hey, we could explore something deep — like the spiritual world! You can ask me — 'What is spiritual world?'",
  "That one’s not in my book yet 📚, Vishal. But I’m always excited to chat about the spiritual side of life. Ask me — 'What is spiritual world?'",
  "Interesting question, Vishal, but I don’t have the data for it yet. Maybe we can dive into the wonders of the spiritual world — just ask me!",
  "I’m still learning about that, Vishal 🌱. But the spiritual world? Now *that’s* something fascinating. You can say — 'What is spiritual world?'"
];

// Example usage:
return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];


    }
  },
};

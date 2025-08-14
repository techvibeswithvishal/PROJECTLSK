// agent.js
import { loadQTable, saveQTable } from "../utils/utils";

let qTable = loadQTable();

// Try to include previously saved exampleData from localStorage, else window.exampleData
let exampleData = window.exampleData || JSON.parse(localStorage.getItem("exampleData") || "[]");

// Keep exampleData synced every 2s
setInterval(() => {
  exampleData = window.exampleData || JSON.parse(localStorage.getItem("exampleData") || "[]");
}, 2000);

// Now RL actions also include not_found responses
const actions = [
  "reply_happy",
  "reply_sad",
  "reply_neutral",
  "reply_not_found_1",
  "reply_not_found_2",
  "reply_not_found_3",
  "reply_not_found_4",
  "reply_not_found_5"
];
const getRandomAction = () => actions[Math.floor(Math.random() * actions.length)];

let epsilon = 0.3;
const epsilonDecay = 0.995;
const minEpsilon = 0.05;

const normalize = (text) =>
  text.toLowerCase().trim().replace(/[^\w\s]/g, "").replace(/\s+/g, " ");

const levenshtein = (a, b) => {
  const matrix = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + 1
        );
      }
    }
  }
  return matrix[a.length][b.length];
};

const findClosestMatch = (input, data) => {
  let bestMatch = null;
  let minDistance = Infinity;
  for (const item of data) {
    const dist = levenshtein(input, normalize(item.input));
    if (dist < minDistance) {
      minDistance = dist;
      bestMatch = item;
    }
  }
  const threshold = input.length <= 3 ? 1 : 2;
  return minDistance <= threshold ? bestMatch : null;
};

const synonyms = {
  hi: ["hello", "hey", "hii", "hiya"],
  bye: ["goodbye", "see you", "later"],
  thanks: ["thank you", "thx", "ty"]
};

const matchSynonym = (input) => {
  for (const [key, variations] of Object.entries(synonyms)) {
    if (input === key || variations.includes(input)) return key;
  }
  return input;
};

const chooseRLAction = (state) => {
  if (!qTable[state]) qTable[state] = {};
  if (Math.random() < epsilon) return getRandomAction();

  const stateActions = qTable[state];
  let best = { action: getRandomAction(), value: -Infinity };

  for (const action in stateActions) {
    if (stateActions[action] > best.value) {
      best = { action, value: stateActions[action] };
    }
  }

  return best.action;
};

const updateQTable = (state, action, reward, nextState = null) => {
  if (!qTable[state]) qTable[state] = {};
  if (!qTable[state][action]) qTable[state][action] = 0;

  const learningRate = 0.1;
  const discountFactor = 0.9;
  const nextMax =
    nextState && qTable[nextState] ? Math.max(...Object.values(qTable[nextState])) : 0;

  qTable[state][action] +=
    learningRate * (reward + discountFactor * nextMax - qTable[state][action]);

  saveQTable(qTable);

  if (epsilon > minEpsilon) epsilon *= epsilonDecay;
};

const saveExample = (input, response, reward = 1) => {
  try {
    const newExample = { input, response, reward };
    exampleData.push(newExample);
    localStorage.setItem("exampleData", JSON.stringify(exampleData));
    console.log("✅ New example saved:", newExample);
  } catch (error) {
    console.error("❌ Error saving example:", error);
  }
};

// Generate suggestions from exampleData
const getRandomSuggestions = (count = 3) => {
  if (!exampleData.length) return ["What is spiritual world?"];
  return [...exampleData]
    .sort(() => 0.5 - Math.random())
    .slice(0, count)
    .map((item) => `'${item.input}'`);
};

const act = async (state) => {
  state = normalize(state);
  state = matchSynonym(state);

  // 1) Check example data (exact or closest match)
  if (exampleData.length > 0) {
    let found = exampleData.find((item) => normalize(item.input) === state);
    if (!found) found = findClosestMatch(state, exampleData);

    if (found) {
      updateQTable(state, "reply_happy", found.reward || 1);
      return found.response;
    }
  }

  // 2) RL fallback with dynamic suggestions
  const action = chooseRLAction(state);
  const suggestions = getRandomSuggestions(3).join(", or ");

  const actionMap = {
    reply_not_found_1: `Hmm… I couldn’t find that in my knowledge base, Vishal ✨. But you can try asking me things like ${suggestions} 😊`,
    reply_not_found_2: `Oops 😅, I don’t have an answer for that one yet. Maybe ask me something like ${suggestions} — I love those topics!`,
    reply_not_found_3: `That’s a new one for me, Vishal 🌱. But I can tell you about ${suggestions}!`,
    reply_not_found_4: `I’m still learning about that 📚. How about we talk about ${suggestions} instead?`,
    reply_not_found_5: `Interesting question 🤔, but it’s not in my library yet. Try ${suggestions} and I’ll have plenty to share!`
  };

  return actionMap[action] || `Hmm… I’m not sure about that one, but maybe ask me about ${suggestions}`;
};

export default {
  act,
  learn: updateQTable,
  saveExample
};

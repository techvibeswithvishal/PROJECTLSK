import { loadQTable, saveQTable } from "../utils/utils";

let qTable = loadQTable();
let exampleData = JSON.parse(localStorage.getItem("exampleData") || "[]");

const normalize = (text) =>
  text.toLowerCase().trim().replace(/[^\w\s]/g, "").replace(/\s+/g, " ");

const greetings = ["hi", "hello", "hey", "hii"];
const thanksWords = ["thanks", "thank you", "thx"];
const byeWords = ["bye", "goodbye", "see you"];

const smartReplies = {
  greeting: [
    "Hello! How can I help you today?",
    "Hi there! Ask me anything.",
    "Hey! I'm ready to assist you."
  ],
  thanks: [
    "You're welcome!",
    "Glad I could help.",
    "Anytime!"
  ],
  bye: [
    "Goodbye! Have a great day.",
    "See you soon!",
    "Take care!"
  ]
};

const randomPick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const levenshtein = (a, b) => {
  const matrix = Array.from({ length: a.length + 1 }, () =>
    Array(b.length + 1).fill(0)
  );

  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      matrix[i][j] =
        a[i - 1] === b[j - 1]
          ? matrix[i - 1][j - 1]
          : Math.min(
              matrix[i - 1][j] + 1,
              matrix[i][j - 1] + 1,
              matrix[i - 1][j - 1] + 1
            );
    }
  }

  return matrix[a.length][b.length];
};

const findClosestMatch = (input) => {
  let best = null;
  let score = Infinity;

  for (const item of exampleData) {
    const dist = levenshtein(input, normalize(item.input));
    if (dist < score) {
      score = dist;
      best = item;
    }
  }

  return score <= 5 ? best : null;
};

const learn = (state, action, reward = 1) => {
  if (!qTable[state]) qTable[state] = {};
  if (!qTable[state][action]) qTable[state][action] = 0;

  qTable[state][action] += 0.1 * reward;
  saveQTable(qTable);
};

const act = async (input) => {
  exampleData = JSON.parse(localStorage.getItem("exampleData") || "[]");

  const state = normalize(input);

  if (greetings.includes(state)) return randomPick(smartReplies.greeting);
  if (thanksWords.includes(state)) return randomPick(smartReplies.thanks);
  if (byeWords.includes(state)) return randomPick(smartReplies.bye);

  if (state.includes("your name")) return "My name is MODX Assistant.";
  if (state.includes("who made you")) return "I was created by Vishal Singh and team.";
  if (state.includes("time")) return `Current time is ${new Date().toLocaleTimeString()}.`;
  if (state.includes("date")) return `Today's date is ${new Date().toLocaleDateString()}.`;

  let found =
    exampleData.find((item) => normalize(item.input) === state) ||
    findClosestMatch(state);

  if (found) {
    learn(state, "correct", found.reward || 1);
    return found.response;
  }

  return `I understand your question: "${input}". I am still learning, but here is my suggestion: please try rephrasing or ask another related question.`;
};

const saveExample = (input, response, reward = 1) => {
  exampleData.push({ input, response, reward });
  localStorage.setItem("exampleData", JSON.stringify(exampleData));
};

export default { act, learn, saveExample };
import { loadQTable, saveQTable } from "../utils/utils";

let qTable = loadQTable();
let exampleData = JSON.parse(localStorage.getItem("exampleData")||"[]") || window.exampleData || [];

setInterval(() => {
  exampleData = JSON.parse(localStorage.getItem("exampleData")||"[]") || window.exampleData || [];
}, 2000);

const actions = ["reply_happy","reply_sad","reply_neutral","reply_not_found_1","reply_not_found_2","reply_not_found_3","reply_not_found_4","reply_not_found_5"];
const getRandomAction = () => actions[Math.floor(Math.random()*actions.length)];

let epsilon=0.3, epsilonDecay=0.995, minEpsilon=0.05;

// Basic normalization
const normalize = text => text.toLowerCase().trim().replace(/[^\w\s]/g,"").replace(/\s+/g," ");

// Levenshtein distance
const levenshtein = (a,b)=>{
  const matrix = Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
  for(let i=0;i<=a.length;i++) matrix[i][0]=i;
  for(let j=0;j<=b.length;j++) matrix[0][j]=j;
  for(let i=1;i<=a.length;i++) for(let j=1;j<=b.length;j++)
    matrix[i][j] = a[i-1]===b[j-1]?matrix[i-1][j-1]:Math.min(matrix[i-1][j]+1,matrix[i][j-1]+1,matrix[i-1][j-1]+1);
  return matrix[a.length][b.length];
};

// Word overlap score (fuzzy)
const wordOverlapScore = (s1,s2)=>{
  const w1 = new Set(s1.split(" "));
  const w2 = new Set(s2.split(" "));
  const common = [...w1].filter(word=>w2.has(word));
  return common.length/Math.max(w1.size,1);
};

// Synonyms dictionary
const synonyms={hi:["hello","hey","hii","hiya"],bye:["goodbye","see you","later"],thanks:["thank you","thx","ty"],define:["what is","explain","describe"],computer:["pc","laptop","machine"],energy:["power","electricity"],solar:["sunlight"]};

// Replace synonyms in sentence
const replaceSynonyms = input=>{
  let text = normalize(input);
  for(const [key,vals] of Object.entries(synonyms)){
    vals.forEach(v=>{ text = text.replace(new RegExp(`\\b${v}\\b`,"gi"), key); });
  }
  return text;
};

// Combined fuzzy scoring
const fuzzyScore = (input, target)=>{
  const a = replaceSynonyms(input);
  const b = replaceSynonyms(target);
  const lev = 1 - (levenshtein(a,b)/Math.max(a.length,1)); // normalized Levenshtein
  const word = wordOverlapScore(a,b);
  return 0.5*lev + 0.5*word; // weighted average
};

// Find closest match using fuzzy score
const findClosestMatch = (input,data)=>{
  let best=null,maxScore=-1;
  for(const item of data){
    const score = fuzzyScore(input,normalize(item.input));
    if(score>maxScore){ maxScore=score; best=item; }
  }
  return maxScore>=0.4?best:null; // only reasonable matches
};

const matchSynonym = input => { 
  for(const [key,vars] of Object.entries(synonyms)) if(input===key||vars.includes(input)) return key; 
  return input; 
};

const chooseRLAction = state => {
  if(!qTable[state]) qTable[state]={};
  if(Math.random()<epsilon) return getRandomAction();
  const stateActions=qTable[state];
  let best={action:getRandomAction(),value:-Infinity};
  for(const action in stateActions) if(stateActions[action]>best.value) best={action,value:stateActions[action]};
  return best.action;
};

const updateQTable = (state,action,reward,nextState=null)=>{
  if(!qTable[state]) qTable[state]={};
  if(!qTable[state][action]) qTable[state][action]=0;
  const learningRate=0.1, discountFactor=0.9;
  const nextMax = nextState && qTable[nextState]?Math.max(...Object.values(qTable[nextState])):0;
  qTable[state][action] += learningRate*(reward+discountFactor*nextMax-qTable[state][action]);
  saveQTable(qTable);
  if(epsilon>minEpsilon) epsilon*=epsilonDecay;
};

const saveExample = (input,response,reward=1)=>{
  const newExample = {input,response,reward};
  exampleData.push(newExample);
  localStorage.setItem("exampleData",JSON.stringify(exampleData));
  console.log("✅ New example saved:", newExample);
};

const getRandomSuggestions = (count=3)=>{
  if(!exampleData.length) return ["What is spiritual world?"];
  return [...exampleData].sort(()=>0.5-Math.random()).slice(0,count).map(item=>`'${item.input}'`);
};

const act = async (state)=>{
  state = normalize(state);
  state = matchSynonym(state);

  // First try exact match or fuzzy match
  let found = exampleData.find(item=>normalize(item.input)===state) || findClosestMatch(state,exampleData);
  if(found){ updateQTable(state,"reply_happy",found.reward||1); return found.response; }

  const action = chooseRLAction(state);
  const suggestions = getRandomSuggestions(3).join(", or ");
  const actionMap = {
    reply_not_found_1:`Hmm…  hmmmmmm I couldn’t find that in my knowledge base. Try ${suggestions}`,
    reply_not_found_2:`Oops oops oops , aah i knoww but now try please 🤔. Try ${suggestions}`,
    reply_not_found_3:`That’s ummmmmm   new for me. Ask ${suggestions}`,
    reply_not_found_4:`ohh sorry i forget to read please Try ${suggestions}`,
    reply_not_found_5:`oh hoo itsssssssss Interesting question 🤔. Try ${suggestions}`
  };
  return actionMap[action] || `Hmm… unn maybe ask about ${suggestions}`;
};

export default { act, learn:updateQTable, saveExample };

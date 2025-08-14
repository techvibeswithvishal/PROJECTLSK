// Utility for Q-Table persistence
export const loadQTable = () => {
  const data = localStorage.getItem("qTable");
  return data ? JSON.parse(data) : {};
};

export const saveQTable = (qTable) => {
  localStorage.setItem("qTable", JSON.stringify(qTable));
};

// Save feedback (optional log)
export const saveFeedback = (state, action, reward) => {
  const feedbackLog = JSON.parse(localStorage.getItem("feedbackLog") || "[]");
  feedbackLog.push({ state, action, reward, timestamp: Date.now() });
  localStorage.setItem("feedbackLog", JSON.stringify(feedbackLog));
};

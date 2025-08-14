const API_ENDPOINT = import.meta.env.VITE_GEMINI_API_ENDPOINT;

export async function fetchGeminiResponse(userPrompt) {
  try {
    const response = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt: userPrompt }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP error! Status: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    return data.response || "No response from Gemini.";
  } catch (error) {
    console.error("❌ Gemini API error (proxy):", error);
    return "⚠️ Gemini API error: " + error.message;
  }
}

export const USE_GPT = import.meta.env.VITE_USE_GPT === "true";
export function isOnline() {
  return typeof navigator !== "undefined" && navigator.onLine;
}

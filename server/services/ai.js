// ClipNoter server — OpenAI summarization service.
// Uses fetch (Node 18+) instead of hand-rolled https requests.

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

class AiServiceError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.name = "AiServiceError";
    this.status = status;
  }
}

async function summarize(prompt) {
  if (!OPENAI_API_KEY) {
    throw new AiServiceError("Server is missing OPENAI_API_KEY.", 500);
  }
  if (!prompt || typeof prompt !== "string") {
    throw new AiServiceError("A prompt or noteText is required.", 400);
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      messages: [
        { role: "system", content: "You are a helpful assistant that summarizes notes clearly and concisely." },
        { role: "user", content: prompt }
      ],
      max_tokens: 220,
      temperature: 0.5
    })
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new AiServiceError(
      data?.error?.message || `OpenAI request failed (${response.status}).`,
      response.status >= 500 ? 502 : 400
    );
  }

  const summaryText = data?.choices?.[0]?.message?.content?.trim();
  if (!summaryText) {
    throw new AiServiceError("OpenAI returned no summary.", 502);
  }
  return summaryText;
}

module.exports = { summarize, AiServiceError };

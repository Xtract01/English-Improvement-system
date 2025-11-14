const PROXY_BASE = "http://localhost:5000/api";
const LANGUAGETOOL_API = "https://api.languagetool.org/v2/check";

/**
 * Check grammar using LanguageTool API
 */
export const checkGrammar = async (text) => {
  try {
    const response = await fetch(LANGUAGETOOL_API, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        text: text,
        language: "en-US",
        level: "picky",
      }),
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("Grammar check error:", error);
    throw error;
  }
};

/**
 * Apply grammar corrections to text
 */
export const applyCorrections = (text, matches) => {
  if (!matches || matches.length === 0) return text;

  const sortedMatches = matches
    .filter((match) => match.replacements && match.replacements.length > 0)
    .sort((a, b) => b.offset - a.offset);

  let corrected = text;

  sortedMatches.forEach((match) => {
    const before = corrected.substring(0, match.offset);
    const after = corrected.substring(match.offset + match.length);
    corrected = before + match.replacements[0].value + after;
  });

  return corrected;
};

/**
 * Chat with TalkMate - Conversational English Tutor
 */
export const chatWithTalkMate = async (message) => {
  try {
    console.log("🚀 Sending message to TalkMate...");

    const response = await fetch(`${PROXY_BASE}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    const data = await response.json();

    console.log("✅ TalkMate response received");
    return {
      reply: data.reply || "",
      corrections: data.corrections || "",
      tip: data.tip || "",
    };
  } catch (error) {
    console.error("TalkMate error:", error);

    if (error.message.includes("Failed to fetch")) {
      throw new Error(
        "Cannot connect to backend. Make sure server is running on port 5000"
      );
    }

    throw error;
  }
};

/**
 * Reset TalkMate conversation
 */
export const resetChat = async () => {
  try {
    const response = await fetch(`${PROXY_BASE}/chat/reset`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) throw new Error("Failed to reset conversation");
    return await response.json();
  } catch (error) {
    console.error("Reset error:", error);
    throw error;
  }
};

/**
 * Summarize text
 */
export const summarizeText = async (text, maxLength = 150) => {
  try {
    let adjustedMaxLength, adjustedMinLength, lengthPenalty;

    if (maxLength <= 75) {
      adjustedMaxLength = 50;
      adjustedMinLength = 20;
      lengthPenalty = 2.0;
    } else if (maxLength <= 175) {
      adjustedMaxLength = 150;
      adjustedMinLength = 50;
      lengthPenalty = 1.0;
    } else {
      adjustedMaxLength = 300;
      adjustedMinLength = 100;
      lengthPenalty = 0.6;
    }

    const response = await fetch(`${PROXY_BASE}/summarize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        inputs: text,
        parameters: {
          max_length: adjustedMaxLength,
          min_length: adjustedMinLength,
          do_sample: false,
          temperature: 0.1,
          top_k: 50,
          top_p: 0.95,
          num_beams: 4,
          length_penalty: lengthPenalty,
          early_stopping: true,
          no_repeat_ngram_size: 3,
        },
        options: {
          use_cache: false,
          wait_for_model: true,
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    const data = await response.json();
    if (data.error) throw new Error(data.error);

    let summary = data[0]?.summary_text || data.summary_text || text;
    return summary;
  } catch (error) {
    console.error("Summarization error:", error);
    throw error;
  }
};

/**
 * Calculate text statistics
 */
export const calculateStats = (text) => {
  const trimmed = text.trim();

  if (!trimmed) {
    return {
      words: 0,
      characters: 0,
      sentences: 0,
      avgWordsPerSentence: 0,
    };
  }

  const words = trimmed.split(/\s+/).length;
  const characters = text.length;
  const sentences = trimmed.split(/[.!?]+/).filter((s) => s.trim()).length;

  return {
    words,
    characters,
    sentences,
    avgWordsPerSentence: sentences > 0 ? (words / sentences).toFixed(1) : 0,
  };
};

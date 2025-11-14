const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");

const app = express();
app.use(cors());
app.use(express.json({ limit: "50mb" }));

// Groq API Key - Get FREE from console.groq.com
const GROQ_API_KEY = process.env.API_KEY; // Add your key here

// Conversation history for Voice Chat
let conversationHistory = [
  {
    role: "system",
    content: `You are an English tutor helping improve spoken English.

Your approach:
1. Talk naturally and friendly
2. Correct grammar mistakes gently
3. Provide brief explanations
4. Keep conversation flowing

Respond ONLY in JSON format:
{
  "reply": "Your friendly response with follow-up question",
  "corrections": "Corrected sentence or 'No mistakes found'",
  "tip": "Brief explanation or 'No mistakes found'"
}

Example:
User: i goes to college
Output:
{
  "reply": "Nice! You meant 'I go to college', right? What do you study?",
  "corrections": "I go to college.",
  "tip": "Use 'go' with 'I', not 'goes'."
}

Keep responses short (2-3 lines). Be warm and conversational.`,
  },
];

// Voice Chat Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;

    if (!userMessage) {
      return res.status(400).json({ error: "Message is required" });
    }

    conversationHistory.push({
      role: "user",
      content: userMessage,
    });

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: conversationHistory,
          temperature: 0.7,
          max_tokens: 300,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ error: errorText });
    }

    const data = await response.json();
    const assistantMessage = data.choices[0].message.content.trim();

    conversationHistory.push({
      role: "assistant",
      content: assistantMessage,
    });

    // Parse JSON response
    let parsed;
    try {
      parsed = JSON.parse(assistantMessage);
    } catch (e) {
      const cleaned = assistantMessage
        .replace(/\`\`\`json\n?/g, "")
        .replace(/\`\`\`\n?/g, "")
        .trim();
      parsed = JSON.parse(cleaned);
    }

    res.json({
      reply: parsed.reply || "",
      corrections: parsed.corrections || "",
      tip: parsed.tip || "",
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
      reply: "Sorry, I had trouble with that. Try again?",
      corrections: "",
      tip: "",
    });
  }
});

// Reset conversation endpoint
app.post("/api/chat/reset", (req, res) => {
  conversationHistory = [conversationHistory[0]];
  res.json({ message: "Conversation reset successfully" });
});

// Summarizer endpoint
app.post("/api/summarize", async (req, res) => {
  try {
    const maxLength = req.body.parameters?.max_length || 150;
    const text = req.body.inputs;

    const wordCount = text.trim().split(/\s+/).length;

    // Build instruction based on desired length
    let instruction;
    if (maxLength <= 75) {
      instruction = `Summarize the following text in ONE brief sentence. Be concise and capture the main point only:\n\n${text}\n\nBrief summary:`;
    } else if (maxLength <= 175) {
      instruction = `Summarize the following text in 2-3 clear sentences. Capture the main points:\n\n${text}\n\nSummary:`;
    } else {
      instruction = `Provide a comprehensive summary of the following text in 4-6 detailed sentences:\n\n${text}\n\nDetailed summary:`;
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [
            {
              role: "system",
              content:
                "You are a professional text summarization expert. Provide clear, concise, and accurate summaries that capture the key points.",
            },
            {
              role: "user",
              content: instruction,
            },
          ],
          temperature: 0.3,
          max_tokens: Math.min(maxLength * 2, 500),
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ error: errorText });
    }

    const data = await response.json();
    const summary = data.choices[0].message.content.trim();

    res.json([{ summary_text: summary }]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    hasGroqKey: !!GROQ_API_KEY,
    features: {
      chat: "Voice Chat - Groq Llama 3.1",
      summarization: "Smart Summarization - Groq Llama 3.1",
    },
  });
});

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    message: "EnglishFlow API Server",
    status: "running",
    features: {
      voiceChat: "Real-time English conversation practice",
      summarization: "AI-powered text summarization",
      grammar: "Grammar checking via LanguageTool",
    },
    endpoints: {
      chat: "POST /api/chat",
      resetChat: "POST /api/chat/reset",
      summarize: "POST /api/summarize",
      health: "GET /health",
    },
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("\n" + "=".repeat(50));
  console.log("✅ EnglishFlow API Server");
  console.log("=".repeat(50));
  console.log(`🌐 Server running on: http://localhost:${PORT}`);
  console.log(`❤️  Health check: http://localhost:${PORT}/health`);
  console.log(
    `\n🔑 Groq API: ${GROQ_API_KEY ? "✓ Configured" : "✗ Add your key"}`
  );
  console.log(`\n📝 Features:`);
  console.log(`   🎤 Voice Practice`);
  console.log(`   📄 Smart Summarizer`);
  console.log(`   ✍️  Grammar Check`);
  console.log("=".repeat(50) + "\n");
});

import express from "express";
import ai from "../config/gemini.js";

const router = express.Router();

router.get("/", (req, res) => {
  res.send("Working");
});

router.post("/chat", async (req, res) => {
  const { message, history = [] } = req.body ?? {};

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ message: "Please enter a message." });
  }

  if (message.trim().length > 4000) {
    return res.status(400).json({ message: "Messages must be 4000 characters or fewer." });
  }

  if (
    !Array.isArray(history) ||
    history.length > 12 ||
    history.some(
      (item) =>
        !item ||
        !["user", "assistant"].includes(item.role) ||
        typeof item.content !== "string" ||
        !item.content.trim() ||
        item.content.length > 4000,
    )
  ) {
    return res.status(400).json({ message: "The conversation history is invalid." });
  }

  const contents = [
    ...history.map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.content }],
    })),
    { role: "user", parts: [{ text: message.trim() }] },
  ];

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents,
    });
    const reply = response.text?.trim();

    if (!reply) {
      return res.status(502).json({ message: "Gemini returned an empty response. Please try again." });
    }

    return res.json({ reply });
  } catch (error) {
    console.error("Gemini chat failed:", error);
    return res.status(500).json({ message: "The assistant could not respond. Please try again." });
  }
});

router.post("/summarize", async (req, res) => {
  const { text } = req.body ?? {};
  if (typeof text !== "string" || !text.trim()) {
    return res.send("Please enter a text");
  }
  const texts=text.trim();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Summarize this in 2 lines:\n${texts}`,
      limit:1000,
    });

    res.json({ summary: response.text });
  } 
  catch (error) {
    console.error("Gemini summarization failed:", error);
    res.status(500).json({
      message: "Failed to summarize text",
    });
  }
});

export default router;
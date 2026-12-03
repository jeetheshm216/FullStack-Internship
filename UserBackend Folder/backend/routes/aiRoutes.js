import express from "express";
import ai from "../config/gemini.js";

const router = express.Router();

router.get("/", (req, res) => {
  res.send("Working");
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
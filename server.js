
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();

app.use(express.json({ limit: "15kb" }));

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN
}));

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    })
  : null;

app.get("/", (req, res) => {
  res.json({
    name: "SS BizPilot",
    status: "Backend Online"
  });
});

app.post("/api/generate", async (req, res) => {
  try {
    if (!ai) {
      return res.status(503).json({
        error: "Gemini API key not configured"
      });
    }

    const { task, business, city, brand, products, offer } = req.body;

    const allowed = [
      "business",
      "advertisement",
      "product",
      "ideas"
    ];

    if (!allowed.includes(task)) {
      return res.status(400).json({
        error: "Invalid task"
      });
    }

    const clean = value =>
      typeof value === "string"
        ? value.trim().slice(0, 1000)
        : "";

    const prompt = `
You are SS BizPilot business assistant.
Reply in Hindi.
Create practical honest business content.

Task: ${task}
Business: ${clean(business)}
City: ${clean(city)}
Brand: ${clean(brand)}
Products: ${clean(products)}
Offer: ${clean(offer)}

Do not invent facts or guarantee income.
`;

    const result = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: prompt
    });

    res.json({
      success: true,
      result: result.text
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      error: "AI generation failed"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("SS BizPilot API running on " + PORT);
});
        

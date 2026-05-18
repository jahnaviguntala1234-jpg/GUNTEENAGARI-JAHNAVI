import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY as string,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/predict", async (req, res) => {
    try {
      const { 
        studyHours, 
        attendance, 
        prevMarks, 
        assignments, 
        testPerformance,
        subjectName 
      } = req.body;

      const prompt = `
        Act as an educational data scientist. 
        Predict the student's final exam performance for the subject "${subjectName}" based on:
        - Daily Study Hours: ${studyHours}
        - Attendance Percentage: ${attendance}%
        - Previous Subject Marks: ${prevMarks}/100
        - Assignments Completion Rate: ${assignments}%
        - Recent Test Performance: ${testPerformance}/100

        Provide the prediction in JSON format with:
        - predictedScore: number (0-100)
        - passProbability: number (0.0-1.0)
        - grade: string (A, B, C, D, E, F)
        - result: string ("Pass" or "Fail")
        - suggestions: string (Detailed personalized improvement advice)
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              predictedScore: { type: Type.NUMBER },
              passProbability: { type: Type.NUMBER },
              grade: { type: Type.STRING },
              result: { type: Type.STRING },
              suggestions: { type: Type.STRING },
            },
            required: ["predictedScore", "passProbability", "grade", "result", "suggestions"]
          },
        },
      });

      const prediction = JSON.parse(response.text || "{}");
      res.json(prediction);
    } catch (error) {
      console.error("Prediction error:", error);
      res.status(500).json({ error: "Failed to generate prediction" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

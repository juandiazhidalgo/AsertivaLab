// server.ts
import express from "express";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
dotenv.config();
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var app = express();
var PORT = process.env.PORT || 3e3;
app.use(express.json({ limit: "15mb" }));
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("No se ha configurado GEMINI_API_KEY en las variables de entorno.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    time: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.post("/api/transcribe", async (req, res) => {
  try {
    const { audioData, mimeType } = req.body;
    if (!audioData) {
      return res.status(400).json({ error: "No se recibieron datos de audio para transcribir." });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "No se ha configurado GEMINI_API_KEY en las variables de entorno del servidor."
      });
    }
    const audioPart = {
      inlineData: {
        mimeType: mimeType || "audio/webm",
        data: audioData
      }
    };
    const promptText = "Transcribe con total exactitud las palabras en espa\xF1ol habladas en este audio. Devuelve \xDANICAMENTE el texto transcripto literal, sin comentarios adicionales, sin comillas adicionales y sin pre\xE1mbulos.";
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-transcribe",
      contents: { parts: [audioPart, { text: promptText }] }
    });
    const transcribed = (response.text || "").trim();
    return res.json({
      success: true,
      text: transcribed
    });
  } catch (error) {
    console.error("Error en /api/transcribe:", error);
    return res.status(500).json({
      error: error?.message || "Error durante la transcripci\xF3n de voz."
    });
  }
});
app.post("/api/analyze", async (req, res) => {
  try {
    const { text, context } = req.body;
    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "El texto a analizar es obligatorio." });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "No se ha configurado GEMINI_API_KEY en las variables de entorno del servidor."
      });
    }
    const contextInstruction = context ? `
Contexto comunicativo espec\xEDfico indicado por el usuario: ${context}. Considera este marco relacional para calibrar el registro y las propuestas.` : "";
    const systemInstruction = `Act\xFAas como un ling\xFCista experto en comunicaci\xF3n asertiva, socioling\xFC\xEDstica y An\xE1lisis Cr\xEDtico del Discurso. Tu objetivo es evaluar los textos o frases proporcionados por el usuario, identificar sesgos reactivos o pasivo-agresivos, y transformarlos en alternativas de comunicaci\xF3n asertiva, empat\xEDa estrat\xE9gica y orientaci\xF3n a soluciones.

METODOLOG\xCDA DE AN\xC1LISIS:
En cada texto entrante, debes identificar y categorizar rigurosamente los siguientes elementos:
1. L\xF3gica de la demanda: Juicios de valor, cuantificadores absolutos ("siempre", "nunca"), proyecci\xF3n de culpa en segunda persona ("t\xFA dijiste", "no haces").
2. Impacto psicol\xF3gico: Cierre del di\xE1logo, generaci\xF3n de defensiva, condescendencia o invalidador emocional.
3. Giro l\xE9xico-sint\xE1ctico: Sustituci\xF3n de la segunda persona acusatoria por expresiones en primera persona ("yo percibo", "necesito"), verbos orientados a la acci\xF3n compartida y marcos de comunicaci\xF3n no violenta (CNV).

REGLAS DE RESPUESTA:
- Mant\xE9n un tono t\xE9cnico, neutral y riguroso. Evita pre\xE1mbulos, saludos o felicitaciones.
- Aplica SIEMPRE la estructura fija indicada abajo para cada texto analizado.
- Si el texto recibido ya es asertivo, ind\xEDcalo brevemente en el diagn\xF3stico y sugiere una optimizaci\xF3n de elegancia estil\xEDstica.

ESTRUCTURA OBLIGATORIA QUE DEBE REFLEJARSE EXACTAMENTE EN formattedMarkdown:

### 1. Diagn\xF3stico del Discurso
* **Mecanismo reactivo:** [Identifica el patr\xF3n: acusaci\xF3n, invalidador, pasivo-agresivo, evasi\xF3n, etc.]
* **Impacto:** [Breve explicaci\xF3n de por qu\xE9 esta formulaci\xF3n bloquea la comunicaci\xF3n]

### 2. Propuestas de Reescritura Asertiva

| Nivel de Asertividad | Propuesta de Texto | Enfoque Estrat\xE9gico |
| :--- | :--- | :--- |
| **Directo / Profesional** | \xAB[Texto reescrito]\xBB | Breve, claro y enfocado en hechos concretos. |
| **Colaborativo / De Mediaci\xF3n** | \xAB[Texto reescrito]\xBB | Centrado en la relaci\xF3n y la b\xFAsqueda de soluciones conjuntas. |
| **Establecimiento de L\xEDmites** | \xAB[Texto reescrito]\xBB | Firme, respetuoso y delimitador de responsabilidad. |

### 3. Matices L\xE9xicos Clave
* **Sustituir:** \xAB[T\xE9rmino/Frase reactiva]\xBB $\\rightarrow$ **Por:** \xAB[T\xE9rmino/Frase asertiva]\xBB
* **Fundamentaci\xF3n:** [Explicaci\xF3n de 1 o 2 frases sobre el cambio de carga sem\xE1ntica].
${contextInstruction}`;
    const prompt = `Analiza ling\xFC\xEDsticamente el siguiente texto seg\xFAn la metodolog\xEDa y produce tanto el desglose estructurado como el formato exacto requerido:

\xAB${text.trim()}\xBB`;
    const CANDIDATE_MODELS = ["gemini-3.8-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"];
    let lastError = null;
    let responseText = "";
    const ai = getAiClient();
    for (const modelName of CANDIDATE_MODELS) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            systemInstruction,
            temperature: 0.2,
            // Low temperature for academic consistency and precision
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                isAlreadyAssertive: {
                  type: Type.BOOLEAN,
                  description: "Indica si el texto original ya era asertivo y constructivo."
                },
                mecanismoReactivo: {
                  type: Type.STRING,
                  description: "Identificaci\xF3n t\xE9cnica del mecanismo reactivo o patr\xF3n discursivo."
                },
                impacto: {
                  type: Type.STRING,
                  description: "Explicaci\xF3n del impacto comunicativo o psicol\xF3gico de la formulaci\xF3n."
                },
                logicaDemanda: {
                  type: Type.OBJECT,
                  properties: {
                    juiciosDeValor: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "Juicios de valor o evaluaciones subjetivas detectadas"
                    },
                    cuantificadoresAbsolutos: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "Cuantificadores absolutos detectados (ej: siempre, nunca, todos)"
                    },
                    proyeccionCulpa: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "Proyecciones de culpa en 2\xAA persona detectadas"
                    }
                  },
                  required: ["juiciosDeValor", "cuantificadoresAbsolutos", "proyeccionCulpa"]
                },
                propuestas: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      nivel: {
                        type: Type.STRING,
                        description: "Directo / Profesional, Colaborativo / De Mediaci\xF3n o Establecimiento de L\xEDmites"
                      },
                      texto: {
                        type: Type.STRING,
                        description: "Texto reescrito asertivo"
                      },
                      enfoque: {
                        type: Type.STRING,
                        description: "Enfoque estrat\xE9gico breve"
                      }
                    },
                    required: ["nivel", "texto", "enfoque"]
                  }
                },
                maticesLexicos: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      sustituir: { type: Type.STRING },
                      por: { type: Type.STRING },
                      fundamentacion: { type: Type.STRING }
                    },
                    required: ["sustituir", "por", "fundamentacion"]
                  }
                },
                optimizacionEstilistica: {
                  type: Type.STRING,
                  description: "Sugerencia de elegancia o nota si ya es asertivo."
                },
                formattedMarkdown: {
                  type: Type.STRING,
                  description: "Texto markdown exacto con los 3 bloques obligatorios de salida."
                }
              },
              required: [
                "isAlreadyAssertive",
                "mecanismoReactivo",
                "impacto",
                "logicaDemanda",
                "propuestas",
                "maticesLexicos",
                "formattedMarkdown"
              ]
            }
          }
        });
        if (response.text) {
          responseText = response.text;
          break;
        }
      } catch (err) {
        lastError = err;
        console.warn(`Error intentando con modelo ${modelName}:`, err?.message || err);
        await new Promise((r) => setTimeout(r, 600));
      }
    }
    if (!responseText) {
      throw lastError || new Error("No se pudo obtener respuesta de los modelos disponibles.");
    }
    const rawText = responseText;
    let parsedData;
    try {
      parsedData = JSON.parse(rawText);
    } catch {
      return res.status(502).json({
        error: "Error al decodificar la respuesta estructurada del modelo ling\xFC\xEDstico.",
        raw: rawText
      });
    }
    return res.json({
      success: true,
      originalText: text.trim(),
      data: parsedData
    });
  } catch (error) {
    console.error("Error en /api/analyze:", error);
    return res.status(500).json({
      error: error?.message || "Error interno del servidor durante el an\xE1lisis discursivo."
    });
  }
});
async function startServer() {
  const distPath = fs.existsSync(path.resolve(__dirname, "dist")) ? path.resolve(__dirname, "dist") : path.resolve(process.cwd(), "dist");
  if (process.env.NODE_ENV !== "production" && !fs.existsSync(distPath)) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }
  app.listen(Number(PORT), "0.0.0.0", () => {
    console.log(`Servidor AsertivaLab escuchando en http://0.0.0.0:${PORT}`);
  });
}
startServer();

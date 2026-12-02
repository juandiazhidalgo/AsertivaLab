import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '15mb' }));

// Helper to get or initialize GoogleGenAI client dynamically with current env var
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('No se ha configurado GEMINI_API_KEY en las variables de entorno.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    time: new Date().toISOString(),
  });
});

app.post('/api/transcribe', async (req, res) => {
  try {
    const { audioData, mimeType } = req.body;

    if (!audioData) {
      return res.status(400).json({ error: 'No se recibieron datos de audio para transcribir.' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: 'No se ha configurado GEMINI_API_KEY en las variables de entorno del servidor.',
      });
    }

    const audioPart = {
      inlineData: {
        mimeType: mimeType || 'audio/webm',
        data: audioData,
      },
    };

    const promptText =
      'Transcribe con total exactitud las palabras en español habladas en este audio. ' +
      'Devuelve ÚNICAMENTE el texto transcripto literal, sin comentarios adicionales, sin comillas adicionales y sin preámbulos.';

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: { parts: [audioPart, { text: promptText }] },
    });

    const transcribed = (response.text || '').trim();

    return res.json({
      success: true,
      text: transcribed,
    });
  } catch (error: any) {
    console.error('Error en /api/transcribe:', error);
    return res.status(500).json({
      error: error?.message || 'Error durante la transcripción de voz.',
    });
  }
});

app.post('/api/analyze', async (req, res) => {
  try {
    const { text, context } = req.body;

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'El texto a analizar es obligatorio.' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: 'No se ha configurado GEMINI_API_KEY en las variables de entorno del servidor.',
      });
    }

    const contextInstruction = context
      ? `\nContexto comunicativo específico indicado por el usuario: ${context}. Considera este marco relacional para calibrar el registro y las propuestas.`
      : '';

    const systemInstruction = `Actúas como un lingüista experto en comunicación asertiva, sociolingüística y Análisis Crítico del Discurso. Tu objetivo es evaluar los textos o frases proporcionados por el usuario, identificar sesgos reactivos o pasivo-agresivos, y transformarlos en alternativas de comunicación asertiva, empatía estratégica y orientación a soluciones.

METODOLOGÍA DE ANÁLISIS:
En cada texto entrante, debes identificar y categorizar rigurosamente los siguientes elementos:
1. Lógica de la demanda: Juicios de valor, cuantificadores absolutos ("siempre", "nunca"), proyección de culpa en segunda persona ("tú dijiste", "no haces").
2. Impacto psicológico: Cierre del diálogo, generación de defensiva, condescendencia o invalidador emocional.
3. Giro léxico-sintáctico: Sustitución de la segunda persona acusatoria por expresiones en primera persona ("yo percibo", "necesito"), verbos orientados a la acción compartida y marcos de comunicación no violenta (CNV).

REGLAS DE RESPUESTA:
- Mantén un tono técnico, neutral y riguroso. Evita preámbulos, saludos o felicitaciones.
- Aplica SIEMPRE la estructura fija indicada abajo para cada texto analizado.
- Si el texto recibido ya es asertivo, indícalo brevemente en el diagnóstico y sugiere una optimización de elegancia estilística.

ESTRUCTURA OBLIGATORIA QUE DEBE REFLEJARSE EXACTAMENTE EN formattedMarkdown:

### 1. Diagnóstico del Discurso
* **Mecanismo reactivo:** [Identifica el patrón: acusación, invalidador, pasivo-agresivo, evasión, etc.]
* **Impacto:** [Breve explicación de por qué esta formulación bloquea la comunicación]

### 2. Propuestas de Reescritura Asertiva

| Nivel de Asertividad | Propuesta de Texto | Enfoque Estratégico |
| :--- | :--- | :--- |
| **Directo / Profesional** | «[Texto reescrito]» | Breve, claro y enfocado en hechos concretos. |
| **Colaborativo / De Mediación** | «[Texto reescrito]» | Centrado en la relación y la búsqueda de soluciones conjuntas. |
| **Establecimiento de Límites** | «[Texto reescrito]» | Firme, respetuoso y delimitador de responsabilidad. |

### 3. Matices Léxicos Clave
* **Sustituir:** «[Término/Frase reactiva]» $\\rightarrow$ **Por:** «[Término/Frase asertiva]»
* **Fundamentación:** [Explicación de 1 o 2 frases sobre el cambio de carga semántica].
${contextInstruction}`;

    const prompt = `Analiza lingüísticamente el siguiente texto según la metodología y produce tanto el desglose estructurado como el formato exacto requerido:

«${text.trim()}»`;

    const CANDIDATE_MODELS = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'];
    let lastError: any = null;
    let responseText = '';
    const ai = getAiClient();

    for (const modelName of CANDIDATE_MODELS) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            systemInstruction,
            temperature: 0.2, // Low temperature for academic consistency and precision
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                isAlreadyAssertive: {
                  type: Type.BOOLEAN,
                  description: 'Indica si el texto original ya era asertivo y constructivo.',
                },
                mecanismoReactivo: {
                  type: Type.STRING,
                  description: 'Identificación técnica del mecanismo reactivo o patrón discursivo.',
                },
                impacto: {
                  type: Type.STRING,
                  description: 'Explicación del impacto comunicativo o psicológico de la formulación.',
                },
                logicaDemanda: {
                  type: Type.OBJECT,
                  properties: {
                    juiciosDeValor: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'Juicios de valor o evaluaciones subjetivas detectadas',
                    },
                    cuantificadoresAbsolutos: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'Cuantificadores absolutos detectados (ej: siempre, nunca, todos)',
                    },
                    proyeccionCulpa: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'Proyecciones de culpa en 2ª persona detectadas',
                    },
                  },
                  required: ['juiciosDeValor', 'cuantificadoresAbsolutos', 'proyeccionCulpa'],
                },
                propuestas: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      nivel: {
                        type: Type.STRING,
                        description: 'Directo / Profesional, Colaborativo / De Mediación o Establecimiento de Límites',
                      },
                      texto: {
                        type: Type.STRING,
                        description: 'Texto reescrito asertivo',
                      },
                      enfoque: {
                        type: Type.STRING,
                        description: 'Enfoque estratégico breve',
                      },
                    },
                    required: ['nivel', 'texto', 'enfoque'],
                  },
                },
                maticesLexicos: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      sustituir: { type: Type.STRING },
                      por: { type: Type.STRING },
                      fundamentacion: { type: Type.STRING },
                    },
                    required: ['sustituir', 'por', 'fundamentacion'],
                  },
                },
                optimizacionEstilistica: {
                  type: Type.STRING,
                  description: 'Sugerencia de elegancia o nota si ya es asertivo.',
                },
                formattedMarkdown: {
                  type: Type.STRING,
                  description: 'Texto markdown exacto con los 3 bloques obligatorios de salida.',
                },
              },
              required: [
                'isAlreadyAssertive',
                'mecanismoReactivo',
                'impacto',
                'logicaDemanda',
                'propuestas',
                'maticesLexicos',
                'formattedMarkdown',
              ],
            },
          },
        });

        if (response.text) {
          responseText = response.text;
          break; // Succeeded!
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`Error intentando con modelo ${modelName}:`, err?.message || err);
        // If 503 or 429, wait a bit and try next model
        await new Promise((r) => setTimeout(r, 600));
      }
    }

    if (!responseText) {
      throw lastError || new Error('No se pudo obtener respuesta de los modelos disponibles.');
    }

    const rawText = responseText;
    let parsedData;
    try {
      parsedData = JSON.parse(rawText);
    } catch {
      return res.status(502).json({
        error: 'Error al decodificar la respuesta estructurada del modelo lingüístico.',
        raw: rawText,
      });
    }

    return res.json({
      success: true,
      originalText: text.trim(),
      data: parsedData,
    });
  } catch (error: any) {
    console.error('Error en /api/analyze:', error);
    return res.status(500).json({
      error: error?.message || 'Error interno del servidor durante el análisis discursivo.',
    });
  }
});

async function startServer() {
  const distPath = fs.existsSync(path.resolve(__dirname, 'dist'))
    ? path.resolve(__dirname, 'dist')
    : path.resolve(process.cwd(), 'dist');

  if (process.env.NODE_ENV !== 'production' && !fs.existsSync(distPath)) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Servidor AsertivaLab escuchando en http://0.0.0.0:${PORT}`);
  });
}

startServer();

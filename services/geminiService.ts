import { GoogleGenAI } from "@google/genai";
import { Hive, HiveNote } from '../types';

let apiKey: string | undefined;

if (typeof import.meta !== 'undefined' && import.meta.env) {
  apiKey = import.meta.env.VITE_API_KEY;
}

if (!apiKey) {
  console.warn("API Key for Gemini not found or could not be loaded. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || "" });

export const analyzeHiveNote = async (note: string, hive: Hive, previousNotes: HiveNote[]): Promise<string> => {
  if (!apiKey) {
    return Promise.resolve("Función de IA deshabilitada: La clave de API no está configurada correctamente.");
  }
  
  const history = previousNotes
    .map(n => `[${new Date(n.timestamp).toLocaleString()}] ${n.type}: ${n.content}`)
    .join('\n');

  const prompt = `
    Eres un asistente experto en apicultura. Un apicultor ha proporcionado la siguiente observación 
    sobre una de sus colmenas.

    **Contexto de la Colmena:**
    - Número de colmena: ${hive.number}
    - Fecha de instalación de la reina: ${hive.queenInstallDate}
    - Ubicación: ${hive.locationInApiary}
    - Historial de notas previo (si existe):
    ${history || 'Sin notas previas.'}

    **Nueva Observación del Apicultor:**
    "${note}"

    **Tu Tarea:**
    1.  Analiza la nueva observación en el contexto de la información de la colmena y su historial.
    2.  Identifica posibles problemas (enfermedades, plagas, problemas con la reina, etc.).
    3.  Proporciona consejos concisos, prácticos y accionables.
    4.  Usa un tono amigable y de apoyo.
    5.  Responde en español.
  `;

  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          thinkingConfig: { thinkingBudget: 0 }
        }
    });
    
    const text = response.text;
    return text;
  } catch (error) {
    console.error("Error al llamar a la API de Gemini:", error);
    return "No se pudo obtener una respuesta de la IA en este momento. Por favor, inténtalo de nuevo más tarde.";
  }
};
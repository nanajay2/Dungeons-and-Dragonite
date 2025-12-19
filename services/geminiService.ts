
import { GoogleGenAI, Type } from "@google/genai";

// Initialize with the correct named parameter and directly from process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSessionSummary = async (rawNotes: string): Promise<{ title: string; description: string }> => {
  try {
    // Select gemini-3-flash-preview for basic text tasks like summarization
    const modelName = 'gemini-3-flash-preview';
    const prompt = `
      Sei un maestro narratore e scriba per una campagna di Dungeons & Dragons.
      
      Compito: Trasforma i seguenti appunti grezzi della sessione in un riassunto avvincente in stile "Netflix".
      IMPORTANTE: DEVI SCRIVERE RIGOROSAMENTE IN ITALIANO.
      
      Formatta la tua risposta come un oggetto JSON con due chiavi:
      1. "title": Un titolo episodio accattivante e drammatico (max 6 parole) IN ITALIANO.
      2. "description": Un riassunto drammatico degli eventi (max 80 parole), che finisce con un cliffhanger se appropriato, IN ITALIANO.
      
      Appunti Grezzi:
      "${rawNotes}"
    `;

    // Always use ai.models.generateContent with both model name and prompt/config
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        // Using responseSchema for better structure enforcement
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: 'Titolo drammatico dell\'episodio.',
            },
            description: {
              type: Type.STRING,
              description: 'Riassunto narrativo degli eventi.',
            },
          },
          required: ["title", "description"],
        },
      }
    });

    // Access the text property directly (not as a function call)
    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating summary:", error);
    return {
      title: "Errore Generazione",
      description: "Non è stato possibile generare il riassunto dagli appunti forniti. Riprova."
    };
  }
};

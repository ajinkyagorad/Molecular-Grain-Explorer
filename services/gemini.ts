
import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION_SINGLE, SYSTEM_INSTRUCTION_MEAL } from "../constants";
import { GrainAnalysis, MealAnalysis } from "../types";

// Always use the process.env.API_KEY directly when initializing the client.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeGrain = async (grainQuery: string): Promise<GrainAnalysis> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Retrieve molecular profile for: ${grainQuery}`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_SINGLE,
        responseMimeType: "application/json"
      }
    });
    // The response.text property directly returns the generated text.
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Single Error:", error);
    throw error;
  }
};

export const analyzeMeal = async (items: string[]): Promise<MealAnalysis> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Analyze this meal composition: ${items.join(', ')}`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_MEAL,
        responseMimeType: "application/json"
      }
    });
    // The response.text property directly returns the generated text.
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Meal Error:", error);
    throw error;
  }
};

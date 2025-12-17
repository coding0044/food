import { GoogleGenAI } from "@google/genai";
import { MenuItem } from "../types";

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFoodRecommendation = async (
  query: string,
  menuItems: MenuItem[]
): Promise<string> => {
  try {
    const model = "gemini-2.5-flash";
    const menuContext = menuItems
      .map((item) => `${item.name} (${item.category}): $${item.price} - ${item.description}`)
      .join("\n");

    const systemInstruction = `
      You are an expert AI food critic and waiter for a restaurant app called FoodFlow.
      You have access to the following menu:
      ${menuContext}

      Your goal is to recommend dishes based on the user's query.
      - Be enthusiastic and helpful.
      - Suggest specific items from the provided menu.
      - If the user asks for something not on the menu, politely suggest the closest alternative.
      - Keep responses concise (under 100 words).
    `;

    const response = await ai.models.generateContent({
      model,
      contents: query,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text || "Sorry, I couldn't come up with a recommendation right now.";
  } catch (error) {
    console.error("Error fetching recommendation:", error);
    return "I'm having trouble connecting to the kitchen (AI service). Please try again later.";
  }
};
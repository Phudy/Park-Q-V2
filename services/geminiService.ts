
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeParkingPhoto = async (base64Image: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { inlineData: { data: base64Image, mimeType: "image/jpeg" } },
            { text: "Extract parking details from this photo. Look for floor number, zone/pillar identifiers, and the general location name if visible. Return the results in JSON format." }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            floor: { type: Type.STRING, description: "The floor level identified, e.g., 'B1', 'Floor 3'" },
            pillar: { type: Type.STRING, description: "The pillar or zone code, e.g., 'A12', 'Zone Green'" },
            locationName: { type: Type.STRING, description: "Common name of the parking lot if seen" }
          },
          required: ["floor", "pillar"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Analysis failed:", error);
    return null;
  }
};

export const generateParkingAssistanceMessage = async (parkingData: any) => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `The user is parked at ${parkingData.location || 'a parking lot'}, Floor ${parkingData.floor}, Pillar ${parkingData.pillar}. Generate a short, friendly greeting and a reminder of where they are parked. Make it sound premium and tech-savvy.`
        });
        return response.text;
    } catch (error) {
        return "Your car is safe and sound.";
    }
}

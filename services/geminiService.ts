
import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const MODEL_NAME = 'gemini-2.5-flash';

export const analyzeMealImage = async (base64Image: string, mimeType: string): Promise<{ name: string; calories: number; protein: number; carbs: number; fat: number } | null> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: "Analyze this food image. Estimate the meal name, total calories, and macronutrients (protein, carbs, fat in grams). Return strictly JSON.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            calories: { type: Type.NUMBER },
            protein: { type: Type.NUMBER },
            carbs: { type: Type.NUMBER },
            fat: { type: Type.NUMBER },
          },
          required: ["name", "calories", "protein", "carbs", "fat"],
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return null;
  } catch (error) {
    console.error("Error analyzing meal image:", error);
    return null;
  }
};

export const analyzeMealText = async (description: string): Promise<{ name: string; calories: number; protein: number; carbs: number; fat: number } | null> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Analyze this meal description: "${description}". Estimate the total calories and macronutrients. Return strictly JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            calories: { type: Type.NUMBER },
            protein: { type: Type.NUMBER },
            carbs: { type: Type.NUMBER },
            fat: { type: Type.NUMBER },
          },
          required: ["name", "calories", "protein", "carbs", "fat"],
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return null;
  } catch (error) {
    console.error("Error analyzing meal text:", error);
    return null;
  }
};

export const generateWorkoutPlan = async (userGoal: string, fitnessLevel: string, daysPerWeek: number): Promise<any | null> => {
  try {
    const prompt = `Create a weekly workout plan for a user with goal: "${userGoal}", fitness level: "${fitnessLevel}", available days: ${daysPerWeek}. Return a structured JSON response.`;
    
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            planName: { type: Type.STRING },
            overview: { type: Type.STRING },
            schedule: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  focus: { type: Type.STRING },
                  exercises: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING }
                  },
                  duration: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return null;
  } catch (error) {
    console.error("Error generating workout plan:", error);
    return null;
  }
};

export const getAICoachResponse = async (message: string, context: string): Promise<string> => {
  try {
     const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Context: ${context}\nUser: ${message}\nCoach: Provide a short, motivating, and scientifically accurate fitness answer.`,
    });
    return response.text || "I'm having trouble connecting to the fitness database right now.";
  } catch (error) {
    console.error("Error getting coach response:", error);
    return "Sorry, I couldn't process that request.";
  }
};

export const generateDailyInsight = async (stats: any, userProfile: any): Promise<{status: 'On Track' | 'Needs Attention' | 'Excellent', message: string} | null> => {
  try {
    const prompt = `
      User Profile: ${JSON.stringify(userProfile)}
      Today's Stats: ${JSON.stringify(stats)}
      
      Analyze if the user is doing exercises, diet, walk, and steps properly based on their goal.
      Return a JSON object with a status (Enum: 'On Track', 'Needs Attention', 'Excellent') and a short, punchy 1-sentence advice message.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
           type: Type.OBJECT,
           properties: {
             status: { type: Type.STRING, enum: ['On Track', 'Needs Attention', 'Excellent'] },
             message: { type: Type.STRING }
           }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return { status: 'Needs Attention', message: 'Keep moving to hit your goals!' };
  } catch (error) {
    return null;
  }
}

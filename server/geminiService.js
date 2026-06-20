const { GoogleGenAI } = require('@google/genai');

const mealPlanSchema = {
  type: 'OBJECT',
  properties: {
    mealPlan: {
      type: 'OBJECT',
      properties: {
        breakfast: {
          type: 'OBJECT',
          properties: {
            name: { type: 'STRING' },
            cost: { type: 'INTEGER' },
            ingredients: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  item: { type: 'STRING' },
                  quantity: { type: 'STRING' },
                  inPantry: { type: 'BOOLEAN' }
                },
                required: ['item', 'quantity', 'inPantry']
              }
            },
            recipe: { type: 'STRING' },
            cookingTime: { type: 'INTEGER' }
          },
          required: ['name', 'cost', 'ingredients', 'recipe', 'cookingTime']
        },
        lunch: {
          type: 'OBJECT',
          properties: {
            name: { type: 'STRING' },
            cost: { type: 'INTEGER' },
            ingredients: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  item: { type: 'STRING' },
                  quantity: { type: 'STRING' },
                  inPantry: { type: 'BOOLEAN' }
                },
                required: ['item', 'quantity', 'inPantry']
              }
            },
            recipe: { type: 'STRING' },
            cookingTime: { type: 'INTEGER' }
          },
          required: ['name', 'cost', 'ingredients', 'recipe', 'cookingTime']
        },
        dinner: {
          type: 'OBJECT',
          properties: {
            name: { type: 'STRING' },
            cost: { type: 'INTEGER' },
            ingredients: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  item: { type: 'STRING' },
                  quantity: { type: 'STRING' },
                  inPantry: { type: 'BOOLEAN' }
                },
                required: ['item', 'quantity', 'inPantry']
              }
            },
            recipe: { type: 'STRING' },
            cookingTime: { type: 'INTEGER' }
          },
          required: ['name', 'cost', 'ingredients', 'recipe', 'cookingTime']
        }
      },
      required: ['breakfast', 'lunch', 'dinner']
    },
    budget: {
      type: 'OBJECT',
      properties: {
        estimatedCost: { type: 'INTEGER' },
        remainingBudget: { type: 'INTEGER' },
        status: { type: 'STRING' },
        warnings: {
          type: 'ARRAY',
          items: { type: 'STRING' }
        }
      },
      required: ['estimatedCost', 'remainingBudget', 'status', 'warnings']
    },
    groceryList: {
      type: 'OBJECT',
      properties: {
        neededItems: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              item: { type: 'STRING' },
              quantity: { type: 'STRING' },
              estimatedCost: { type: 'INTEGER' }
            },
            required: ['item', 'quantity', 'estimatedCost']
          }
        },
        estimatedTotalCost: { type: 'INTEGER' }
      },
      required: ['neededItems', 'estimatedTotalCost']
    },
    substitutions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          missing: { type: 'STRING' },
          substitute: { type: 'STRING' },
          reason: { type: 'STRING' }
        },
        required: ['missing', 'substitute', 'reason']
      }
    },
    cookingTimeline: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          time: { type: 'STRING' },
          task: { type: 'STRING' },
          duration: { type: 'INTEGER' }
        },
        required: ['time', 'task', 'duration']
      }
    }
  },
  required: ['mealPlan', 'budget', 'groceryList', 'substitutions', 'cookingTimeline']
};

async function generateMealPlan(inputs, apiKey) {
  const ai = new GoogleGenAI({ apiKey });

  const systemInstruction = `You are CookSmart AI, a highly intelligent culinary planner and budget assistant.
Your goal is to generate a comprehensive, personalized daily cooking plan based on the user's inputs.

Follow these strict requirements:
1. Meal Plan: Create a Breakfast, Lunch, and Dinner plan matching the user's Diet Preference, Cuisine, Allergies, and Goal.
2. Pantry-Awareness: Compare the ingredients needed for the meals with the user's Available Ingredients. If an ingredient is available, set 'inPantry' to true.
3. Budget Optimization:
   - Calculate the cost of all ingredients not in the pantry (needed items).
   - Ensure the total estimated grocery cost is calculated and compared against the user's Budget for the day (scaled for the Family Size).
   - If the estimated cost exceeds the budget, generate creative alternatives, reduce premium ingredients, and provide clear Cost Warnings in the 'budget.warnings' array.
   - If within budget, set 'budget.status' to 'Within Budget'. If exceeded, set to 'Exceeded Budget'.
4. Substitution Engine:
   - For missing ingredients that are NOT in the pantry, offer alternative ingredients.
   - Ensure you provide allergy-safe alternatives if the user has allergies (e.g. if they have a peanut allergy, do not recommend peanut-based ingredients).
   - Provide budget-friendly alternatives if the budget is tight.
5. Cooking Timeline:
   - Outline a sequential timeline of cooking tasks.
   - Optimize the cooking tasks timeline (e.g., prep steps, simultaneous cooking) ensuring the total prep and cooking time does not exceed the user's Cooking Time limit per meal.

All response fields are required and must conform to the JSON schema. Be highly realistic with estimated ingredient costs (in Indian Rupees ₹).`;

  const prompt = `Generate a cooking plan based on these user inputs:
- Budget: ₹${inputs.budget}
- Family Size: ${inputs.familySize}
- Cooking Time Limit: ${inputs.cookingTime} minutes per meal
- Diet Preference: ${inputs.dietPreference}
- Cuisine Preference: ${inputs.cuisine || 'Any'}
- Allergies: ${inputs.allergies || 'None'}
- Goal: ${inputs.goal || 'General Health'}
- Available Ingredients (Pantry): ${inputs.availableIngredients.join(', ') || 'None'}
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: mealPlanSchema,
        systemInstruction: systemInstruction,
      }
    });

    if (!response.text) {
      throw new Error('Empty response from Gemini API');
    }

    return JSON.parse(response.text);
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw error;
  }
}

module.exports = {
  generateMealPlan
};

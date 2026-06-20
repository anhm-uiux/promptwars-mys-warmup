require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { generateMealPlan } = require('./geminiService');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Input validation middleware
function validatePlanInputs(req, res, next) {
  const {
    budget,
    familySize,
    cookingTime,
    dietPreference,
    availableIngredients
  } = req.body;

  if (budget === undefined || isNaN(budget) || budget <= 0 || budget >= 100000) {
    return res.status(400).json({ error: 'Invalid budget. Must be a number between 1 and 99,999.' });
  }

  if (familySize === undefined || isNaN(familySize) || familySize <= 0 || familySize >= 20) {
    return res.status(400).json({ error: 'Invalid family size. Must be a number between 1 and 19.' });
  }

  if (cookingTime === undefined || isNaN(cookingTime) || cookingTime <= 0) {
    return res.status(400).json({ error: 'Invalid cooking time. Must be a number greater than 0.' });
  }

  const validDiets = ['vegetarian', 'non-vegetarian', 'vegan', 'veg', 'non-veg'];
  if (!dietPreference || !validDiets.includes(dietPreference.toLowerCase())) {
    return res.status(400).json({ error: 'Invalid diet preference. Must be vegetarian, non-vegetarian, or vegan.' });
  }

  if (!Array.isArray(availableIngredients)) {
    return res.status(400).json({ error: 'Available ingredients must be provided as an array.' });
  }

  next();
}

// POST endpoint to generate plan
app.post('/api/generate-plan', validatePlanInputs, async (req, res) => {
  // Check API key from env or header
  const apiKey = process.env.GEMINI_API_KEY || req.headers['x-gemini-key'];

  if (!apiKey) {
    return res.status(400).json({
      error: 'Gemini API Key is missing. Please set GEMINI_API_KEY in server environment variables (.env) or provide it via x-gemini-key header.'
    });
  }

  try {
    const mealPlan = await generateMealPlan(req.body, apiKey);
    res.json(mealPlan);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to generate meal plan. Please check your API key, connection, and input parameters.',
      details: error.message
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

app.listen(PORT, () => {
  console.log(`CookSmart AI server running on http://localhost:${PORT}`);
});

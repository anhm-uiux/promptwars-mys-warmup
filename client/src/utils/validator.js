export function validateInputs(inputs) {
  const errors = {};

  const budget = parseFloat(inputs.budget);
  if (isNaN(budget) || budget <= 0) {
    errors.budget = 'Budget must be a positive number';
  } else if (budget >= 100000) {
    errors.budget = 'Budget must be less than ₹100,000';
  }

  const familySize = parseInt(inputs.familySize, 10);
  if (isNaN(familySize) || familySize <= 0) {
    errors.familySize = 'Family size must be at least 1';
  } else if (familySize >= 20) {
    errors.familySize = 'Family size must be less than 20';
  }

  const cookingTime = parseInt(inputs.cookingTime, 10);
  if (isNaN(cookingTime) || cookingTime <= 0) {
    errors.cookingTime = 'Cooking time limit must be greater than 0 minutes';
  }

  if (!inputs.dietPreference) {
    errors.dietPreference = 'Please select a dietary preference';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

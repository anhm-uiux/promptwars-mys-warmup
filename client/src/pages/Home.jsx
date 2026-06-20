import React, { useState } from 'react';
import { ChefHat, Plus, X, DollarSign, Users, Clock, AlertTriangle, Key } from 'lucide-react';
import { validateInputs } from '../utils/validator';

export default function Home({ onSubmit, isLoading, savedInputs }) {
  const [inputs, setInputs] = useState(savedInputs || {
    budget: '300',
    familySize: '4',
    cookingTime: '30',
    dietPreference: 'vegetarian',
    cuisine: 'South Indian',
    allergies: '',
    goal: 'High Protein',
    availableIngredients: ['Rice', 'Onion', 'Tomato']
  });

  const [ingredientInput, setIngredientInput] = useState('');
  const [customKey, setCustomKey] = useState(localStorage.getItem('gemini_api_key') || '');
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [errors, setErrors] = useState({});

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const addIngredient = () => {
    const trimmed = ingredientInput.trim();
    if (trimmed && !inputs.availableIngredients.includes(trimmed)) {
      setInputs(prev => ({
        ...prev,
        availableIngredients: [...prev.availableIngredients, trimmed]
      }));
      setIngredientInput('');
    }
  };

  const removeIngredient = (index) => {
    setInputs(prev => ({
      ...prev,
      availableIngredients: prev.availableIngredients.filter((_, i) => i !== index)
    }));
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addIngredient();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { isValid, errors: validationErrors } = validateInputs(inputs);
    
    if (!isValid) {
      setErrors(validationErrors);
      return;
    }

    if (customKey) {
      localStorage.setItem('gemini_api_key', customKey);
    } else {
      localStorage.removeItem('gemini_api_key');
    }

    onSubmit(inputs, customKey);
  };

  const dietOptions = [
    { id: 'vegetarian', label: 'Vegetarian', desc: 'No meat, poultry, or fish', icon: '🥦' },
    { id: 'non-vegetarian', label: 'Non-Veg', desc: 'Includes all meats and seafood', icon: '🍗' },
    { id: 'vegan', label: 'Vegan', desc: 'Plant-based exclusively', icon: '🌱' }
  ];

  const goalOptions = ['High Protein', 'Weight Loss', 'Low Cost', 'Quick Meals', 'Balanced Diet'];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      {/* Brand Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center p-3 bg-brand-500 text-white rounded-2xl shadow-lg mb-4">
          <ChefHat size={32} />
        </div>
        <h1 className="text-4xl font-extrabold font-outfit text-slate-900 tracking-tight mb-2">
          CookSmart <span className="text-brand-600">AI</span>
        </h1>
        <p className="text-slate-600 max-w-md mx-auto">
          Tailor-made meal plans, grocery shopping lists, and smart ingredient substitutions generated for your budget and goals.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel rounded-3xl p-6 md:p-8 space-y-8">
        {/* API Key Toggle Section */}
        <div className="border-b border-slate-200/50 pb-4">
          <button
            type="button"
            onClick={() => setShowKeyInput(!showKeyInput)}
            className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-brand-600 transition"
          >
            <Key size={14} />
            {showKeyInput ? 'Hide Custom API Key Configuration' : 'Use Custom Gemini API Key (Optional)'}
          </button>
          {showKeyInput && (
            <div className="mt-3 p-4 bg-white/50 border border-slate-200 rounded-xl space-y-2">
              <label className="block text-xs font-medium text-slate-600">Gemini API Key</label>
              <input
                type="password"
                value={customKey}
                onChange={(e) => setCustomKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <p className="text-[10px] text-slate-400">
                If provided, we will prioritize this key via the request headers. Otherwise, the server's default environment key will be used.
              </p>
            </div>
          )}
        </div>

        {/* Section 1: Day Details */}
        <div>
          <h2 className="text-lg font-bold font-outfit text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-600 text-xs flex items-center justify-center font-bold">1</span>
            Basic Setup
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Budget */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700 flex items-center gap-1">
                <DollarSign size={16} className="text-slate-400" />
                Daily Budget (₹)
              </label>
              <input
                type="number"
                value={inputs.budget}
                onChange={(e) => handleInputChange('budget', e.target.value)}
                placeholder="e.g. 300"
                className={`w-full px-4 py-3 bg-white/70 border ${errors.budget ? 'border-red-400 focus:ring-red-400' : 'border-slate-200 focus:ring-brand-500'} rounded-xl focus:outline-none focus:ring-2 transition`}
              />
              {errors.budget && <p className="text-xs text-red-500 flex items-center gap-1 mt-1"><AlertTriangle size={12}/>{errors.budget}</p>}
            </div>

            {/* Family Size */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700 flex items-center gap-1">
                <Users size={16} className="text-slate-400" />
                Family Size
              </label>
              <input
                type="number"
                value={inputs.familySize}
                onChange={(e) => handleInputChange('familySize', e.target.value)}
                placeholder="e.g. 4"
                className={`w-full px-4 py-3 bg-white/70 border ${errors.familySize ? 'border-red-400 focus:ring-red-400' : 'border-slate-200 focus:ring-brand-500'} rounded-xl focus:outline-none focus:ring-2 transition`}
              />
              {errors.familySize && <p className="text-xs text-red-500 flex items-center gap-1 mt-1"><AlertTriangle size={12}/>{errors.familySize}</p>}
            </div>

            {/* Cooking Time */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700 flex items-center gap-1">
                <Clock size={16} className="text-slate-400" />
                Cooking Time Limit (min)
              </label>
              <input
                type="number"
                value={inputs.cookingTime}
                onChange={(e) => handleInputChange('cookingTime', e.target.value)}
                placeholder="e.g. 30"
                className={`w-full px-4 py-3 bg-white/70 border ${errors.cookingTime ? 'border-red-400 focus:ring-red-400' : 'border-slate-200 focus:ring-brand-500'} rounded-xl focus:outline-none focus:ring-2 transition`}
              />
              {errors.cookingTime && <p className="text-xs text-red-500 flex items-center gap-1 mt-1"><AlertTriangle size={12}/>{errors.cookingTime}</p>}
            </div>
          </div>
        </div>

        {/* Section 2: Preferences */}
        <div>
          <h2 className="text-lg font-bold font-outfit text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-600 text-xs flex items-center justify-center font-bold">2</span>
            Preferences & Diet
          </h2>
          <div className="space-y-6">
            {/* Diet preferences cards */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">Dietary Profile</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {dietOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleInputChange('dietPreference', opt.id)}
                    className={`flex items-start gap-3 p-4 rounded-2xl border text-left transition ${
                      inputs.dietPreference === opt.id
                        ? 'border-brand-500 bg-brand-50/50 ring-2 ring-brand-500/20'
                        : 'border-slate-200 bg-white/50 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    <span className="text-2xl mt-0.5">{opt.icon}</span>
                    <div>
                      <div className="font-bold text-slate-800 text-sm">{opt.label}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{opt.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Goal choices */}
              <div className="space-y-2 md:col-span-1">
                <label className="block text-sm font-semibold text-slate-700">Nutrition Goal</label>
                <select
                  value={inputs.goal}
                  onChange={(e) => handleInputChange('goal', e.target.value)}
                  className="w-full px-4 py-3 bg-white/70 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                >
                  {goalOptions.map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              {/* Cuisine */}
              <div className="space-y-2 md:col-span-1">
                <label className="block text-sm font-semibold text-slate-700">Cuisine Style</label>
                <input
                  type="text"
                  value={inputs.cuisine}
                  onChange={(e) => handleInputChange('cuisine', e.target.value)}
                  placeholder="e.g. South Indian, Mediterranean"
                  className="w-full px-4 py-3 bg-white/70 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                />
              </div>

              {/* Allergies */}
              <div className="space-y-2 md:col-span-1">
                <label className="block text-sm font-semibold text-slate-700">Allergies (if any)</label>
                <input
                  type="text"
                  value={inputs.allergies}
                  onChange={(e) => handleInputChange('allergies', e.target.value)}
                  placeholder="e.g. Peanuts, Dairy, Gluten"
                  className="w-full px-4 py-3 bg-white/70 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Pantry Inventory */}
        <div>
          <h2 className="text-lg font-bold font-outfit text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-600 text-xs flex items-center justify-center font-bold">3</span>
            Available Ingredients (Pantry)
          </h2>
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={ingredientInput}
                onChange={(e) => setIngredientInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Add ingredient (e.g. Milk, Onions, Rice) and press Add or Enter"
                className="flex-1 px-4 py-3 bg-white/70 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
              />
              <button
                type="button"
                onClick={addIngredient}
                className="px-5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl flex items-center justify-center gap-1 font-semibold transition"
              >
                <Plus size={16} />
                Add
              </button>
            </div>

            {/* List of tags */}
            <div className="flex flex-wrap gap-2 p-4 bg-white/40 border border-slate-200/50 rounded-2xl min-h-[60px]">
              {inputs.availableIngredients.length === 0 ? (
                <span className="text-xs text-slate-400 self-center">No ingredients added yet. The AI will assume an empty pantry.</span>
              ) : (
                inputs.availableIngredients.map((ing, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 bg-brand-100 text-brand-700 px-3 py-1.5 rounded-full text-xs font-semibold"
                  >
                    {ing}
                    <button
                      type="button"
                      onClick={() => removeIngredient(idx)}
                      className="hover:bg-brand-200 rounded-full p-0.5 transition"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-300 text-white font-extrabold font-outfit text-base rounded-2xl shadow-xl shadow-brand-500/20 flex items-center justify-center gap-2 transition"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Crafting Your Custom AI Menu...
              </>
            ) : (
              'Generate Smart Cooking Plan'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

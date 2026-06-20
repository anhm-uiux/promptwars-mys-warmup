import React, { useState } from 'react';
import {
  Calendar, CheckSquare, Square, DollarSign, Users, Clock, ArrowLeft, RefreshCw,
  ShoppingBag, Flame, Award, Heart, HelpCircle, ArrowUpRight, Plus, Droplets
} from 'lucide-react';
import MealCard from '../components/MealCard';

export default function Results({ data, inputs, onBack, onRegenerate }) {
  const { mealPlan, budget, groceryList, substitutions, cookingTimeline } = data;

  const [activeMealType, setActiveMealType] = useState('breakfast');
  const [completedTasks, setCompletedTasks] = useState({});
  const [boughtItems, setBoughtItems] = useState({});
  const [waterCups, setWaterCups] = useState(3);

  // Parse details for active meal
  const activeMeal = mealPlan[activeMealType];

  const toggleTask = (index) => {
    setCompletedTasks(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const toggleGrocery = (index) => {
    setBoughtItems(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const handleWaterAdd = () => {
    if (waterCups < 10) setWaterCups(prev => prev + 1);
  };

  const activeDateIndex = 1; // Highlight Monday (Mon 22) matching FlavorFit
  const dates = [
    { day: 'Sun', num: '21' },
    { day: 'Mon', num: '22', active: true },
    { day: 'Tue', num: '23' },
    { day: 'Wed', num: '27' },
    { day: 'Thu', num: '28' }
  ];

  // Budget ring calculations
  const budgetLimit = inputs.budget;
  const spentAmount = groceryList.estimatedTotalCost;
  const budgetPercentage = Math.min(Math.round((spentAmount / budgetLimit) * 100), 100);
  const strokeDashoffset = 150 - (150 * budgetPercentage) / 100; // 150 is circumference for r=24

  // Get matching food emojis for ingredients
  const getFoodEmoji = (item) => {
    const name = item.toLowerCase();
    if (name.includes('rice') || name.includes('semolina') || name.includes('flour')) return '🌾';
    if (name.includes('onion')) return '🧅';
    if (name.includes('tomato')) return '🍅';
    if (name.includes('carrot')) return '🥕';
    if (name.includes('curry') || name.includes('spice') || name.includes('powder')) return '🧂';
    if (name.includes('dal') || name.includes('bean') || name.includes('lentil')) return '🫘';
    if (name.includes('milk') || name.includes('yogurt') || name.includes('curd') || name.includes('paneer')) return '🥛';
    if (name.includes('oil') || name.includes('butter') || name.includes('ghee')) return '🧈';
    if (name.includes('egg')) return '🍳';
    if (name.includes('chicken') || name.includes('meat') || name.includes('fish') || name.includes('shrimp')) return '🍗';
    return '🥗';
  };

  // Mock macro values based on Diet / Goal
  const macros = {
    protein: inputs.goal === 'High Protein' ? 95 : 65,
    carbs: inputs.goal === 'Weight Loss' ? 220 : 310,
    fats: inputs.dietPreference === 'vegan' ? 55 : 72
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 font-sans">
      {/* Top Header/Navbar */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200/50">
        <div className="flex items-center gap-2">
          <ChefHatIcon />
          <span className="text-xl font-black font-outfit text-slate-800 tracking-tight">CookSmart AI</span>
        </div>
        <div className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-500">
          <button className="text-brand-600 border-b-2 border-brand-600 pb-1">Dashboard</button>
          <button className="hover:text-brand-600 transition pb-1">Meal Plans</button>
          <button className="hover:text-brand-600 transition pb-1">Pantry Settings</button>
          <button className="hover:text-brand-600 transition pb-1">Analytics</button>
          <button className="hover:text-brand-600 transition pb-1">Forum</button>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onRegenerate}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white/70 hover:bg-white text-slate-700 hover:text-brand-600 text-xs font-bold rounded-xl border border-slate-200/60 shadow-sm transition"
          >
            <RefreshCw size={13} />
            Regenerate
          </button>
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl shadow-sm transition"
          >
            <ArrowLeft size={13} />
            Edit Setup
          </button>
        </div>
      </div>

      {/* Welcome Banner */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold font-outfit text-slate-900 tracking-tight">
            Hello, Chef Jessica
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            You have <span className="font-extrabold text-brand-600">{cookingTimeline.length} activities</span> scheduled for today
          </p>
        </div>
        <div className="relative">
          <input
            type="text"
            placeholder="Search by recipes and more..."
            className="w-full md:w-64 pl-10 pr-4 py-2.5 bg-white/60 border border-slate-200/60 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition"
          />
          <span className="absolute left-3.5 top-3.5 text-slate-400">🔍</span>
        </div>
      </div>

      {/* Warning display */}
      {budget.warnings && budget.warnings.length > 0 && (
        <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-2xl flex items-start gap-3 text-orange-800 text-sm">
          <AlertTriangleIcon />
          <div>
            <div className="font-bold">Budget Warnings Raised</div>
            <ul className="list-disc list-inside mt-1 space-y-1 text-xs text-orange-700">
              {budget.warnings.map((warn, i) => <li key={i}>{warn}</li>)}
            </ul>
          </div>
        </div>
      )}

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Column 1: Today's Schedule (To-Do list) - takes 3/12 cols */}
        <div className="lg:col-span-3 glass-panel rounded-3xl p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black font-outfit text-slate-800 uppercase tracking-wider">Today's Schedule</h2>
            <button className="text-xs text-brand-600 hover:text-brand-700 font-bold">Edit</button>
          </div>

          {/* Date Selector Row */}
          <div className="flex justify-between items-center bg-white/40 border border-slate-200/30 rounded-xl p-2">
            {dates.map((d, i) => (
              <button
                key={i}
                className={`flex flex-col items-center p-2 rounded-lg transition-all ${
                  d.active
                    ? 'bg-brand-600 text-white font-bold shadow-md shadow-brand-500/20'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                <span className="text-[10px] uppercase font-bold tracking-tight">{d.day}</span>
                <span className="text-xs mt-0.5">{d.num}</span>
              </button>
            ))}
          </div>

          {/* Timeline Checklist */}
          <div className="relative pl-4 space-y-5 border-l-2 border-slate-200/80">
            {cookingTimeline.map((item, idx) => {
              const isCompleted = !!completedTasks[idx];
              return (
                <div key={idx} className="relative group">
                  {/* Timeline dot connector */}
                  <div className={`absolute -left-[23px] top-1.5 w-3 h-3 rounded-full border-2 transition ${
                    isCompleted ? 'bg-brand-600 border-brand-600' : 'bg-white border-slate-300 group-hover:border-slate-400'
                  }`} />

                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleTask(idx)}
                      className="mt-1 text-slate-400 hover:text-brand-600 transition"
                    >
                      {isCompleted ? (
                        <span className="text-brand-600">✅</span>
                      ) : (
                        <div className="w-4 h-4 border-2 border-slate-300 rounded hover:border-brand-500 bg-white" />
                      )}
                    </button>
                    <div>
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">{item.time}</span>
                      <h4 className={`text-xs font-bold font-outfit mt-0.5 transition ${isCompleted ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                        {item.task}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">{item.duration} mins duration</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Column 2: Dashboard Analytics & Groceries & Sub - takes 5/12 cols */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Report Goals Cards Grid */}
          <div className="glass-panel rounded-3xl p-5 space-y-4">
            <h2 className="text-sm font-black font-outfit text-slate-800 uppercase tracking-wider">Report Goals this week</h2>
            
            <div className="grid grid-cols-2 gap-4">
              {/* Budget ring card */}
              <div className="bg-white/60 rounded-2xl p-4 flex items-center justify-between border border-slate-200/40">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Budget</span>
                  <div className="text-base font-extrabold text-slate-800 mt-1 font-outfit">₹{spentAmount}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Goal ₹{budgetLimit}</div>
                </div>
                <div className="relative w-12 h-12 flex items-center justify-center">
                  <svg className="w-12 h-12">
                    <circle className="text-slate-200" strokeWidth="3" stroke="currentColor" fill="transparent" r="19" cx="24" cy="24" />
                    <circle
                      className="text-brand-600 progress-ring-circle"
                      strokeWidth="3"
                      strokeDasharray="120"
                      strokeDashoffset={120 - (120 * budgetPercentage) / 100}
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="transparent"
                      r="19"
                      cx="24"
                      cy="24"
                    />
                  </svg>
                  <span className="absolute text-[9px] font-black text-slate-700">{budgetPercentage}%</span>
                </div>
              </div>

              {/* Family Size card */}
              <div className="bg-white/60 rounded-2xl p-4 flex items-center justify-between border border-slate-200/40">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Family</span>
                  <div className="text-base font-extrabold text-slate-800 mt-1 font-outfit">{inputs.familySize} Members</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Portions optimized</div>
                </div>
                <span className="text-2xl p-2 bg-orange-50 text-orange-500 rounded-xl">👨‍👩‍👧‍👦</span>
              </div>

              {/* Goal Align card */}
              <div className="bg-white/60 rounded-2xl p-4 flex items-center justify-between border border-slate-200/40">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Active Goal</span>
                  <div className="text-xs font-extrabold text-slate-800 mt-1 font-outfit line-clamp-1">{inputs.goal}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Plan Align: 100%</div>
                </div>
                <span className="text-2xl p-2 bg-emerald-50 text-emerald-500 rounded-xl">🎯</span>
              </div>

              {/* Calories card */}
              <div className="bg-white/60 rounded-2xl p-4 flex items-center justify-between border border-slate-200/40">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Active Meal Type</span>
                  <div className="text-base font-extrabold text-brand-600 mt-1 font-outfit capitalize">{activeMealType}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Click meal cards to load</div>
                </div>
                <span className="text-2xl p-2 bg-red-50 text-red-500 rounded-xl">🔥</span>
              </div>
            </div>

            {/* Daily Intake Trackers */}
            <div className="pt-2 grid grid-cols-2 gap-4 border-t border-slate-200/40">
              {/* Macros indicator */}
              <div className="space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1">
                  <Award size={12}/> Daily Macro Target
                </span>
                <div className="flex gap-2 text-[10px]">
                  <div className="bg-brand-50 text-brand-700 px-2 py-1 rounded-lg font-bold">P: {macros.protein}g</div>
                  <div className="bg-amber-50 text-amber-700 px-2 py-1 rounded-lg font-bold">C: {macros.carbs}g</div>
                  <div className="bg-rose-50 text-rose-700 px-2 py-1 rounded-lg font-bold">F: {macros.fats}g</div>
                </div>
              </div>

              {/* Interactive Water Cup Tracker */}
              <div className="flex items-center justify-between bg-white/40 border border-slate-200/30 rounded-xl p-2">
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Water Intake</span>
                  <div className="text-[11px] font-extrabold text-slate-700">{waterCups * 250}ml / Goal 2.5L</div>
                </div>
                <button
                  onClick={handleWaterAdd}
                  className="p-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Grocery Shopping list card */}
          <div className="glass-panel rounded-3xl p-5 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-black font-outfit text-slate-800 uppercase tracking-wider">Shopping List</h2>
              <span className="text-xs bg-brand-50 text-brand-600 px-2 py-0.5 rounded-lg font-bold">₹{groceryList.estimatedTotalCost} Est.</span>
            </div>

            <div className="space-y-2.5 max-h-[190px] overflow-y-auto pr-1">
              {groceryList.neededItems.map((item, idx) => {
                const isBought = !!boughtItems[idx];
                return (
                  <div
                    key={idx}
                    className="flex justify-between items-center p-2.5 rounded-xl bg-white/50 border border-slate-200/30 hover:bg-white transition"
                  >
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleGrocery(idx)}
                        className="text-slate-400 hover:text-brand-600 transition"
                      >
                        {isBought ? '✅' : '⬜'}
                      </button>
                      <div>
                        <span className={`text-xs font-bold ${isBought ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                          {item.item}
                        </span>
                        <span className="text-[10px] text-slate-400 block">{item.quantity}</span>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-slate-600">₹{item.estimatedCost}</span>
                  </div>
                );
              })}
            </div>

            <button className="w-full py-2.5 bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-extrabold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-1.5">
              <ShoppingBag size={14} />
              Shop Now
            </button>
          </div>

          {/* Substitution list card */}
          <div className="glass-panel rounded-3xl p-5 space-y-3.5">
            <h2 className="text-sm font-black font-outfit text-slate-800 uppercase tracking-wider">AI Substitutions</h2>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="border-b border-slate-200/60 text-slate-400 font-extrabold uppercase">
                    <th className="pb-2">Missing</th>
                    <th className="pb-2 pl-2">Substitute</th>
                    <th className="pb-2 pl-2">Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {substitutions.map((sub, idx) => (
                    <tr key={idx} className="border-b border-slate-200/20 last:border-b-0 hover:bg-white/40 transition">
                      <td className="py-2.5 font-bold text-slate-500">{sub.missing}</td>
                      <td className="py-2.5 pl-2 font-bold text-brand-600">{sub.substitute}</td>
                      <td className="py-2.5 pl-2 text-slate-500 line-clamp-2 max-w-[180px] leading-relaxed">{sub.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Column 3: Meal Select & Floating Recipe Phone Mock - takes 4/12 cols */}
        <div className="lg:col-span-4 space-y-6">
          {/* Meal Selection Cards Stack */}
          <div className="space-y-3">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider px-1">Choose Plan</h2>
            <MealCard
              meal={mealPlan.breakfast}
              type="breakfast"
              isActive={activeMealType === 'breakfast'}
              onClick={() => setActiveMealType('breakfast')}
            />
            <MealCard
              meal={mealPlan.lunch}
              type="lunch"
              isActive={activeMealType === 'lunch'}
              onClick={() => setActiveMealType('lunch')}
            />
            <MealCard
              meal={mealPlan.dinner}
              type="dinner"
              isActive={activeMealType === 'dinner'}
              onClick={() => setActiveMealType('dinner')}
            />
          </div>

          {/* Floating Recipe Card (Styled like Jessica's Phone Card mockup) */}
          <div className="glass-panel rounded-[32px] p-4 border border-brand-500/20 shadow-2xl relative overflow-hidden bg-gradient-to-b from-white via-white to-brand-50/20">
            {/* Top Device Notch Design Accent */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-900 rounded-b-xl z-20" />
            
            <div className="pt-3 space-y-4">
              {/* Recipe Image with overlay tag */}
              <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-gradient-to-br from-brand-400 to-indigo-600 flex items-center justify-center">
                <span className="text-5xl">{getFoodEmoji(activeMeal.name)}</span>
                <span className="absolute bottom-3 left-3 bg-white/90 backdrop-blur text-slate-800 text-[10px] font-black uppercase px-2 py-1 rounded-lg">
                  {activeMealType}
                </span>
              </div>

              {/* Title & metadata */}
              <div>
                <h3 className="text-lg font-black font-outfit text-slate-950 leading-tight">
                  {activeMeal.name}
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <span className="bg-brand-50 text-brand-600 text-[10px] font-extrabold px-2 py-0.5 rounded">
                    Main Dish
                  </span>
                  <span className="flex items-center gap-0.5 text-slate-500 text-[10px] font-semibold">
                    🔥 350kcal
                  </span>
                  <span className="flex items-center gap-0.5 text-slate-500 text-[10px] font-semibold">
                    ⏱️ {activeMeal.cookingTime} mins
                  </span>
                </div>
              </div>

              {/* Ingredients grid */}
              <div className="space-y-2 bg-white/70 rounded-2xl p-3 border border-slate-200/30">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide">Ingredients</h4>
                <div className="grid grid-cols-3 gap-2">
                  {activeMeal.ingredients.map((ing, idx) => (
                    <div key={idx} className="flex flex-col items-center bg-white border border-slate-200/50 p-2 rounded-xl text-center">
                      <span className="text-lg">{getFoodEmoji(ing.item)}</span>
                      <span className="text-[9px] font-bold text-slate-800 line-clamp-1 mt-1">{ing.item}</span>
                      <span className="text-[8px] text-slate-400 mt-0.5">{ing.quantity}</span>
                      {ing.inPantry && (
                        <span className="text-[7px] font-black text-brand-600 mt-0.5 tracking-tighter bg-brand-50 px-1 rounded">PANTRY</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Recipe Steps list */}
              <div className="space-y-2 bg-white/70 rounded-2xl p-3 border border-slate-200/30">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide">Instructions</h4>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  {activeMeal.recipe}
                </p>
              </div>

              {/* Explore button */}
              <button className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-1.5">
                Explore Full Recipe
                <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// Inline SVGs / icons for clean code
function ChefHatIcon() {
  return (
    <div className="bg-brand-500 text-white p-1.5 rounded-lg flex items-center justify-center">
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 18V6a4 4 0 0 1 8 0v12" />
        <path d="M18 18V9a4 4 0 0 0-8 0v9" />
        <path d="M3 18h18" />
        <path d="M3 22h18" />
      </svg>
    </div>
  );
}

function AlertTriangleIcon() {
  return (
    <svg className="w-5 h-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  );
}

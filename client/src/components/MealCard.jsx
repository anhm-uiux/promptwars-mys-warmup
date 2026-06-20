import React from 'react';
import { Clock, DollarSign, ChevronRight } from 'lucide-react';

export default function MealCard({ meal, type, isActive, onClick }) {
  const getIcon = () => {
    switch (type.toLowerCase()) {
      case 'breakfast': return '🍳';
      case 'lunch': return '🍛';
      case 'dinner': return '🍜';
      default: return '🍎';
    }
  };

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between p-4 rounded-2xl border text-left transition-all duration-300 ${
        isActive
          ? 'bg-brand-600 border-brand-600 text-white shadow-lg shadow-brand-500/20 scale-[1.02]'
          : 'bg-white/60 border-slate-200/60 hover:bg-white/80 hover:border-slate-300 text-slate-800'
      }`}
    >
      <div className="flex items-center gap-3.5">
        <span className={`text-2xl p-2 rounded-xl ${isActive ? 'bg-brand-500/50' : 'bg-brand-50 text-brand-600'}`}>
          {getIcon()}
        </span>
        <div>
          <span className={`text-[10px] uppercase tracking-wider font-extrabold ${isActive ? 'text-brand-200' : 'text-brand-500'}`}>
            {type}
          </span>
          <h3 className={`font-bold font-outfit text-sm mt-0.5 line-clamp-1 ${isActive ? 'text-white' : 'text-slate-800'}`}>
            {meal.name}
          </h3>
          <div className="flex items-center gap-3 mt-1 text-xs">
            <span className={`flex items-center gap-0.5 font-medium ${isActive ? 'text-brand-200' : 'text-slate-500'}`}>
              <Clock size={12} />
              {meal.cookingTime} mins
            </span>
            <span className={`flex items-center gap-0.5 font-bold ${isActive ? 'text-brand-100' : 'text-slate-700'}`}>
              ₹{meal.cost}
            </span>
          </div>
        </div>
      </div>
      <ChevronRight size={18} className={isActive ? 'text-brand-200' : 'text-slate-400'} />
    </button>
  );
}

import React, { useState } from 'react';
import Home from './pages/Home';
import Results from './pages/Results';
import { ChefHat, AlertCircle } from 'lucide-react';

export default function App() {
  const [page, setPage] = useState('setup'); // 'setup' | 'loading' | 'results'
  const [inputs, setInputs] = useState(null);
  const [resultsData, setResultsData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [loadingStep, setLoadingStep] = useState(0);

  const loadingMessages = [
    "Sifting through your pantry...",
    "Optimizing ingredient costs for ₹...",
    "Verifying allergy safety barriers...",
    "Drafting breakfast, lunch, and dinner plans...",
    "Securing smart ingredient substitutions...",
    "Structuring the cooking timeline tasks..."
  ];

  const triggerLoadingCycle = (callback) => {
    setLoadingStep(0);
    const interval = setInterval(() => {
      setLoadingStep(prev => {
        if (prev >= loadingMessages.length - 1) {
          clearInterval(interval);
          callback();
          return prev;
        }
        return prev + 1;
      });
    }, 1200);
  };

  const handleGeneratePlan = async (formInputs, customKey) => {
    setInputs(formInputs);
    setPage('loading');
    setError(null);
    setIsLoading(true);

    triggerLoadingCycle(async () => {
      try {
        const headers = {
          'Content-Type': 'application/json'
        };
        if (customKey) {
          headers['x-gemini-key'] = customKey;
        }

        const response = await fetch('http://localhost:5001/api/generate-plan', {
          method: 'POST',
          headers,
          body: JSON.stringify(formInputs)
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to generate meal plan. Server error.');
        }

        setResultsData(data);
        setPage('results');
      } catch (err) {
        console.error(err);
        setError(err.message || 'Connection lost. Please check if the server is running.');
        setPage('setup');
      } finally {
        setIsLoading(false);
      }
    });
  };

  return (
    <div className="min-h-screen flex flex-col justify-between py-6">
      <main className="flex-1 flex items-center justify-center">
        {page === 'setup' && (
          <div className="w-full">
            {error && (
              <div className="max-w-4xl mx-auto px-4 mb-4">
                <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-2xl flex items-center gap-3 text-sm">
                  <AlertCircle className="text-red-500 shrink-0" size={18} />
                  <div>
                    <span className="font-bold">Error:</span> {error}
                  </div>
                </div>
              </div>
            )}
            <Home
              onSubmit={handleGeneratePlan}
              isLoading={isLoading}
              savedInputs={inputs}
            />
          </div>
        )}

        {page === 'loading' && (
          <div className="text-center p-8 max-w-sm glass-panel rounded-3xl animate-fade-in space-y-6">
            <div className="relative inline-flex items-center justify-center p-6 bg-brand-600 text-white rounded-full shadow-xl shadow-brand-500/20">
              <ChefHat size={40} className="animate-bounce" />
              <div className="absolute inset-0 border-4 border-t-brand-200 border-r-brand-200 border-slate-200 rounded-full animate-spin" />
            </div>
            <div className="space-y-2">
              <h3 className="font-outfit font-extrabold text-slate-800 text-lg">AI Chef is cooking...</h3>
              <p className="text-sm text-slate-500 min-h-[40px] px-4 transition-all duration-300">
                {loadingMessages[loadingStep]}
              </p>
            </div>
          </div>
        )}

        {page === 'results' && resultsData && (
          <div className="w-full">
            <Results
              data={resultsData}
              inputs={inputs}
              onBack={() => setPage('setup')}
              onRegenerate={() => handleGeneratePlan(inputs, localStorage.getItem('gemini_api_key'))}
            />
          </div>
        )}
      </main>

      <footer className="text-center mt-8">
        <p className="text-xs text-slate-400 font-medium">
          &copy; 2026 CookSmart AI. Created for PromptWars Hackathon.
        </p>
      </footer>
    </div>
  );
}

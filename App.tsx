
import React, { useState, useEffect, useMemo } from 'react';
import { analyzeGrain, analyzeMeal } from './services/gemini';
import { GrainAnalysis, AnalysisState, DashboardTab, MealAnalysis } from './types';
import { GRAIN_SUGGESTIONS } from './constants';
import CompoundTable from './components/CompoundTable';
import BioactiveInsightCard from './components/BioactiveInsightCard';
import HoloChart from './components/HoloChart';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('ANALYZE');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [state, setState] = useState<AnalysisState>(AnalysisState.IDLE);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [analysis, setAnalysis] = useState<GrainAnalysis | null>(null);
  const [compareGrains, setCompareGrains] = useState<GrainAnalysis[]>([]);
  const [compareInputs, setCompareInputs] = useState<string[]>(['', '']);
  const [mealItems, setMealItems] = useState<string[]>(['']);
  const [mealAnalysis, setMealAnalysis] = useState<MealAnalysis | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const performSingleAnalysis = async (q: string) => {
    if (!q.trim()) return;
    setState(AnalysisState.LOADING);
    try {
      const res = await analyzeGrain(q);
      setAnalysis(res);
      setState(AnalysisState.SUCCESS);
    } catch (err) {
      setError('Analysis failed. The molecular database could not be reached.');
      setState(AnalysisState.ERROR);
    }
  };

  const performComparison = async () => {
    const validInputs = compareInputs.filter(i => i.trim());
    if (validInputs.length < 2) return;
    setState(AnalysisState.LOADING);
    try {
      const results = await Promise.all(validInputs.map(analyzeGrain));
      setCompareGrains(results);
      setState(AnalysisState.SUCCESS);
    } catch (err) {
      setError('Comparison analysis failed.');
      setState(AnalysisState.ERROR);
    }
  };

  const performMealAnalysis = async () => {
    const valid = mealItems.filter(i => i.trim());
    if (!valid.length) return;
    setState(AnalysisState.LOADING);
    try {
      const res = await analyzeMeal(valid);
      setMealAnalysis(res);
      setState(AnalysisState.SUCCESS);
    } catch (err) {
      setError('Platter deconstruction failed.');
      setState(AnalysisState.ERROR);
    }
  };

  const dashboardData = useMemo(() => {
    const metrics = ['polyphenols', 'aminoAcids', 'fattyAcids', 'polysaccharides'];
    if (activeTab === 'ANALYZE' && analysis) {
      return metrics.map(m => ({
        name: m.charAt(0).toUpperCase() + m.slice(1),
        [analysis.foodName]: (analysis.summary as any)[m] || 0
      }));
    }
    if (activeTab === 'COMPARE' && compareGrains.length > 0) {
      return metrics.map(m => ({
        name: m.charAt(0).toUpperCase() + m.slice(1),
        ...Object.fromEntries(compareGrains.map(g => [g.foodName, (g.summary as any)[m] || 0]))
      }));
    }
    if (activeTab === 'MEAL' && mealAnalysis) {
      return metrics.map(m => ({
        name: m.charAt(0).toUpperCase() + m.slice(1),
        ...Object.fromEntries(mealAnalysis.items.map(item => [item.name, (item.analysis?.summary as any)[m] || 0]))
      }));
    }
    return [];
  }, [activeTab, analysis, compareGrains, mealAnalysis]);

  const activeKeys = useMemo(() => {
    if (activeTab === 'ANALYZE' && analysis) return [analysis.foodName];
    if (activeTab === 'COMPARE') return compareGrains.map(g => g.foodName);
    if (activeTab === 'MEAL' && mealAnalysis) return mealAnalysis.items.map(i => i.name);
    return [];
  }, [activeTab, analysis, compareGrains, mealAnalysis]);

  return (
    <div className="h-screen w-screen flex flex-row overflow-hidden bg-day-bg dark:bg-night-bg text-day-text dark:text-night-text font-sans selection:bg-day-highlight/30">
      
      {/* EXOTIC NAVIGATION PILLAR */}
      <aside className="w-20 h-full glass border-r border-day-border/30 flex flex-col items-center py-8 gap-10 z-50">
        <div className="w-12 h-12 rounded-3xl bg-day-highlight shadow-lg shadow-day-highlight/40 flex items-center justify-center text-white font-black text-xl hover:rotate-12 transition-transform cursor-pointer">ML</div>
        
        <nav className="flex-1 flex flex-col gap-8">
          {[
            { id: 'ANALYZE', icon: '🧪', label: 'Explore' },
            { id: 'COMPARE', icon: '⚖️', label: 'Rivalry' },
            { id: 'MEAL', icon: '🍱', label: 'Platter' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id as DashboardTab); setState(AnalysisState.IDLE); }}
              className={`group relative w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 active:scale-90 ${
                activeTab === tab.id 
                ? 'bg-day-highlight text-white shadow-xl shadow-day-highlight/30' 
                : 'text-slate-400 hover:bg-day-highlight/10'
              }`}
            >
              <span className="text-xl">{tab.icon}</span>
              <span className="absolute left-16 bg-day-text text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none uppercase font-bold tracking-widest">
                {tab.label}
              </span>
            </button>
          ))}
        </nav>

        <button 
          onClick={toggleTheme} 
          className="w-10 h-10 rounded-full flex items-center justify-center border border-day-border/50 hover:bg-day-highlight/5 transition-colors active:scale-95"
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </aside>

      {/* DASHBOARD CORE */}
      <main className="flex-1 h-full overflow-hidden flex flex-col">
        
        {/* TOP STATUS BAR */}
        <header className="h-16 px-8 flex items-center justify-between border-b border-day-border/20 glass">
          <div className="flex flex-col">
            <h1 className="text-lg font-black tracking-widest uppercase">
              {activeTab === 'ANALYZE' ? 'Molecular Extraction' : activeTab === 'COMPARE' ? 'Comparative Genomics' : 'Deconstruction Engine'}
            </h1>
            <div className="flex gap-4 text-[9px] font-mono text-slate-400 uppercase tracking-tighter">
              <span>Status: <span className={state === AnalysisState.SUCCESS ? 'text-day-highlight' : 'text-slate-400'}>{state}</span></span>
              <span>•</span>
              <span>Protocol: JSON-M</span>
            </div>
          </div>
          {state === AnalysisState.LOADING && (
            <div className="flex items-center gap-3 text-[10px] font-bold text-day-highlight animate-pulse uppercase">
              <div className="w-2 h-2 rounded-full bg-day-highlight animate-ping"></div>
              Synthesizing...
            </div>
          )}
        </header>

        {/* 3-PANEL DASHBOARD GRID */}
        <div className="flex-1 grid grid-cols-12 gap-1 p-1 overflow-hidden">
          
          {/* PANEL 1: INPUTS & BIOACTIVES */}
          <section className="col-span-3 h-full flex flex-col gap-1 overflow-hidden">
            <div className="p-6 glass rounded-2xl flex flex-col gap-4 border border-day-border/20">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Parameters</span>
              
              {activeTab === 'ANALYZE' && (
                <div className="space-y-4">
                  <input 
                    value={query} 
                    onChange={e => setQuery(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && performSingleAnalysis(query)}
                    placeholder="Grain/Seed name..." 
                    className="w-full bg-day-bg/50 dark:bg-slate-800/50 p-4 rounded-2xl border border-day-border/40 focus:border-day-highlight outline-none text-sm transition-all"
                  />
                  <button 
                    onClick={() => performSingleAnalysis(query)}
                    className="w-full bg-day-highlight text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-day-highlight/20 active:scale-95 transition-all"
                  >
                    Initiate Scan
                  </button>
                </div>
              )}

              {activeTab === 'COMPARE' && (
                <div className="space-y-3">
                  {compareInputs.map((val, idx) => (
                    <input 
                      key={idx}
                      value={val}
                      onChange={e => { const n = [...compareInputs]; n[idx] = e.target.value; setCompareInputs(n); }}
                      placeholder={`Target ${idx+1}`}
                      className="w-full bg-day-bg/50 dark:bg-slate-800/50 p-3 rounded-xl border border-day-border/40 text-xs outline-none"
                    />
                  ))}
                  <div className="flex gap-2">
                    <button onClick={() => setCompareInputs([...compareInputs, ''])} className="flex-1 text-[10px] font-bold border border-day-border py-2 rounded-xl hover:bg-day-highlight/5">+ Add</button>
                    <button onClick={performComparison} className="flex-[2] bg-day-highlight text-white py-2 rounded-xl font-bold text-[10px] active:scale-95">Compare</button>
                  </div>
                </div>
              )}

              {activeTab === 'MEAL' && (
                <div className="space-y-3">
                  <p className="text-[9px] text-slate-400 uppercase font-bold leading-relaxed">Enter a dish (e.g. Sushi) or items (e.g. 100g Oats).</p>
                  <div className="max-h-40 overflow-y-auto pr-1 no-scrollbar space-y-2">
                    {mealItems.map((val, idx) => (
                      <input 
                        key={idx}
                        value={val}
                        onChange={e => { const n = [...mealItems]; n[idx] = e.target.value; setMealItems(n); }}
                        placeholder="Dish or Item..."
                        className="w-full bg-day-bg/50 dark:bg-slate-800/50 p-3 rounded-xl border border-day-border/40 text-xs outline-none"
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setMealItems([...mealItems, ''])} className="flex-1 text-[10px] font-bold border border-day-border py-2 rounded-xl hover:bg-day-highlight/5">+ Add</button>
                    <button onClick={performMealAnalysis} className="flex-[2] bg-day-highlight text-white py-2 rounded-xl font-bold text-[10px] active:scale-95 uppercase tracking-widest">Deconstruct</button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex-1 glass rounded-2xl p-4 overflow-hidden flex flex-col border border-day-border/20 mt-1">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 block">Bio-Signature Results</span>
              <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pr-2">
                {(analysis?.insights || mealAnalysis?.combinedInsights || []).map((ins, i) => (
                  <BioactiveInsightCard key={i} insight={ins} />
                ))}
                {state === AnalysisState.IDLE && (
                  <div className="h-full flex items-center justify-center opacity-20 italic text-xs text-center px-4">
                    Ready for molecular input. Specify a biological target to proceed.
                  </div>
                )}
                {state === AnalysisState.ERROR && <div className="p-4 bg-red-50 text-red-500 rounded-xl text-[10px] font-bold">{error}</div>}
              </div>
            </div>
          </section>

          {/* PANEL 2: HOLOGRAPHIC CHART */}
          <section className="col-span-5 h-full flex flex-col gap-1 overflow-hidden">
            <div className="flex-1 glass rounded-2xl p-8 flex flex-col items-center justify-center border border-day-highlight/10 shadow-2xl relative">
              <div className="absolute top-6 left-8 flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-day-highlight animate-pulse"></div>
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Molecular Dominance Matrix</span>
              </div>
              
              <div className="w-full h-full pt-10">
                {state === AnalysisState.SUCCESS ? (
                  <HoloChart data={dashboardData} keys={activeKeys} colors={['#81b29a', '#e07a5f', '#3d405b', '#f2cc8f', '#ec4899']} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center relative">
                    <div className="absolute w-64 h-64 border-2 border-day-highlight/5 rounded-full animate-[spin_20s_linear_infinite]"></div>
                    <div className="absolute w-48 h-48 border-2 border-dashed border-day-highlight/10 rounded-full animate-[spin_10s_linear_infinite_reverse]"></div>
                    <span className="text-4xl filter grayscale opacity-20">🧬</span>
                  </div>
                )}
              </div>
            </div>

            {/* TOTALS TRAY */}
            {activeTab === 'MEAL' && mealAnalysis && (
              <div className="h-24 glass rounded-2xl border border-day-highlight/20 flex items-center justify-around px-4">
                {Object.entries(mealAnalysis.totals).map(([k, v]) => (
                  <div key={k} className="flex flex-col items-center">
                    <span className="text-[8px] font-black text-slate-400 uppercase">{k}</span>
                    <span className="text-lg font-mono font-black text-day-highlight">{(v as number).toFixed(1)}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* PANEL 3: MOLECULAR REGISTER */}
          <section className="col-span-4 h-full glass rounded-2xl overflow-hidden flex flex-col border border-day-border/20">
            <div className="p-4 border-b border-day-border/10 flex justify-between items-center bg-day-highlight/5">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Atomic Composition Register</span>
              <div className="px-2 py-1 rounded-md bg-white border border-day-border/30 text-[9px] font-bold text-day-highlight uppercase">
                {activeKeys.length > 0 ? `${activeKeys.length} Nodes` : 'No Entry'}
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto no-scrollbar p-2">
              {state === AnalysisState.SUCCESS && (
                <div className="space-y-6">
                  {activeTab === 'ANALYZE' && analysis && <CompoundTable compounds={analysis.compounds} />}
                  
                  {activeTab === 'COMPARE' && compareGrains.map(g => (
                    <div key={g.foodName} className="p-4 bg-day-card/50 rounded-2xl border border-day-border/10">
                      <h4 className="text-[10px] font-black mb-3 uppercase tracking-widest text-day-highlight flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-day-highlight"></div>
                        {g.foodName}
                      </h4>
                      <CompoundTable compounds={g.compounds.slice(0, 8)} />
                      <p className="text-[8px] mt-3 opacity-30 italic">Truncated to high-concentration compounds.</p>
                    </div>
                  ))}

                  {activeTab === 'MEAL' && mealAnalysis && mealAnalysis.items.map((item, i) => (
                    <div key={i} className="p-4 bg-day-highlight/5 rounded-2xl border border-day-highlight/10">
                       <h4 className="text-[10px] font-black mb-3 flex justify-between items-center uppercase tracking-widest">
                        <span className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-day-highlight"></div>
                          {item.name}
                        </span>
                        <span className="opacity-40 font-mono text-[9px]">{item.amount}g</span>
                      </h4>
                      <CompoundTable compounds={item.analysis?.compounds.slice(0, 5) || []} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default App;

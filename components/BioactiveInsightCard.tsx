
import React from 'react';
import { BioactiveInsight } from '../types';

interface Props {
  insight: BioactiveInsight;
}

const BioactiveInsightCard: React.FC<Props> = ({ insight }) => {
  return (
    <div className="p-3 bg-day-card dark:bg-night-card border border-day-border/50 rounded-2xl group transition-all hover:border-day-highlight shadow-sm">
      <div className="flex items-center gap-2 mb-1">
        <div className="w-6 h-6 rounded-lg bg-day-highlight/10 flex items-center justify-center text-day-highlight">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <h4 className="text-[11px] font-bold text-day-text truncate">{insight.name}</h4>
      </div>
      <p className="text-[10px] text-slate-500 leading-snug line-clamp-2">
        {insight.significance}
      </p>
    </div>
  );
};

export default BioactiveInsightCard;

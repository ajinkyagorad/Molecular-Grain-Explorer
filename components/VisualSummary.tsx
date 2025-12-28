
import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, CartesianGrid } from 'recharts';

interface Props {
  summary: {
    polyphenols: number;
    aminoAcids: number;
    fattyAcids: number;
    polysaccharides: number;
  };
}

const VisualSummary: React.FC<Props> = ({ summary }) => {
  const data = [
    { name: 'Polyphenols', value: summary.polyphenols, color: '#6366f1' },
    { name: 'Amino Acids', value: summary.aminoAcids, color: '#10b981' },
    { name: 'Fatty Acids', value: summary.fattyAcids, color: '#f59e0b' },
    { name: 'Polysaccharides', value: summary.polysaccharides, color: '#ec4899' },
  ];

  return (
    <div className="h-[300px] w-full mt-6 bg-slate-900/40 p-6 rounded-2xl border border-slate-800">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">Molecular Dominance (mg/100g)</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
          <XAxis type="number" hide />
          <YAxis 
            dataKey="name" 
            type="category" 
            width={120} 
            stroke="#94a3b8" 
            fontSize={12}
            tick={{ fill: '#94a3b8' }}
          />
          <Tooltip 
            cursor={{ fill: 'transparent' }}
            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default VisualSummary;

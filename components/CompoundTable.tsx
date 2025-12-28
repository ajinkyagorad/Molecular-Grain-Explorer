
import React from 'react';
import { Compound } from '../types';

interface Props {
  compounds: Compound[];
}

const CompoundTable: React.FC<Props> = ({ compounds }) => {
  return (
    <div className="w-full border border-day-border/20 rounded-xl overflow-hidden text-[11px]">
      <table className="w-full text-left border-collapse">
        <thead className="bg-day-highlight/10">
          <tr>
            <th className="p-2 font-bold opacity-60">Molecule</th>
            <th className="p-2 font-bold opacity-60 text-right">Qty</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-day-border/10">
          {compounds.map((c, i) => (
            <tr key={i} className="hover:bg-day-highlight/5 transition-colors">
              <td className="p-2 py-1.5">
                <div className="font-bold text-day-text truncate max-w-[120px]" title={c.name}>{c.name}</div>
                <div className="text-[9px] opacity-40">{c.class}</div>
              </td>
              <td className="p-2 py-1.5 text-right font-mono">
                <span className="text-day-highlight font-bold">{c.concentration.toFixed(2)}</span>
                <span className="text-[8px] ml-1 opacity-40">mg</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CompoundTable;

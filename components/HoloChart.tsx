
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';

interface Props {
  data: any[];
  keys: string[];
  colors: string[];
}

const HoloChart: React.FC<Props> = ({ data, keys, colors }) => {
  return (
    <div className="w-full h-full bg-day-card/30 dark:bg-night-card/30 rounded-[2rem] p-4 border border-day-border/20 dark:border-night-border/20 shadow-inner">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
          <XAxis 
            dataKey="name" 
            stroke="#94a3b8" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false} 
            dy={10}
          />
          <YAxis 
            stroke="#94a3b8" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false} 
          />
          <Tooltip 
            cursor={{ fill: 'rgba(129, 178, 154, 0.1)' }}
            contentStyle={{ 
              borderRadius: '20px', 
              border: '1px solid rgba(129, 178, 154, 0.2)', 
              background: 'rgba(255, 255, 255, 0.95)',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              fontSize: '12px'
            }}
          />
          <Legend 
            verticalAlign="top" 
            align="right" 
            iconType="diamond" 
            wrapperStyle={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', paddingBottom: '20px' }} 
          />
          {keys.map((key, index) => (
            <Bar 
              key={key} 
              dataKey={key} 
              fill={colors[index % colors.length]} 
              radius={[4, 4, 0, 0]} 
              fillOpacity={0.85}
              animationDuration={1500}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default HoloChart;

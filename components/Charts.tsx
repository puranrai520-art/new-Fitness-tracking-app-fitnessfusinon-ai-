import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

interface ActivityData {
  name: string;
  calories: number;
  duration: number;
}

interface ChartsProps {
  data: ActivityData[];
}

export const CaloriesChart: React.FC<ChartsProps> = ({ data }) => {
  return (
    <div className="h-64 w-full bg-surface rounded-xl p-4 shadow-lg border border-slate-700">
      <h3 className="text-white font-semibold mb-4">Calories Burned (Last 7 Days)</h3>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorCalories" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
            itemStyle={{ color: '#10b981' }}
          />
          <Area type="monotone" dataKey="calories" stroke="#10b981" fillOpacity={1} fill="url(#colorCalories)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export const DurationChart: React.FC<ChartsProps> = ({ data }) => {
  return (
    <div className="h-64 w-full bg-surface rounded-xl p-4 shadow-lg border border-slate-700 mt-4">
      <h3 className="text-white font-semibold mb-4">Active Minutes</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip 
            cursor={{fill: '#334155', opacity: 0.4}}
            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
          />
          <Bar dataKey="duration" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#3b82f6' : '#60a5fa'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

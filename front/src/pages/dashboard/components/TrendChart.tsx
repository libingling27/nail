import { useState } from 'react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { trendData7Days, trendData30Days } from '@/mocks/dashboard';

type Range = '7d' | '30d';

interface TrendChartProps {
  customData7d?: { date: string; count: number }[];
  customData30d?: { date: string; count: number }[];
  chartLabel?: string;
  chartDesc?: string;
}

export default function TrendChart({ customData7d, customData30d, chartLabel, chartDesc }: TrendChartProps) {
  const [range, setRange] = useState<Range>('7d');

  const data7 = customData7d ?? trendData7Days;
  const data30 = customData30d ?? trendData30Days;
  const data = range === '7d' ? data7 : data30;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-semibold text-slate-800">{chartLabel ?? '检测量趋势'}</h3>
          <p className="text-xs text-slate-400 mt-0.5">{chartDesc ?? '每日AI指甲检测完成量'}</p>
        </div>
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-full">
          {(['7d', '30d'] as Range[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                range === r ? 'bg-white text-teal-700 font-semibold' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {r === '7d' ? '近7天' : '近30天'}
            </button>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="tealGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0d9488" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            interval={range === '30d' ? 4 : 0}
          />
          <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{
              background: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '12px',
            }}
            labelStyle={{ color: '#475569', fontWeight: 600 }}
            formatter={(value: number) => [`${value} 次`, '检测量']}
          />
          <Area
            type="monotone"
            dataKey="count"
            stroke="#0d9488"
            strokeWidth={2}
            fill="url(#tealGrad)"
            dot={range === '7d' ? { fill: '#0d9488', r: 4, strokeWidth: 0 } : false}
            activeDot={{ r: 5, fill: '#0d9488' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

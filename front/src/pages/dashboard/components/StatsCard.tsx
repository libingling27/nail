interface StatsCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: string;
  color: 'teal' | 'cyan' | 'emerald' | 'amber' | 'rose';
  suffix?: string;
}

const colorMap = {
  teal: { bg: 'bg-teal-50', icon: 'text-teal-600', iconBg: 'bg-teal-100', value: 'text-teal-700' },
  cyan: { bg: 'bg-cyan-50', icon: 'text-cyan-600', iconBg: 'bg-cyan-100', value: 'text-cyan-700' },
  emerald: { bg: 'bg-emerald-50', icon: 'text-emerald-600', iconBg: 'bg-emerald-100', value: 'text-emerald-700' },
  amber: { bg: 'bg-amber-50', icon: 'text-amber-600', iconBg: 'bg-amber-100', value: 'text-amber-700' },
  rose: { bg: 'bg-rose-50', icon: 'text-rose-600', iconBg: 'bg-rose-100', value: 'text-rose-700' },
};

export default function StatsCard({ title, value, change, changeLabel, icon, color, suffix }: StatsCardProps) {
  const colors = colorMap[color];
  const isPositive = (change ?? 0) >= 0;

  return (
    <div className={`rounded-xl p-5 border border-white ${colors.bg}`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${colors.iconBg}`}>
          <i className={`${icon} text-lg ${colors.icon}`}></i>
        </div>
        {change !== undefined && (
          <span className={`text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-0.5 ${
            isPositive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-600'
          }`}>
            <i className={`${isPositive ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'} text-sm`}></i>
            {Math.abs(change)}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-slate-800 mb-0.5">
        {value}
        {suffix && <span className="text-sm font-medium text-slate-500 ml-1">{suffix}</span>}
      </p>
      <p className="text-sm text-slate-500">{title}</p>
      {changeLabel && <p className="text-xs text-slate-400 mt-1">{changeLabel}</p>}
    </div>
  );
}

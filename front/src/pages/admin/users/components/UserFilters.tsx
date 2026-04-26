export interface UserFilterState {
  search: string;
  role: 'all' | 'user' | 'admin';
  riskLevel: 'all' | 'high' | 'medium' | 'low';
  timeRange: 'all' | 'week' | 'month' | '3month';
  detectionRange: 'all' | 'none' | 'low' | 'mid' | 'high';
}

interface UserFiltersProps {
  filters: UserFilterState;
  onChange: (f: UserFilterState) => void;
  total: number;
  filtered: number;
}

const INIT: UserFilterState = { search: '', role: 'all', riskLevel: 'all', timeRange: 'all', detectionRange: 'all' };

export default function UserFilters({ filters, onChange, total, filtered }: UserFiltersProps) {
  const isDirty = filters.search || filters.role !== 'all' || filters.riskLevel !== 'all'
    || filters.timeRange !== 'all' || filters.detectionRange !== 'all';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
      <div className="flex items-center gap-3 flex-wrap justify-between">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-slate-400">
            <i className="ri-search-line text-sm"></i>
          </div>
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="搜索用户名、邮箱、ID..."
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 bg-slate-50"
          />
        </div>
        <span className="text-sm text-slate-500 whitespace-nowrap">
          <i className="ri-group-line text-slate-400 mr-1"></i>
          显示 <strong className="text-slate-700">{filtered}</strong> / {total} 位用户
        </span>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        {/* Role */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-400 whitespace-nowrap">角色</span>
          {(['all', 'user', 'admin'] as const).map((r) => (
            <button key={r} onClick={() => onChange({ ...filters, role: r })}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer whitespace-nowrap ${
                filters.role === r ? 'border-teal-400 bg-teal-50 text-teal-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'
              }`}>
              {r === 'all' ? '全部' : r === 'user' ? '普通用户' : '管理员'}
            </button>
          ))}
        </div>

        <div className="h-4 w-px bg-slate-200 hidden sm:block"></div>

        {/* Risk Level */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-400 whitespace-nowrap">风险</span>
          {([
            { val: 'all', label: '全部', cls: '' },
            { val: 'high', label: '高风险', cls: 'border-rose-300 bg-rose-50 text-rose-600' },
            { val: 'medium', label: '中风险', cls: 'border-amber-300 bg-amber-50 text-amber-600' },
            { val: 'low', label: '低风险', cls: 'border-emerald-300 bg-emerald-50 text-emerald-600' },
          ] as const).map(({ val, label, cls }) => (
            <button key={val} onClick={() => onChange({ ...filters, riskLevel: val })}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer whitespace-nowrap ${
                filters.riskLevel === val
                  ? (val === 'all' ? 'border-teal-400 bg-teal-50 text-teal-700' : cls)
                  : 'border-slate-200 text-slate-500 hover:border-slate-300'
              }`}>
              {label}
            </button>
          ))}
        </div>

        <div className="h-4 w-px bg-slate-200 hidden sm:block"></div>

        {/* Time Range */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-400 whitespace-nowrap">注册</span>
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-full">
            {([
              { val: 'all', label: '全部' },
              { val: 'week', label: '近7天' },
              { val: 'month', label: '近30天' },
              { val: '3month', label: '近3月' },
            ] as const).map(({ val, label }) => (
              <button key={val} onClick={() => onChange({ ...filters, timeRange: val })}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                  filters.timeRange === val ? 'bg-white text-teal-700 font-semibold' : 'text-slate-500'
                }`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-4 w-px bg-slate-200 hidden sm:block"></div>

        {/* Detection Range */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-400 whitespace-nowrap">检测次数</span>
          <div className="relative">
            <select value={filters.detectionRange} onChange={(e) => onChange({ ...filters, detectionRange: e.target.value as UserFilterState['detectionRange'] })}
              className="pl-3 pr-7 py-1.5 text-xs border border-slate-200 rounded-full bg-white focus:outline-none focus:border-teal-400 text-slate-600 cursor-pointer appearance-none">
              <option value="all">全部次数</option>
              <option value="none">0次</option>
              <option value="low">1-20次</option>
              <option value="mid">21-50次</option>
              <option value="high">50次以上</option>
            </select>
            <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 w-3 h-3 flex items-center justify-center">
              <i className="ri-arrow-down-s-line text-xs"></i>
            </div>
          </div>
        </div>

        {isDirty && (
          <button onClick={() => onChange(INIT)}
            className="flex items-center gap-1 px-3 py-1.5 text-xs text-slate-500 hover:text-teal-600 border border-dashed border-slate-300 rounded-full cursor-pointer whitespace-nowrap transition-colors">
            <i className="ri-refresh-line text-xs"></i>
            重置
          </button>
        )}
      </div>
    </div>
  );
}

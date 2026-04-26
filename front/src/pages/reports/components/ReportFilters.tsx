interface FilterState {
  search: string;
  riskLevel: 'all' | 'high' | 'medium' | 'low';
  timeRange: 'all' | 'today' | 'week' | 'month';
  disease: string;
}

interface ReportFiltersProps {
  filters: FilterState;
  onChange: (f: FilterState) => void;
  totalCount: number;
  filteredCount: number;
}

const riskOptions = [
  { value: 'all', label: '全部风险', icon: 'ri-bar-chart-2-line' },
  { value: 'high', label: '高风险', icon: 'ri-alarm-warning-line' },
  { value: 'medium', label: '中风险', icon: 'ri-alert-line' },
  { value: 'low', label: '低风险', icon: 'ri-checkbox-circle-line' },
] as const;

const timeOptions = [
  { value: 'all', label: '全部时间' },
  { value: 'today', label: '今日' },
  { value: 'week', label: '近7天' },
  { value: 'month', label: '近30天' },
] as const;

const diseaseOptions = [
  '全部疾病', '正常甲', '甲真菌病', '银屑病甲', '甲沟炎', '营养不良性甲病变',
];

export default function ReportFilters({ filters, onChange, totalCount, filteredCount }: ReportFiltersProps) {
  const riskColorMap = {
    all: 'border-teal-400 bg-teal-50 text-teal-700',
    high: 'border-rose-400 bg-rose-50 text-rose-700',
    medium: 'border-amber-400 bg-amber-50 text-amber-700',
    low: 'border-emerald-400 bg-emerald-50 text-emerald-700',
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
      {/* Search + count */}
      <div className="flex items-center gap-3 flex-wrap justify-between">
        <div className="relative flex-1 min-w-[200px]">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-slate-400">
            <i className="ri-search-line text-sm"></i>
          </div>
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="搜索报告编号、疾病名称..."
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 bg-slate-50"
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500 whitespace-nowrap">
          <i className="ri-file-list-2-line text-slate-400"></i>
          共 <strong className="text-slate-700">{filteredCount}</strong> / {totalCount} 条报告
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        {/* Risk Level Filter */}
        <div className="flex items-center gap-1 flex-wrap">
          <span className="text-xs text-slate-400 mr-1 whitespace-nowrap">风险等级</span>
          {riskOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onChange({ ...filters, riskLevel: opt.value })}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer whitespace-nowrap ${
                filters.riskLevel === opt.value
                  ? riskColorMap[opt.value]
                  : 'border-slate-200 text-slate-500 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="w-3.5 h-3.5 flex items-center justify-center">
                <i className={`${opt.icon} text-xs`}></i>
              </div>
              {opt.label}
            </button>
          ))}
        </div>

        {/* Divider */}
        <div className="h-4 w-px bg-slate-200 hidden sm:block"></div>

        {/* Time Range */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-full">
          {timeOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onChange({ ...filters, timeRange: opt.value })}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                filters.timeRange === opt.value ? 'bg-white text-teal-700 font-semibold' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Disease Filter */}
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-slate-400">
            <i className="ri-stethoscope-line text-xs"></i>
          </div>
          <select
            value={filters.disease}
            onChange={(e) => onChange({ ...filters, disease: e.target.value })}
            className="pl-8 pr-8 py-1.5 text-xs border border-slate-200 rounded-full bg-white focus:outline-none focus:border-teal-400 text-slate-600 cursor-pointer appearance-none"
          >
            {diseaseOptions.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 flex items-center justify-center pointer-events-none text-slate-400">
            <i className="ri-arrow-down-s-line text-xs"></i>
          </div>
        </div>

        {/* Reset */}
        {(filters.search || filters.riskLevel !== 'all' || filters.timeRange !== 'all' || filters.disease !== '全部疾病') && (
          <button
            onClick={() => onChange({ search: '', riskLevel: 'all', timeRange: 'all', disease: '全部疾病' })}
            className="flex items-center gap-1 px-3 py-1.5 text-xs text-slate-500 hover:text-teal-600 border border-dashed border-slate-300 rounded-full cursor-pointer whitespace-nowrap"
          >
            <i className="ri-refresh-line text-xs"></i>
            重置
          </button>
        )}
      </div>
    </div>
  );
}

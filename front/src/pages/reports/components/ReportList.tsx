import type { ReportRecord } from '@/mocks/reports';

interface ReportListProps {
  reports: ReportRecord[];
  onSelect: (r: ReportRecord) => void;
}

const riskConfig = {
  high: { label: '高风险', badge: 'bg-rose-100 text-rose-600', dot: 'bg-rose-500', row: 'hover:bg-rose-50/40' },
  medium: { label: '中风险', badge: 'bg-amber-100 text-amber-600', dot: 'bg-amber-500', row: 'hover:bg-amber-50/40' },
  low: { label: '低风险', badge: 'bg-emerald-100 text-emerald-600', dot: 'bg-emerald-500', row: 'hover:bg-emerald-50/30' },
};

function MiniScoreBar({ value }: { value: number }) {
  const color = value >= 80 ? 'bg-rose-400' : value >= 50 ? 'bg-amber-400' : 'bg-emerald-400';
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }}></div>
      </div>
      <span className="text-xs text-slate-500 w-6">{value}</span>
    </div>
  );
}

export default function ReportList({ reports, onSelect }: ReportListProps) {
  if (reports.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 py-20 text-center">
        <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 rounded-2xl bg-slate-50">
          <i className="ri-file-search-line text-3xl text-slate-300"></i>
        </div>
        <p className="text-slate-500 font-medium">暂无符合条件的报告</p>
        <p className="text-slate-400 text-sm mt-1">请尝试调整筛选条件</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      {/* Table Header */}
      <div className="hidden md:grid grid-cols-11 gap-2 px-5 py-3 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
        <div className="col-span-2">报告编号</div>
        <div className="col-span-2">检测时间</div>
        <div className="col-span-3">疑似疾病</div>
        <div className="col-span-1">风险</div>
        <div className="col-span-2">三维评分</div>
        <div className="col-span-1 text-right">操作</div>
      </div>

      <div className="divide-y divide-slate-100">
        {reports.map((r) => {
          const cfg = riskConfig[r.riskLevel];
          return (
            <div
              key={r.id}
              onClick={() => onSelect(r)}
              className={`px-5 py-4 cursor-pointer transition-colors ${cfg.row} group`}
            >
              {/* Mobile layout */}
              <div className="md:hidden space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${cfg.dot}`}></span>
                    <span className="text-xs font-mono text-slate-500">{r.id}</span>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cfg.badge}`}>{cfg.label}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{r.suspectedDisease}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{r.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-slate-700">{r.riskScore}</p>
                    <p className="text-xs text-slate-400">综合评分</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 w-10">颜色</span>
                    <MiniScoreBar value={r.scores.colorScore} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 w-10">厚度</span>
                    <MiniScoreBar value={r.scores.thicknessScore} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 w-10">形态</span>
                    <MiniScoreBar value={r.scores.morphologyScore} />
                  </div>
                </div>
              </div>

              {/* Desktop layout */}
              <div className="hidden md:grid grid-cols-11 gap-2 items-center">
                <div className="col-span-2 flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${cfg.dot}`}></span>
                  <span className="text-xs font-mono text-slate-600 truncate">{r.id}</span>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-slate-600">{r.date}</p>
                </div>
                <div className="col-span-3">
                  <p className="text-sm font-medium text-slate-700 truncate">{r.suspectedDisease}</p>
                  <p className="text-xs text-slate-400">{r.confidence}% 置信</p>
                </div>
                <div className="col-span-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${cfg.badge}`}>{cfg.label}</span>
                </div>
                <div className="col-span-2 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-400 w-6">色</span>
                    <MiniScoreBar value={r.scores.colorScore} />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-400 w-6">厚</span>
                    <MiniScoreBar value={r.scores.thicknessScore} />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-400 w-6">形</span>
                    <MiniScoreBar value={r.scores.morphologyScore} />
                  </div>
                </div>
                <div className="col-span-1 flex justify-end">
                  <button className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 group-hover:bg-teal-100 transition-colors cursor-pointer">
                    <i className="ri-eye-line text-sm text-slate-400 group-hover:text-teal-600"></i>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

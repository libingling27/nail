import type { DetectionResult } from '@/mocks/detection';

interface ResultCardProps {
  result: DetectionResult;
  onViewReport: () => void;
}

export default function ResultCard({ result, onViewReport }: ResultCardProps) {
  const riskConfig = {
    high: { label: '高风险', bg: 'bg-rose-50', border: 'border-rose-200', badge: 'bg-rose-500', text: 'text-rose-700', icon: 'ri-alarm-warning-line' },
    medium: { label: '中风险', bg: 'bg-amber-50', border: 'border-amber-200', badge: 'bg-amber-500', text: 'text-amber-700', icon: 'ri-alert-line' },
    low: { label: '低风险', bg: 'bg-emerald-50', border: 'border-emerald-200', badge: 'bg-emerald-500', text: 'text-emerald-700', icon: 'ri-checkbox-circle-line' },
  };
  const cfg = riskConfig[result.riskLevel];

  return (
    <div className={`rounded-2xl border ${cfg.border} ${cfg.bg} overflow-hidden`}>
      {/* Risk Header */}
      <div className="px-6 py-5 flex items-center justify-between border-b border-white/60">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 flex items-center justify-center rounded-2xl ${cfg.badge}`}>
            <i className={`${cfg.icon} text-white text-xl`}></i>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xl font-bold ${cfg.text}`}>{cfg.label}</span>
              <span className={`text-sm px-2.5 py-0.5 rounded-full font-semibold text-white ${cfg.badge}`}>
                综合评分 {result.riskScore}
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-0.5">
              疑似疾病：<strong>{result.suspectedDisease}</strong>
              <span className="ml-2 text-slate-400">置信度 {result.confidence}%</span>
            </p>
          </div>
        </div>
        <div className="text-right hidden md:block">
          <p className="text-xs text-slate-400">检测时间</p>
          <p className="text-sm text-slate-600 font-medium">{result.detectionTime}</p>
          <p className="text-xs text-slate-400 mt-0.5">报告编号 #{result.id}</p>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Detected Features */}
        <div>
          <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-3">
            <div className="w-5 h-5 flex items-center justify-center rounded bg-slate-200">
              <i className="ri-search-eye-line text-slate-600 text-xs"></i>
            </div>
            AI 检测到的特征
          </h4>
          <ul className="space-y-2">
            {result.features.map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                <div className={`w-5 h-5 flex items-center justify-center rounded-full flex-shrink-0 mt-0.5 ${cfg.badge}`}>
                  <i className="ri-check-line text-white text-xs"></i>
                </div>
                {f}
              </li>
            ))}
          </ul>
        </div>

        {/* Treatment Suggestions */}
        <div>
          <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-3">
            <div className="w-5 h-5 flex items-center justify-center rounded bg-teal-100">
              <i className="ri-stethoscope-line text-teal-600 text-xs"></i>
            </div>
            诊疗建议
          </h4>
          <ul className="space-y-2">
            {result.suggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center rounded-full bg-teal-100 text-teal-700 text-xs font-bold mt-0.5">{i + 1}</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Disclaimer + Actions */}
      <div className="px-6 pb-5 flex items-center justify-between gap-4 flex-wrap">
        <p className="text-xs text-slate-400 flex items-center gap-1">
          <i className="ri-information-line"></i>
          本结果由AI模型生成，仅供参考，不可替代专业医师诊断
        </p>
        <div className="flex gap-2">
          <button
            onClick={onViewReport}
            className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 text-white rounded-full text-sm font-medium hover:bg-teal-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-file-text-line text-sm"></i>
            查看完整报告
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 border border-slate-300 text-slate-600 rounded-full text-sm font-medium hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap">
            <i className="ri-share-line text-sm"></i>
            分享
          </button>
        </div>
      </div>
    </div>
  );
}

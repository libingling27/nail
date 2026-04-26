import { useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import type { ReportRecord } from '@/mocks/reports';

interface ReportDetailModalProps {
  report: ReportRecord;
  onClose: () => void;
}

interface DonutScoreProps {
  value: number;
  label: string;
  icon: string;
}

function DonutScore({ value, label, icon }: DonutScoreProps) {
  const color = value >= 80 ? '#f43f5e' : value >= 50 ? '#f59e0b' : '#10b981';
  const trackColor = value >= 80 ? '#ffe4e6' : value >= 50 ? '#fef3c7' : '#d1fae5';
  const levelText = value >= 80 ? '高度异常' : value >= 50 ? '中度异常' : value >= 25 ? '轻微异常' : '正常';
  const data = [{ value }, { value: 100 - value }];

  return (
    <div className="text-center">
      <div className="relative" style={{ height: '110px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={35} outerRadius={50} startAngle={90} endAngle={-270} dataKey="value" strokeWidth={0}>
              <Cell fill={color} />
              <Cell fill={trackColor} />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="w-6 h-6 flex items-center justify-center">
            <i className={`${icon} text-sm`} style={{ color }}></i>
          </div>
          <span className="text-lg font-bold text-slate-800 leading-tight">{value}</span>
        </div>
      </div>
      <p className="text-xs font-semibold text-slate-700 mt-1">{label}</p>
      <p className="text-xs mt-0.5 font-medium" style={{ color }}>{levelText}</p>
    </div>
  );
}

export default function ReportDetailModal({ report, onClose }: ReportDetailModalProps) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const riskCfg = {
    high: { label: '高风险', bg: 'bg-rose-500', soft: 'bg-rose-50 border-rose-200 text-rose-700' },
    medium: { label: '中风险', bg: 'bg-amber-500', soft: 'bg-amber-50 border-amber-200 text-amber-700' },
    low: { label: '低风险', bg: 'bg-emerald-500', soft: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
  }[report.riskLevel];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white z-10 flex items-center justify-between px-6 py-4 border-b border-slate-200 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-teal-100">
              <i className="ri-file-text-line text-teal-600"></i>
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">检测报告详情</h3>
              <p className="text-xs text-slate-400">编号：{report.id}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 text-white rounded-full text-xs font-medium hover:bg-teal-700 cursor-pointer whitespace-nowrap transition-colors"
            >
              <i className="ri-download-line text-xs"></i>
              下载 PDF
            </button>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 cursor-pointer text-slate-400 transition-colors">
              <i className="ri-close-line text-lg"></i>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Banner */}
          <div className="bg-gradient-to-r from-teal-600 to-cyan-500 rounded-xl p-4 text-white">
            <div className="flex items-center gap-2 mb-2">
              <img src="https://public.readdy.ai/ai/img_res/d5e15207-4c32-415d-bb0b-09ec5ffebc53.png" alt="logo" className="h-6 w-auto" />
              <span className="font-semibold text-sm">指甲AI筛查系统</span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div><p className="text-teal-200 text-xs">检测时间</p><p className="font-medium">{report.date}</p></div>
              <div><p className="text-teal-200 text-xs">患者姓名</p><p className="font-medium">{report.userName}</p></div>
              <div><p className="text-teal-200 text-xs">AI置信度</p><p className="font-bold text-lg">{report.confidence}%</p></div>
            </div>
          </div>

          {/* Risk + Disease */}
          <div className={`rounded-xl border p-4 flex items-center justify-between flex-wrap gap-3 ${riskCfg.soft}`}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${riskCfg.bg}`}>
                <i className="ri-heart-pulse-line text-white text-base"></i>
              </div>
              <div>
                <p className="text-xs opacity-70 font-medium">综合风险评估</p>
                <p className="text-lg font-bold">{riskCfg.label} · 综合评分 {report.riskScore}/100</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs opacity-70">疑似疾病</p>
              <p className="text-base font-bold">{report.suspectedDisease}</p>
            </div>
          </div>

          {/* Donut Scores + Image */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Donut */}
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-sm font-semibold text-slate-700 mb-3 text-center">三维异常评分</p>
              <div className="grid grid-cols-3 gap-2">
                <DonutScore value={report.scores.colorScore} label="颜色异常" icon="ri-palette-line" />
                <DonutScore value={report.scores.thicknessScore} label="厚度异常" icon="ri-stack-line" />
                <DonutScore value={report.scores.morphologyScore} label="形态异常" icon="ri-shape-line" />
              </div>
            </div>
            {/* Image */}
            <div>
              <p className="text-sm font-semibold text-slate-700 mb-3">参考示例图像</p>
              <div className="rounded-xl overflow-hidden border border-slate-200" style={{ height: '170px' }}>
                <img src={report.imageUrl} alt={report.suspectedDisease} className="w-full h-full object-cover object-top" />
              </div>
              <p className="text-xs text-slate-400 mt-1.5 text-center">* 图片为AI参考示例，非患者实际图像</p>
            </div>
          </div>

          {/* Features */}
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-1.5">
              <div className="w-5 h-5 flex items-center justify-center">
                <i className="ri-search-eye-line text-teal-600 text-sm"></i>
              </div>
              AI 检测到的异常特征
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {report.features.map((f, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-slate-600">
                  <div className="w-5 h-5 flex items-center justify-center rounded-full bg-teal-100 flex-shrink-0 mt-0.5">
                    <i className="ri-check-line text-teal-600 text-xs"></i>
                  </div>
                  {f}
                </div>
              ))}
            </div>
          </div>

          {/* Suggestions */}
          <div className="bg-teal-50 rounded-xl p-4">
            <p className="text-sm font-semibold text-teal-700 mb-3 flex items-center gap-1.5">
              <div className="w-5 h-5 flex items-center justify-center">
                <i className="ri-stethoscope-line text-teal-600 text-sm"></i>
              </div>
              诊疗建议
            </p>
            <ol className="space-y-2">
              {report.suggestions.map((s, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <span className="w-5 h-5 flex items-center justify-center rounded-full bg-teal-200 text-teal-800 text-xs font-bold flex-shrink-0 mt-0.5">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 flex-wrap justify-end pt-1">
            <button className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 text-slate-600 rounded-full text-sm hover:bg-slate-50 cursor-pointer whitespace-nowrap transition-colors">
              <i className="ri-share-line text-sm"></i>
              分享报告
            </button>
            <button className="flex items-center gap-1.5 px-4 py-2 border border-teal-200 text-teal-700 rounded-full text-sm hover:bg-teal-50 cursor-pointer whitespace-nowrap transition-colors">
              <i className="ri-video-chat-line text-sm"></i>
              预约会诊
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 text-white rounded-full text-sm hover:bg-teal-700 cursor-pointer whitespace-nowrap transition-colors"
            >
              <i className="ri-printer-line text-sm"></i>
              打印 / PDF
            </button>
          </div>

          {/* Disclaimer */}
          <p className="text-xs text-slate-400 text-center bg-slate-50 rounded-xl p-3">
            <i className="ri-information-line mr-1"></i>
            本报告由AI模型自动生成（综合准确率96.4%），仅供临床辅助参考，不作为最终诊断依据。
          </p>
        </div>
      </div>
    </div>
  );
}

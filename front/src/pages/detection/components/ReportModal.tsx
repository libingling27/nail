import { useEffect, useRef } from 'react';
import type { DetectionResult } from '@/mocks/detection';

interface ReportModalProps {
  result: DetectionResult;
  imagePreview?: string;
  onClose: () => void;
}

export default function ReportModal({ result, imagePreview, onClose }: ReportModalProps) {
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const riskLabel = { high: '高风险', medium: '中风险', low: '低风险' }[result.riskLevel];
  const riskColor = {
    high: 'text-rose-600 bg-rose-50 border-rose-200',
    medium: 'text-amber-600 bg-amber-50 border-amber-200',
    low: 'text-emerald-600 bg-emerald-50 border-emerald-200',
  }[result.riskLevel];

  const handleDownload = () => {
    window.print();
  };

  const scoreItems = [
    { label: '颜色异常', value: result.scores.colorScore, icon: 'ri-palette-line' },
    { label: '厚度异常', value: result.scores.thicknessScore, icon: 'ri-stack-line' },
    { label: '形态异常', value: result.scores.morphologyScore, icon: 'ri-shape-line' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200 sticky top-0 bg-white z-10 rounded-t-2xl">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-teal-100">
              <i className="ri-file-text-line text-teal-600"></i>
            </div>
            <div>
              <h3 className="font-bold text-slate-800">AI 检测报告</h3>
              <p className="text-xs text-slate-400">报告编号：{result.id}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 text-white rounded-full text-xs font-medium hover:bg-teal-700 cursor-pointer whitespace-nowrap"
            >
              <i className="ri-download-line text-xs"></i>
              下载 PDF
            </button>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 cursor-pointer text-slate-400">
              <i className="ri-close-line text-lg"></i>
            </button>
          </div>
        </div>

        <div ref={printRef} className="p-6 space-y-5">
          {/* Report Header Info */}
          <div className="bg-gradient-to-r from-teal-600 to-cyan-500 rounded-xl p-5 text-white">
            <div className="flex items-center gap-2 mb-3">
              <img src="https://public.readdy.ai/ai/img_res/d5e15207-4c32-415d-bb0b-09ec5ffebc53.png" alt="logo" className="h-7 w-auto" />
              <span className="font-bold text-base">指甲AI筛查系统 · 检测报告</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              <div><span className="text-teal-200 text-xs">检测时间</span><p className="font-medium">{result.detectionTime}</p></div>
              <div><span className="text-teal-200 text-xs">AI模型版本</span><p className="font-medium">v2.3.1</p></div>
              <div><span className="text-teal-200 text-xs">置信度</span><p className="font-bold text-lg">{result.confidence}%</p></div>
            </div>
          </div>

          {/* Diagnosis Result */}
          <div className={`rounded-xl border p-4 ${riskColor}`}>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <p className="text-xs font-medium opacity-70 mb-0.5">综合风险评估</p>
                <p className="text-xl font-bold">{riskLabel} · 综合评分 {result.riskScore}/100</p>
              </div>
              <div className="text-right">
                <p className="text-xs opacity-70 mb-0.5">疑似疾病</p>
                <p className="text-lg font-bold">{result.suspectedDisease}</p>
              </div>
            </div>
          </div>

          {/* Image + Scores */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-700 mb-2">原始上传图像</p>
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center" style={{ height: '160px' }}>
                {imagePreview ? (
                  <img src={imagePreview} alt="nail" className="w-full h-full object-cover object-top" />
                ) : (
                  <div className="text-center">
                    <div className="w-10 h-10 flex items-center justify-center mx-auto">
                      <i className="ri-image-line text-3xl text-slate-300"></i>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">演示图像</p>
                  </div>
                )}
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700 mb-2">三维评分详情</p>
              <div className="space-y-3">
                {scoreItems.map((s) => (
                  <div key={s.label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="flex items-center gap-1 text-slate-600">
                        <i className={`${s.icon}`}></i>
                        {s.label}
                      </span>
                      <span className={`font-bold ${s.value >= 80 ? 'text-rose-600' : s.value >= 50 ? 'text-amber-600' : 'text-emerald-600'}`}>
                        {s.value} / 100
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${s.value >= 80 ? 'bg-rose-400' : s.value >= 50 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                        style={{ width: `${s.value}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
              <i className="ri-search-eye-line text-teal-600"></i>
              检测到的异常特征
            </p>
            <ul className="space-y-1.5">
              {result.features.map((f, i) => (
                <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                  <div className="w-4 h-4 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i className="ri-arrow-right-s-line text-teal-500"></i>
                  </div>
                  {f}
                </li>
              ))}
            </ul>
          </div>

          {/* Suggestions */}
          <div className="bg-teal-50 rounded-xl p-4">
            <p className="text-sm font-semibold text-teal-700 mb-2 flex items-center gap-1.5">
              <i className="ri-stethoscope-line text-teal-600"></i>
              诊疗建议
            </p>
            <ol className="space-y-1.5">
              {result.suggestions.map((s, i) => (
                <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                  <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center rounded-full bg-teal-200 text-teal-700 text-xs font-bold mt-0.5">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
          </div>

          {/* Disclaimer */}
          <div className="bg-slate-100 rounded-xl p-3 text-xs text-slate-500 text-center leading-relaxed">
            <i className="ri-information-line mr-1"></i>
            本报告由AI模型自动生成，综合准确率96.4%，仅供临床辅助参考，不作为最终诊断依据。如有疑问，请及时就医寻求专业医师的建议。
          </div>
        </div>
      </div>
    </div>
  );
}

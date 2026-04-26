import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/feature/Navbar';
import UploadZone from './components/UploadZone';
import AnalysisProgress from './components/AnalysisProgress';
import ScorePanel from './components/ScorePanel';
import ResultCard from './components/ResultCard';
import ReportModal from './components/ReportModal';
import { useAuth } from '@/contexts/AuthContext';
import { detectionApi } from '@/services/api';
import type { DetectionResult } from '@/mocks/detection';

type Step = 'upload' | 'analyzing' | 'result';

interface UploadedFile {
  id: string;
  file: File;
  preview: string;
}

export default function DetectionPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('upload');
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [error, setError] = useState('');

  const handleFilesReady = useCallback((f: UploadedFile[]) => setFiles(f), []);

  const handleStartAnalysis = () => {
    if (files.length === 0) return;
    setError('');
    setStep('analyzing');

    detectionApi.analyze(files[0].file)
      .then((data) => {
        setResult(data.result);
        setStep('result');
      })
      .catch((err) => {
        setError(err.message || 'AI分析失败，请重试');
        setStep('upload');
      });
  };

  const handleAnalysisComplete = useCallback(() => {
    // The real API call is in handleStartAnalysis; this callback is kept
    // for AnalysisProgress animation completion, but actual result is
    // already set by the API response.
  }, []);

  const handleReset = () => {
    setStep('upload');
    setFiles([]);
    setResult(null);
    setShowReport(false);
    setError('');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 rounded-full bg-teal-50">
            <i className="ri-lock-line text-3xl text-teal-500"></i>
          </div>
          <p className="text-slate-600 mb-4">请先登录以使用指甲检测功能</p>
          <button onClick={() => navigate('/login')} className="px-6 py-2 bg-teal-600 text-white rounded-full text-sm font-medium cursor-pointer whitespace-nowrap hover:bg-teal-700 transition-colors">前往登录</button>
        </div>
      </div>
    );
  }

  const steps = [
    { key: 'upload', label: '上传图片', icon: 'ri-upload-cloud-line' },
    { key: 'analyzing', label: 'AI分析', icon: 'ri-brain-line' },
    { key: 'result', label: '查看结果', icon: 'ri-bar-chart-line' },
  ];
  const stepIdx = steps.findIndex((s) => s.key === step);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="pt-16">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-700 to-cyan-500 px-6 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/20">
                <i className="ri-scan-line text-white text-xl"></i>
              </div>
              <h1 className="text-2xl font-bold text-white">AI 指甲检测</h1>
            </div>
            <p className="text-teal-100 text-sm ml-13 ml-[52px]">上传指甲图片，Transformer模型秒级分析，输出三维评分与诊疗建议</p>

            {/* Step Indicators */}
            <div className="flex items-center gap-0 mt-6 bg-white/10 rounded-full px-2 py-1.5 w-fit">
              {steps.map((s, i) => (
                <div key={s.key} className="flex items-center">
                  <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                    i === stepIdx ? 'bg-white text-teal-700' : i < stepIdx ? 'text-white' : 'text-teal-200'
                  }`}>
                    <div className="w-4 h-4 flex items-center justify-center">
                      {i < stepIdx ? <i className="ri-check-line text-xs"></i> : <i className={`${s.icon} text-xs`}></i>}
                    </div>
                    {s.label}
                  </div>
                  {i < steps.length - 1 && <i className="ri-arrow-right-s-line text-white/50 mx-1 text-sm"></i>}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg flex items-center gap-2">
              <i className="ri-error-warning-line"></i>
              {error}
            </div>
          )}

          {/* STEP 1: Upload */}
          {step === 'upload' && (
            <>
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-teal-100">
                    <i className="ri-upload-cloud-line text-teal-600 text-sm"></i>
                  </div>
                  <h2 className="font-semibold text-slate-800">上传指甲图片</h2>
                </div>
                <UploadZone onFilesReady={handleFilesReady} />
              </div>

              {/* Tips */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-1.5">
                  <div className="w-5 h-5 flex items-center justify-center">
                    <i className="ri-lightbulb-line text-amber-500"></i>
                  </div>
                  拍照小贴士 — 提升检测准确率
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { icon: 'ri-sun-line', title: '光线充足', desc: '自然光或白炽灯下拍摄' },
                    { icon: 'ri-zoom-in-line', title: '对焦清晰', desc: '指甲轮廓清晰，不虚焦' },
                    { icon: 'ri-crop-line', title: '完整入镜', desc: '完整甲板与甲周入镜' },
                    { icon: 'ri-palette-line', title: '素甲拍摄', desc: '去除指甲油后检测' },
                  ].map((t) => (
                    <div key={t.title} className="bg-slate-50 rounded-xl p-3.5 text-center">
                      <div className="w-9 h-9 flex items-center justify-center mx-auto rounded-xl bg-teal-100 mb-2">
                        <i className={`${t.icon} text-teal-600 text-base`}></i>
                      </div>
                      <p className="text-xs font-semibold text-slate-700">{t.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{t.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Start Button */}
              <div className="flex justify-center">
                <button
                  onClick={handleStartAnalysis}
                  disabled={files.length === 0}
                  className={`flex items-center gap-2 px-10 py-3.5 rounded-full font-bold text-base transition-all whitespace-nowrap ${
                    files.length > 0
                      ? 'bg-gradient-to-r from-teal-600 to-cyan-500 text-white hover:from-teal-700 hover:to-cyan-600 cursor-pointer'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <i className="ri-brain-line"></i>
                  开始AI分析
                  {files.length > 0 && <span className="text-sm font-normal opacity-80">({files.length}张图片)</span>}
                </button>
              </div>
            </>
          )}

          {/* STEP 2: Analyzing */}
          {step === 'analyzing' && (
            <AnalysisProgress onComplete={handleAnalysisComplete} />
          )}

          {/* STEP 3: Result */}
          {step === 'result' && result && (
            <>
              <ScorePanel
                colorScore={result.scores.colorScore}
                thicknessScore={result.scores.thicknessScore}
                morphologyScore={result.scores.morphologyScore}
              />
              <ResultCard result={result} onViewReport={() => setShowReport(true)} />

              {/* Action buttons */}
              <div className="flex items-center justify-center gap-3 flex-wrap">
                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 px-6 py-2.5 border border-slate-300 text-slate-600 rounded-full text-sm font-medium hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-refresh-line"></i>
                  重新检测
                </button>
                <button
                  onClick={() => navigate('/consultation')}
                  className="flex items-center gap-2 px-6 py-2.5 bg-teal-600 text-white rounded-full text-sm font-medium hover:bg-teal-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-video-chat-line"></i>
                  预约专家会诊
                </button>
              </div>
            </>
          )}
        </div>
      </main>

      {showReport && result && (
        <ReportModal
          result={result}
          imagePreview={files[0]?.preview}
          onClose={() => setShowReport(false)}
        />
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { analysisStages } from '@/mocks/detection';

interface AnalysisProgressProps {
  onComplete: () => void;
}

export default function AnalysisProgress({ onComplete }: AnalysisProgressProps) {
  const [currentStage, setCurrentStage] = useState(0);
  const [stageProgress, setStageProgress] = useState(0);
  const [completed, setCompleted] = useState<number[]>([]);

  useEffect(() => {
    let progressTimer: ReturnType<typeof setInterval>;
    let stageTimer: ReturnType<typeof setTimeout>;

    const runStage = (idx: number) => {
      if (idx >= analysisStages.length) {
        setStageProgress(100);
        setTimeout(onComplete, 400);
        return;
      }
      setCurrentStage(idx);
      setStageProgress(0);
      const duration = analysisStages[idx].duration;
      const interval = 40;
      const increment = (interval / duration) * 100;

      progressTimer = setInterval(() => {
        setStageProgress((prev) => Math.min(prev + increment, 100));
      }, interval);

      stageTimer = setTimeout(() => {
        clearInterval(progressTimer);
        setStageProgress(100);
        setCompleted((prev) => [...prev, idx]);
        setTimeout(() => runStage(idx + 1), 200);
      }, duration);
    };

    runStage(0);
    return () => { clearInterval(progressTimer); clearTimeout(stageTimer); };
  }, [onComplete]);

  const totalProgress = ((completed.length / analysisStages.length) * 100 + (stageProgress / analysisStages.length)).toFixed(0);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-8">
      <div className="text-center mb-8">
        <div className="relative w-24 h-24 mx-auto mb-4">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
            <circle cx="48" cy="48" r="40" fill="none" stroke="#f1f5f9" strokeWidth="8" />
            <circle
              cx="48" cy="48" r="40" fill="none"
              stroke="#0d9488" strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 40}`}
              strokeDashoffset={`${2 * Math.PI * 40 * (1 - Number(totalProgress) / 100)}`}
              className="transition-all duration-300"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-bold text-teal-700">{totalProgress}%</span>
          </div>
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-1">AI 模型分析中</h3>
        <p className="text-sm text-slate-400">
          {currentStage < analysisStages.length ? analysisStages[currentStage].label : '分析完成'}
        </p>
      </div>

      <div className="space-y-3 max-w-lg mx-auto">
        {analysisStages.map((stage, idx) => {
          const isDone = completed.includes(idx);
          const isActive = idx === currentStage && !isDone;
          return (
            <div key={stage.id} className={`rounded-xl p-3.5 border transition-all ${
              isDone ? 'bg-teal-50 border-teal-200' : isActive ? 'bg-slate-50 border-teal-300' : 'bg-slate-50 border-slate-200 opacity-50'
            }`}>
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 flex items-center justify-center rounded-xl flex-shrink-0 ${
                  isDone ? 'bg-teal-500' : isActive ? 'bg-teal-100' : 'bg-slate-200'
                }`}>
                  {isDone ? (
                    <i className="ri-check-line text-white text-base"></i>
                  ) : (
                    <i className={`${stage.icon} text-base ${isActive ? 'text-teal-600' : 'text-slate-400'}`}></i>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className={`text-sm font-semibold ${isDone ? 'text-teal-700' : isActive ? 'text-slate-800' : 'text-slate-400'}`}>{stage.label}</p>
                    {isActive && (
                      <span className="text-xs text-teal-600 font-medium">{Math.round(stageProgress)}%</span>
                    )}
                    {isDone && <span className="text-xs text-teal-500 font-medium">完成</span>}
                  </div>
                  <p className={`text-xs ${isDone || isActive ? 'text-slate-500' : 'text-slate-400'}`}>{stage.desc}</p>
                  {isActive && (
                    <div className="mt-2 h-1 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-teal-500 rounded-full transition-all duration-100"
                        style={{ width: `${stageProgress}%` }}
                      ></div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-center text-xs text-slate-400 mt-6">
        <i className="ri-information-line mr-1"></i>
        AI分析结果仅供参考，不替代医师临床诊断
      </p>
    </div>
  );
}

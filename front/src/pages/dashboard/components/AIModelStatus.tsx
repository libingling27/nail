import { dashboardStats } from '@/mocks/dashboard';

export default function AIModelStatus() {
  const { modelAccuracy, modelVersion, avgResponseTime, modelStatus } = dashboardStats;

  return (
    <div className="bg-gradient-to-br from-teal-600 to-cyan-500 rounded-xl p-5 text-white">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold">AI模型状态</h3>
        <span className="flex items-center gap-1.5 text-xs bg-white/20 px-2.5 py-1 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse"></span>
          {modelStatus === 'online' ? '运行中' : '离线'}
        </span>
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-teal-100 text-sm">模型版本</span>
          <span className="font-semibold text-sm">{modelVersion}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-teal-100 text-sm">综合准确率</span>
          <span className="font-bold text-lg">{modelAccuracy}%</span>
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-teal-100">准确率</span>
            <span>{modelAccuracy}%</span>
          </div>
          <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all"
              style={{ width: `${modelAccuracy}%` }}
            ></div>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-teal-100 text-sm">平均响应</span>
          <span className="font-semibold text-sm">{avgResponseTime}</span>
        </div>
      </div>
      <div className="mt-4 pt-4 border-t border-white/20 grid grid-cols-3 gap-2 text-center">
        {[
          { label: '银屑病甲', val: '94.7%' },
          { label: '甲真菌病', val: '97.2%' },
          { label: '甲沟炎', val: '95.8%' },
        ].map((item) => (
          <div key={item.label}>
            <p className="text-xs font-bold">{item.val}</p>
            <p className="text-teal-200 text-xs mt-0.5 leading-tight">{item.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

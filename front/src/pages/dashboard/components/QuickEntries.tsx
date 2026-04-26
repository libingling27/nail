import { useNavigate } from 'react-router-dom';

export default function QuickEntries() {
  const navigate = useNavigate();
  const entries = [
    { label: '指甲检测', desc: '上传图片，AI分析', icon: 'ri-scan-line', path: '/detection', color: 'from-teal-500 to-teal-600' },
    { label: '检测报告', desc: '查看历史报告', icon: 'ri-file-text-line', path: '/reports', color: 'from-cyan-500 to-cyan-600' },
    { label: '远程会诊', desc: '预约专家会诊', icon: 'ri-video-chat-line', path: '/consultation', color: 'from-emerald-500 to-emerald-600' },
    { label: '疾病介绍', desc: '知识库与介绍', icon: 'ri-stethoscope-line', path: '/diseases', color: 'from-sky-500 to-sky-600' },
  ];
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <h3 className="text-base font-semibold text-slate-800 mb-4">快捷入口</h3>
      <div className="grid grid-cols-2 gap-3">
        {entries.map((e) => (
          <button
            key={e.label}
            onClick={() => navigate(e.path)}
            className={`bg-gradient-to-br ${e.color} text-white rounded-xl p-4 text-left cursor-pointer hover:opacity-90 transition-opacity`}
          >
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/20 mb-3">
              <i className={`${e.icon} text-base`}></i>
            </div>
            <p className="font-semibold text-sm whitespace-nowrap">{e.label}</p>
            <p className="text-white/80 text-xs mt-0.5">{e.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

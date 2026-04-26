import type { Expert } from '@/mocks/consultation';

interface ExpertCardProps {
  expert: Expert;
  isSelected: boolean;
  onSelect: (e: Expert) => void;
}

const titleColor: Record<string, string> = {
  '主任医师': 'bg-teal-100 text-teal-700',
  '副主任医师': 'bg-cyan-100 text-cyan-700',
  '主治医师': 'bg-emerald-100 text-emerald-700',
};

const avatarGradients = [
  'from-teal-500 to-cyan-500',
  'from-cyan-500 to-sky-500',
  'from-emerald-500 to-teal-500',
  'from-sky-500 to-cyan-500',
];

export default function ExpertCard({ expert, isSelected, onSelect }: ExpertCardProps) {
  const gradIdx = expert.id.charCodeAt(2) % avatarGradients.length;

  return (
    <div
      onClick={() => onSelect(expert)}
      className={`relative bg-white rounded-2xl border-2 p-5 cursor-pointer transition-all duration-200 ${
        isSelected
          ? 'border-teal-400 ring-2 ring-teal-100'
          : 'border-slate-200 hover:border-teal-300 hover:ring-1 hover:ring-teal-100'
      }`}
    >
      {isSelected && (
        <div className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center rounded-full bg-teal-500">
          <i className="ri-check-line text-white text-xs"></i>
        </div>
      )}

      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className={`w-14 h-14 flex items-center justify-center rounded-2xl bg-gradient-to-br ${avatarGradients[gradIdx]} text-white text-xl font-bold flex-shrink-0`}>
          {expert.avatar}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="text-base font-bold text-slate-800">{expert.name}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${titleColor[expert.title] ?? 'bg-slate-100 text-slate-600'}`}>
              {expert.title}
            </span>
          </div>
          <p className="text-xs text-slate-500 mb-1">
            {expert.hospital} · {expert.department} · 从业{expert.experience}年
          </p>

          {/* Specialties */}
          <div className="flex flex-wrap gap-1 mb-3">
            {expert.specialties.map((s) => (
              <span key={s} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full whitespace-nowrap">{s}</span>
            ))}
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1 mb-3">
            {expert.tags.map((t) => (
              <span key={t} className="text-xs bg-teal-50 text-teal-600 px-2 py-0.5 rounded-full font-medium border border-teal-100 whitespace-nowrap">{t}</span>
            ))}
          </div>

          {/* Stats row */}
          <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
            <span className="flex items-center gap-1">
              <div className="w-3.5 h-3.5 flex items-center justify-center">
                <i className="ri-star-fill text-amber-400 text-xs"></i>
              </div>
              <strong className="text-slate-700">{expert.rating}</strong>
              <span>（{expert.reviewCount}评）</span>
            </span>
            <span className="flex items-center gap-1">
              <div className="w-3.5 h-3.5 flex items-center justify-center">
                <i className="ri-video-chat-line text-teal-400 text-xs"></i>
              </div>
              累计会诊 <strong className="text-slate-700">{expert.consultCount}</strong> 次
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-calendar-check-line text-teal-500 text-xs"></i>
          </div>
          近期可约 <strong className="text-teal-600">{expert.availableDays.length}</strong> 个日期
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">会诊费</span>
          <span className="text-base font-bold text-teal-600">¥{expert.fee}</span>
          <button
            onClick={(ev) => { ev.stopPropagation(); onSelect(expert); }}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              isSelected
                ? 'bg-teal-600 text-white'
                : 'border border-teal-500 text-teal-600 hover:bg-teal-50'
            }`}
          >
            {isSelected ? '已选择' : '立即预约'}
          </button>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/feature/Navbar';
import ExpertCard from './components/ExpertCard';
import BookingForm from './components/BookingForm';
import { experts as mockExperts, specialtyFilters, type Expert } from '@/mocks/consultation';
import { useAuth } from '@/contexts/AuthContext';
import { consultationApi } from '@/services/api';

type ViewMode = 'list' | 'booking' | 'success';

export default function ConsultationPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [selectedExpert, setSelectedExpert] = useState<Expert | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [specialty, setSpecialty] = useState('全部专科');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'rating' | 'fee' | 'consult'>('rating');
  const [experts, setExperts] = useState<Expert[]>(mockExperts);

  useEffect(() => {
    const params: Record<string, string> = {};
    if (specialty !== '全部专科') params.specialty = specialty;
    if (search.trim()) params.search = search;
    const sortMap: Record<string, string> = { rating: 'rating', fee: 'fee_low', consult: 'consults' };
    params.sort = sortMap[sortBy] || 'rating';

    consultationApi.getExperts(params).then(data => {
      if (data.experts?.length > 0) setExperts(data.experts);
    }).catch(() => {});
  }, [specialty, search, sortBy]);

  const filteredExperts = useMemo(() => {
    let list = [...experts];
    if (specialty !== '全部专科') {
      list = list.filter((e: any) => e.specialties.some((s: string) => s.includes(specialty)));
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((e: any) =>
        e.name.includes(q) || e.hospital.includes(q) || e.specialties.some((s: string) => s.includes(q))
      );
    }
    list.sort((a, b) =>
      sortBy === 'rating' ? b.rating - a.rating : sortBy === 'fee' ? a.fee - b.fee : b.consultCount - a.consultCount
    );
    return list;
  }, [specialty, search, sortBy]);

  const handleSelectExpert = (expert: Expert) => {
    setSelectedExpert(expert);
    setViewMode('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSuccess = () => setViewMode('success');
  const handleReset = () => { setSelectedExpert(null); setViewMode('list'); };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 rounded-full bg-teal-50">
            <i className="ri-lock-line text-3xl text-teal-500"></i>
          </div>
          <p className="text-slate-600 mb-4">请先登录以预约远程会诊</p>
          <button onClick={() => navigate('/login')} className="px-6 py-2 bg-teal-600 text-white rounded-full text-sm font-medium cursor-pointer whitespace-nowrap">前往登录</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="pt-16">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-700 to-cyan-500 px-6 py-8 relative overflow-hidden">
          <div className="absolute inset-0">
            <img
              src="https://readdy.ai/api/search-image?query=abstract%20medical%20telemedicine%20video%20consultation%20digital%20health%20technology%20teal%20cyan%20background%20minimalist%20clean%20pattern&width=1200&height=250&seq=cons_hero01&orientation=landscape"
              alt="bg"
              className="w-full h-full object-cover object-top opacity-10"
            />
          </div>
          <div className="relative z-10 max-w-6xl mx-auto">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/20">
                <i className="ri-video-chat-line text-white text-xl"></i>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">远程会诊预约</h1>
                <p className="text-teal-100 text-sm">跨机构协同 · 实时视频 · 专家诊疗</p>
              </div>
            </div>
            {/* Stats */}
            <div className="flex items-center gap-6 mt-4 flex-wrap">
              {[
                { icon: 'ri-user-star-line', value: `${experts.length}位`, label: '在线专家' },
                { icon: 'ri-hospital-line', value: '6家', label: '合作医院' },
                { icon: 'ri-star-line', value: '4.85', label: '平均评分' },
                { icon: 'ri-calendar-check-line', value: '24h', label: '快速响应' },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-2 bg-white/15 rounded-xl px-3 py-2">
                  <div className="w-5 h-5 flex items-center justify-center">
                    <i className={`${s.icon} text-white text-sm`}></i>
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm leading-tight">{s.value}</p>
                    <p className="text-teal-200 text-xs leading-tight">{s.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 md:px-6 py-6">
          {/* SUCCESS STATE */}
          {viewMode === 'success' && (
            <div className="max-w-lg mx-auto py-16 text-center">
              <div className="w-24 h-24 flex items-center justify-center mx-auto mb-6 rounded-full bg-teal-50">
                <i className="ri-checkbox-circle-line text-5xl text-teal-500"></i>
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">预约成功！</h2>
              <p className="text-slate-500 mb-1">您已成功预约 <strong>{selectedExpert?.name}</strong> 医师的远程会诊</p>
              <p className="text-slate-400 text-sm mb-8">确认通知将发送至您填写的邮箱，请注意查收</p>
              <div className="bg-teal-50 rounded-2xl p-5 text-left mb-8 border border-teal-100">
                <p className="text-sm font-semibold text-teal-700 mb-3 flex items-center gap-1.5">
                  <i className="ri-information-line"></i>
                  会诊注意事项
                </p>
                <ul className="text-sm text-slate-600 space-y-2">
                  <li className="flex items-start gap-2"><i className="ri-check-line text-teal-500 mt-0.5 flex-shrink-0"></i>请提前5分钟通过邮件中的链接进入视频等候室</li>
                  <li className="flex items-start gap-2"><i className="ri-check-line text-teal-500 mt-0.5 flex-shrink-0"></i>准备好您的AI检测报告及相关照片</li>
                  <li className="flex items-start gap-2"><i className="ri-check-line text-teal-500 mt-0.5 flex-shrink-0"></i>确保网络稳定，使用支持摄像头的设备</li>
                </ul>
              </div>
              <div className="flex gap-3 justify-center flex-wrap">
                <button onClick={() => navigate('/reports')} className="flex items-center gap-2 px-5 py-2.5 border border-slate-200 text-slate-600 rounded-full text-sm font-medium hover:bg-slate-50 cursor-pointer whitespace-nowrap transition-colors">
                  <i className="ri-file-text-line"></i>
                  查看我的报告
                </button>
                <button onClick={handleReset} className="flex items-center gap-2 px-5 py-2.5 bg-teal-600 text-white rounded-full text-sm font-medium hover:bg-teal-700 cursor-pointer whitespace-nowrap transition-colors">
                  <i className="ri-calendar-line"></i>
                  再预约一次
                </button>
              </div>
            </div>
          )}

          {/* BOOKING STATE */}
          {viewMode === 'booking' && selectedExpert && (
            <div className="max-w-2xl mx-auto">
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-teal-600 cursor-pointer mb-5 transition-colors"
              >
                <i className="ri-arrow-left-line"></i>
                返回专家列表
              </button>
              <h2 className="text-lg font-bold text-slate-800 mb-5">填写预约信息</h2>
              <BookingForm expert={selectedExpert} onSuccess={handleSuccess} onCancel={handleReset} />
            </div>
          )}

          {/* LIST STATE */}
          {viewMode === 'list' && (
            <>
              {/* Filter Bar */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-5 flex items-center gap-3 flex-wrap">
                {/* Search */}
                <div className="relative flex-1 min-w-[180px]">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-slate-400">
                    <i className="ri-search-line text-sm"></i>
                  </div>
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="搜索专家姓名、医院、擅长方向..."
                    className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 bg-slate-50"
                  />
                </div>

                {/* Specialty Filter */}
                <div className="flex items-center gap-1 flex-wrap">
                  {specialtyFilters.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSpecialty(s)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer whitespace-nowrap ${
                        specialty === s
                          ? 'border-teal-400 bg-teal-50 text-teal-700'
                          : 'border-slate-200 text-slate-500 hover:border-teal-200'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>

                {/* Sort */}
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-full ml-auto">
                  {([
                    { key: 'rating', label: '评分最高' },
                    { key: 'consult', label: '经验最多' },
                    { key: 'fee', label: '费用最低' },
                  ] as const).map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => setSortBy(opt.key)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                        sortBy === opt.key ? 'bg-white text-teal-700 font-semibold' : 'text-slate-500'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Expert Count */}
              <p className="text-sm text-slate-500 mb-4">
                共找到 <strong className="text-slate-700">{filteredExperts.length}</strong> 位专家
              </p>

              {/* Expert Grid */}
              {filteredExperts.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {filteredExperts.map((expert) => (
                    <ExpertCard
                      key={expert.id}
                      expert={expert}
                      isSelected={selectedExpert?.id === expert.id}
                      onSelect={handleSelectExpert}
                    />
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 py-16 text-center">
                  <div className="w-14 h-14 flex items-center justify-center mx-auto mb-3 rounded-2xl bg-slate-50">
                    <i className="ri-user-search-line text-3xl text-slate-300"></i>
                  </div>
                  <p className="text-slate-500">未找到符合条件的专家</p>
                  <button onClick={() => { setSearch(''); setSpecialty('全部专科'); }} className="mt-3 text-sm text-teal-600 hover:underline cursor-pointer">清除筛选条件</button>
                </div>
              )}

              {/* Privacy Notice */}
              <div className="mt-8 bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-4">
                <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-teal-50 flex-shrink-0">
                  <i className="ri-shield-check-line text-teal-600 text-lg"></i>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700 mb-1">数据安全与隐私保护</p>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    本平台所有会诊数据均经过端对端加密传输，符合医疗数据安全法规要求。您的个人信息仅用于会诊预约与通知，不会向第三方共享。AI检测报告在征得您同意后方可分享给会诊专家。
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

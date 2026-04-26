import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/feature/Navbar';
import { diseases as mockDiseases } from '@/mocks/diseases';
import { diseasesApi } from '@/services/api';

export default function DiseasesPage() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string | null>(null);
  const [diseases, setDiseases] = useState(mockDiseases);

  useEffect(() => {
    diseasesApi.getAll().then(data => {
      if (data.diseases?.length > 0) setDiseases(data.diseases);
    }).catch(() => {});
  }, []);

  const selectedDisease = diseases.find((d: any) => d.id === selected);

  const severityLabel = (s: string) => ({ mild: '轻度', moderate: '中度', severe: '重度' }[s] ?? s);
  const severityColor = (s: string) => ({
    mild: 'bg-emerald-100 text-emerald-700',
    moderate: 'bg-amber-100 text-amber-700',
    severe: 'bg-rose-100 text-rose-600',
  }[s] ?? '');

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="pt-16">
        {/* Hero */}
        <div className="relative bg-gradient-to-r from-teal-700 to-cyan-500 px-6 py-12 overflow-hidden">
          <div className="absolute inset-0">
            <img src="https://readdy.ai/api/search-image?query=abstract%20medical%20science%20background%20with%20nail%20anatomy%20microscope%20cells%20teal%20cyan%20gradient%20minimalist%20clean%20health%20technology%20illustration&width=1200&height=300&seq=dis_hero01&orientation=landscape" alt="bg" className="w-full h-full object-cover object-top opacity-10" />
          </div>
          <div className="relative z-10 max-w-7xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 text-white text-xs px-3 py-1.5 rounded-full mb-4">
              <i className="ri-book-open-line"></i>
              AI知识库 · 持续更新
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">指甲疾病知识库</h1>
            <p className="text-teal-100 text-base max-w-xl mx-auto">
              覆盖4类常见指甲疾病的详细说明，结合AI检测准确率与可视化评分，助力精准筛查。
            </p>
          </div>
        </div>

        {/* Accuracy Overview */}
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {diseases.map((d) => (
                <div key={d.id} className={`rounded-xl p-4 bg-gradient-to-br ${d.bgGradient} border border-slate-100 cursor-pointer hover:border-teal-300 transition-all`} onClick={() => setSelected(selected === d.id ? null : d.id)}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/70">
                      <i className={`${d.icon} text-teal-600 text-sm`}></i>
                    </div>
                    <span className="text-xs font-semibold text-slate-700">{d.name}</span>
                  </div>
                  <p className="text-2xl font-bold text-teal-700 mb-1">{d.accuracy}%</p>
                  <p className="text-xs text-slate-500">AI检测准确率</p>
                  <div className="mt-2 h-1.5 bg-white/60 rounded-full overflow-hidden">
                    <div className="h-full bg-teal-500 rounded-full" style={{ width: `${d.accuracy}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-6">
          {diseases.map((d) => (
            <div key={d.id} className={`bg-white rounded-2xl border transition-all overflow-hidden ${selected === d.id ? 'border-teal-400' : 'border-slate-200'}`}>
              {/* Card Header */}
              <div
                className={`flex items-center justify-between p-5 cursor-pointer bg-gradient-to-r ${d.bgGradient}`}
                onClick={() => setSelected(selected === d.id ? null : d.id)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-white/70">
                    <i className={`${d.icon} text-teal-600 text-xl`}></i>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg font-bold text-slate-800">{d.name}</h2>
                      <span className="text-xs text-slate-500 italic">{d.englishName}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${severityColor(d.severity)}`}>{severityLabel(d.severity)}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{d.prevalence}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right hidden sm:block">
                    <p className="text-xl font-bold text-teal-700">{d.accuracy}%</p>
                    <p className="text-xs text-slate-400">AI准确率</p>
                  </div>
                  <div className="w-8 h-8 flex items-center justify-center text-slate-400">
                    <i className={`${selected === d.id ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'} text-xl`}></i>
                  </div>
                </div>
              </div>

              {/* Expanded Detail */}
              {selected === d.id && (
                <div className="p-5 grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Image + scores */}
                  <div className="space-y-4">
                    <div className="rounded-xl overflow-hidden border border-slate-100" style={{ height: '180px' }}>
                      <img src={d.imageUrl} alt={d.name} className="w-full h-full object-cover object-top" />
                    </div>
                    <div className="space-y-2.5">
                      {d.features.map((f) => (
                        <div key={f.label}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-600 font-medium">{f.label}</span>
                            <span className="text-teal-700 font-bold">{f.score}</span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full transition-all ${f.score >= 80 ? 'bg-rose-400' : f.score >= 60 ? 'bg-amber-400' : 'bg-emerald-400'}`} style={{ width: `${f.score}%` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-rose-50 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 flex items-center justify-center rounded-md bg-rose-100">
                          <i className="ri-search-eye-line text-rose-600 text-xs"></i>
                        </div>
                        <h4 className="text-sm font-semibold text-slate-700">病因分析</h4>
                      </div>
                      <ul className="space-y-1.5">
                        {d.etiology.map((item, i) => (
                          <li key={i} className="text-xs text-slate-600 flex gap-1.5">
                            <span className="text-rose-400 flex-shrink-0 mt-0.5">•</span>{item}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-amber-50 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 flex items-center justify-center rounded-md bg-amber-100">
                          <i className="ri-stethoscope-line text-amber-600 text-xs"></i>
                        </div>
                        <h4 className="text-sm font-semibold text-slate-700">临床症状</h4>
                      </div>
                      <ul className="space-y-1.5">
                        {d.symptoms.map((item, i) => (
                          <li key={i} className="text-xs text-slate-600 flex gap-1.5">
                            <span className="text-amber-400 flex-shrink-0 mt-0.5">•</span>{item}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-emerald-50 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 flex items-center justify-center rounded-md bg-emerald-100">
                          <i className="ri-shield-check-line text-emerald-600 text-xs"></i>
                        </div>
                        <h4 className="text-sm font-semibold text-slate-700">预防建议</h4>
                      </div>
                      <ul className="space-y-1.5">
                        {d.prevention.map((item, i) => (
                          <li key={i} className="text-xs text-slate-600 flex gap-1.5">
                            <span className="text-emerald-400 flex-shrink-0 mt-0.5">•</span>{item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* CTA */}
          <div className="bg-gradient-to-r from-teal-600 to-cyan-500 rounded-2xl p-8 text-center">
            <h3 className="text-xl font-bold text-white mb-2">立即进行AI指甲检测</h3>
            <p className="text-teal-100 text-sm mb-5">上传指甲照片，AI秒级分析，自动生成检测报告</p>
            <button onClick={() => navigate('/detection')} className="bg-white text-teal-700 px-8 py-2.5 rounded-full font-semibold text-sm hover:bg-teal-50 transition-colors cursor-pointer whitespace-nowrap">
              开始检测
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

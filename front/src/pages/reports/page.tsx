import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/feature/Navbar';
import ReportFilters from './components/ReportFilters';
import ReportList from './components/ReportList';
import ReportDetailModal from './components/ReportDetailModal';
import { useAuth } from '@/contexts/AuthContext';
import { reportsApi } from '@/services/api';
import type { ReportRecord } from '@/mocks/reports';

interface FilterState {
  search: string;
  riskLevel: 'all' | 'high' | 'medium' | 'low';
  timeRange: 'all' | 'today' | 'week' | 'month';
  disease: string;
}

export default function ReportsPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [filters, setFilters] = useState<FilterState>({
    search: '', riskLevel: 'all', timeRange: 'all', disease: '全部疾病',
  });
  const [selectedReport, setSelectedReport] = useState<ReportRecord | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'score'>('date');
  const [reports, setReports] = useState<any[]>([]);
  const [summary, setSummary] = useState({ total: 0, highRisk: 0, mediumRisk: 0, lowRisk: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) return;
    setLoading(true);
    const params: Record<string, string> = {};
    if (filters.riskLevel !== 'all') params.riskLevel = filters.riskLevel;
    if (filters.disease !== '全部疾病') params.disease = filters.disease;
    params.sort = sortBy === 'date' ? 'newest' : 'risk_high';

    reportsApi.getReports(params).then(data => {
      setReports(data.reports);
      setSummary(data.summary);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [isAuthenticated, filters.riskLevel, filters.disease, sortBy]);

  const filteredReports = useMemo(() => {
    let list = [...reports];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter((r: any) =>
        r.id.toLowerCase().includes(q) || r.suspectedDisease.includes(q)
      );
    }
    return list;
  }, [reports, filters.search]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 rounded-full bg-teal-50">
            <i className="ri-lock-line text-3xl text-teal-500"></i>
          </div>
          <p className="text-slate-600 mb-4">请先登录以查看检测报告</p>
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
        <div className="bg-gradient-to-r from-teal-700 to-cyan-500 px-6 py-8">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/20">
                <i className="ri-file-list-3-line text-white text-xl"></i>
              </div>
              <h1 className="text-2xl font-bold text-white">我的检测报告</h1>
            </div>
            <p className="text-teal-100 text-sm ml-[52px]">查看我的历史AI检测记录，支持多维度筛选与详情查阅</p>

            <div className="grid grid-cols-4 gap-3 mt-6">
              {[
                { label: '全部报告', value: summary.total, color: 'bg-white/20', icon: 'ri-file-text-line' },
                { label: '高风险', value: summary.highRisk, color: 'bg-rose-500/30', icon: 'ri-alarm-warning-line' },
                { label: '中风险', value: summary.mediumRisk, color: 'bg-amber-500/30', icon: 'ri-alert-line' },
                { label: '低风险', value: summary.lowRisk, color: 'bg-emerald-500/30', icon: 'ri-checkbox-circle-line' },
              ].map((s) => (
                <div key={s.label} className={`${s.color} rounded-xl p-3 text-white text-center`}>
                  <div className="w-6 h-6 flex items-center justify-center mx-auto mb-1">
                    <i className={`${s.icon} text-sm`}></i>
                  </div>
                  <p className="text-xl font-bold">{s.value}</p>
                  <p className="text-xs text-white/80 whitespace-nowrap">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 space-y-4">
          <ReportFilters
            filters={filters}
            onChange={setFilters}
            totalCount={summary.total}
            filteredCount={filteredReports.length}
          />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">排序方式：</span>
              <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-full">
                {([{ key: 'date', label: '最新时间' }, { key: 'score', label: '风险评分' }] as const).map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => setSortBy(opt.key)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                      sortBy === opt.key ? 'bg-teal-600 text-white' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={() => navigate('/detection')}
              className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 text-white rounded-full text-sm font-medium hover:bg-teal-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-add-line text-sm"></i>
              新建检测
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <i className="ri-loader-4-line animate-spin text-2xl text-teal-500"></i>
              <p className="text-sm text-slate-400 mt-2">加载中...</p>
            </div>
          ) : (
            <>
              <ReportList reports={filteredReports} onSelect={setSelectedReport} />
              {filteredReports.length > 0 && (
                <p className="text-center text-xs text-slate-400 py-2">
                  已显示全部 {filteredReports.length} 条报告
                </p>
              )}
            </>
          )}
        </div>
      </main>

      {selectedReport && (
        <ReportDetailModal report={selectedReport} onClose={() => setSelectedReport(null)} />
      )}
    </div>
  );
}

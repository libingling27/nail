import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/feature/Navbar';
import StatsCard from './components/StatsCard';
import TrendChart from './components/TrendChart';
import AIModelStatus from './components/AIModelStatus';
import QuickEntries from './components/QuickEntries';
import { dashboardApi } from '@/services/api';

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [recentReports, setRecentReports] = useState<any[]>([]);
  const [trend7, setTrend7] = useState<any[]>([]);
  const [trend30, setTrend30] = useState<any[]>([]);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (!isAuthenticated) return;
    dashboardApi.getStats().then(setStats).catch(() => {});
    dashboardApi.getRecentReports().then(d => setRecentReports(d.reports)).catch(() => {});
    dashboardApi.getTrend(7).then(d => setTrend7(d.trend)).catch(() => {});
    dashboardApi.getTrend(30).then(d => setTrend30(d.trend)).catch(() => {});
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 rounded-full bg-teal-50">
            <i className="ri-lock-line text-3xl text-teal-500"></i>
          </div>
          <p className="text-slate-600 mb-4">请先登录以访问仪表盘</p>
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-2 bg-teal-600 text-white rounded-full text-sm font-medium cursor-pointer whitespace-nowrap hover:bg-teal-700 transition-colors"
          >
            前往登录
          </button>
        </div>
      </div>
    );
  }

  const riskColor = (level: string) => {
    if (level === 'high') return 'bg-rose-100 text-rose-600';
    if (level === 'medium') return 'bg-amber-100 text-amber-600';
    return 'bg-emerald-100 text-emerald-600';
  };
  const riskLabel = (level: string) =>
    ({ high: '高风险', medium: '中风险', low: '低风险' }[level] ?? level);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="pt-16">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-teal-700 via-teal-600 to-cyan-500 px-6 py-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-2xl font-bold text-white mb-1">
                  你好，{user?.username} 👋
                </h1>
                <p className="text-teal-100 text-sm">
                  欢迎使用指甲AI筛查系统 · 今日{' '}
                  {new Date().toLocaleDateString('zh-CN')}
                  {isAdmin && (
                    <span className="ml-2 bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                      管理员
                    </span>
                  )}
                </p>
              </div>
              <button
                onClick={() => navigate('/detection')}
                className="flex items-center gap-2 bg-white text-teal-700 px-5 py-2.5 rounded-full font-semibold text-sm hover:bg-teal-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-scan-line"></i>
                开始检测
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 space-y-6">
          {/* Stats Cards */}
          {isAdmin && stats && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatsCard title="今日检测数" value={stats.todayDetections ?? 0} change={stats.todayChange} changeLabel="较昨日" icon="ri-scan-line" color="teal" suffix="次" />
              <StatsCard title="高风险病例" value={stats.highRiskCases ?? 0} change={stats.highRiskChange} changeLabel="较昨日" icon="ri-alert-line" color="rose" suffix="例" />
              <StatsCard title="活跃用户" value={stats.activeUsers ?? 0} change={stats.activeUsersChange} changeLabel="今日在线" icon="ri-group-line" color="cyan" suffix="人" />
              <StatsCard title="AI准确率" value={stats.modelAccuracy ?? 96.4} icon="ri-brain-line" color="emerald" suffix="%" />
            </div>
          )}

          {!isAdmin && stats && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatsCard title="我的检测总数" value={stats.myDetections ?? 0} icon="ri-scan-line" color="teal" suffix="次" />
              <StatsCard title="高风险报告" value={stats.myHighRisk ?? 0} icon="ri-alarm-warning-line" color="rose" suffix="份" />
              <StatsCard title="本月检测" value={stats.myMonthDetections ?? 0} icon="ri-checkbox-circle-line" color="emerald" suffix="次" />
              <StatsCard title="AI准确率" value={stats.modelAccuracy ?? 96.4} icon="ri-brain-line" color="cyan" suffix="%" />
            </div>
          )}

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <TrendChart
                customData7d={trend7}
                customData30d={trend30}
                chartLabel={isAdmin ? '检测趋势' : '我的检测趋势'}
                chartDesc={isAdmin ? '平台每日检测完成量' : '近期每日个人检测完成量'}
              />

              {/* Recent Reports */}
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-semibold text-slate-800">
                    {isAdmin ? '最新检测报告' : '我的最近检测'}
                  </h3>
                  <button onClick={() => navigate('/reports')} className="text-xs text-teal-600 hover:underline cursor-pointer">
                    查看全部
                  </button>
                </div>

                {recentReports.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="w-12 h-12 flex items-center justify-center mx-auto mb-3 rounded-xl bg-slate-50">
                      <i className="ri-file-search-line text-2xl text-slate-300"></i>
                    </div>
                    <p className="text-slate-400 text-sm">暂无检测记录</p>
                    <button onClick={() => navigate('/detection')} className="mt-3 text-xs text-teal-600 hover:underline cursor-pointer">
                      去做第一次检测 →
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {recentReports.map((r: any) => (
                      <div
                        key={r.id}
                        onClick={() => navigate('/reports')}
                        className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-teal-50 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 flex items-center justify-center rounded-full bg-teal-100 text-teal-700 text-sm font-bold flex-shrink-0">
                            {(r.userName || '?').charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-700">{r.userName || r.disease}</p>
                            <p className="text-xs text-slate-400">{r.date}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-500 hidden sm:block">{r.disease}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${riskColor(r.riskLevel)}`}>
                            {riskLabel(r.riskLevel)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <AIModelStatus />
              <QuickEntries />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

import { useState, useEffect } from 'react';
import type { MockUser } from '@/mocks/users';
import { mockReports } from '@/mocks/reports';
import { userConsultations } from '@/mocks/userConsultations';

interface UserDetailModalProps {
  user: MockUser;
  onClose: () => void;
  onRoleChange: (userId: string, newRole: 'user' | 'admin') => void;
}

type Tab = 'info' | 'detection' | 'consultation';

const riskCfg = {
  high: { label: '高风险', cls: 'bg-rose-100 text-rose-600', bar: 'bg-rose-400' },
  medium: { label: '中风险', cls: 'bg-amber-100 text-amber-600', bar: 'bg-amber-400' },
  low: { label: '低风险', cls: 'bg-emerald-100 text-emerald-600', bar: 'bg-emerald-400' },
};

const consultStatusCfg = {
  completed: { label: '已完成', cls: 'bg-emerald-100 text-emerald-700', icon: 'ri-checkbox-circle-line' },
  upcoming: { label: '待会诊', cls: 'bg-teal-100 text-teal-700', icon: 'ri-time-line' },
  cancelled: { label: '已取消', cls: 'bg-slate-100 text-slate-500', icon: 'ri-close-circle-line' },
};

export default function UserDetailModal({ user, onClose, onRoleChange }: UserDetailModalProps) {
  const [tab, setTab] = useState<Tab>('info');
  const [confirmRole, setConfirmRole] = useState(false);
  const [currentRole, setCurrentRole] = useState<'user' | 'admin'>(user.role);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const userReports = mockReports.filter((r) => r.userId === user.id);
  const userConsList = userConsultations.filter((c) => c.userId === user.id);

  const handleRoleChange = () => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    setCurrentRole(newRole);
    onRoleChange(user.id, newRole);
    setConfirmRole(false);
  };

  const scoreAvg = userReports.length > 0
    ? Math.round(userReports.reduce((s, r) => s + r.riskScore, 0) / userReports.length)
    : 0;

  const tabs: { key: Tab; label: string; icon: string; count?: number }[] = [
    { key: 'info', label: '基本信息', icon: 'ri-user-line' },
    { key: 'detection', label: '检测记录', icon: 'ri-scan-line', count: userReports.length },
    { key: 'consultation', label: '会诊记录', icon: 'ri-video-chat-line', count: userConsList.length },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 text-white font-bold">
              {user.avatar}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-800">{user.username}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${currentRole === 'admin' ? 'bg-teal-100 text-teal-700' : 'bg-slate-100 text-slate-600'}`}>
                  {currentRole === 'admin' ? '管理员' : '普通用户'}
                </span>
              </div>
              <p className="text-xs text-slate-400">{user.email} · {user.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 cursor-pointer text-slate-400 transition-colors">
            <i className="ri-close-line text-lg"></i>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 px-6 py-3 border-b border-slate-200 bg-slate-50 flex-shrink-0">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                tab === t.key ? 'bg-teal-600 text-white' : 'text-slate-500 hover:bg-white hover:text-slate-700'
              }`}>
              <div className="w-4 h-4 flex items-center justify-center">
                <i className={`${t.icon} text-xs`}></i>
              </div>
              {t.label}
              {t.count !== undefined && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${tab === t.key ? 'bg-white/30 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* INFO TAB */}
          {tab === 'info' && (
            <div className="space-y-5">
              {/* Stats Cards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-teal-50 rounded-xl p-3.5 text-center border border-teal-100">
                  <p className="text-2xl font-bold text-teal-700">{user.detectionCount}</p>
                  <p className="text-xs text-slate-500 mt-0.5">累计检测次数</p>
                </div>
                <div className="bg-cyan-50 rounded-xl p-3.5 text-center border border-cyan-100">
                  <p className="text-2xl font-bold text-cyan-700">{userConsList.filter(c => c.status === 'completed').length}</p>
                  <p className="text-xs text-slate-500 mt-0.5">完成会诊次数</p>
                </div>
                <div className={`rounded-xl p-3.5 text-center border ${riskCfg[user.riskLevel].cls.replace('text-', 'border-').split(' ')[0]} bg-opacity-30`} style={{ background: user.riskLevel === 'high' ? '#fff1f2' : user.riskLevel === 'medium' ? '#fffbeb' : '#f0fdf4' }}>
                  <p className={`text-xl font-bold ${riskCfg[user.riskLevel].cls.split(' ')[1]}`}>{riskCfg[user.riskLevel].label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">最近风险等级</p>
                </div>
              </div>

              {/* User Info Grid */}
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-1.5">
                  <div className="w-5 h-5 flex items-center justify-center"><i className="ri-profile-line text-teal-600 text-sm"></i></div>
                  账户信息
                </p>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  {[
                    { label: '用户ID', value: user.id },
                    { label: '用户名', value: user.username },
                    { label: '邮箱', value: user.email },
                    { label: '手机', value: user.phone || '未绑定' },
                    { label: '注册时间', value: user.createdAt },
                    { label: '最近活跃', value: user.lastActive },
                    { label: '所属部门', value: user.department || '未填写' },
                    { label: '平均风险分', value: `${scoreAvg} 分` },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p className="text-xs text-slate-400 mb-0.5">{label}</p>
                      <p className="text-sm text-slate-700 font-medium">{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Detection Distribution */}
              {userReports.length > 0 && (
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-sm font-semibold text-slate-700 mb-3">风险分布</p>
                  {(['high', 'medium', 'low'] as const).map((lvl) => {
                    const count = userReports.filter(r => r.riskLevel === lvl).length;
                    const pct = userReports.length > 0 ? Math.round((count / userReports.length) * 100) : 0;
                    return (
                      <div key={lvl} className="mb-2.5">
                        <div className="flex justify-between text-xs mb-1">
                          <span className={`font-medium ${riskCfg[lvl].cls.split(' ')[1]}`}>{riskCfg[lvl].label}</span>
                          <span className="text-slate-500">{count}次 ({pct}%)</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${riskCfg[lvl].bar} transition-all`} style={{ width: `${pct}%` }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Role Management */}
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-1.5">
                  <div className="w-5 h-5 flex items-center justify-center"><i className="ri-shield-user-line text-teal-600 text-sm"></i></div>
                  角色权限管理
                </p>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-slate-700">当前角色：
                      <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-semibold ${currentRole === 'admin' ? 'bg-teal-100 text-teal-700' : 'bg-slate-200 text-slate-600'}`}>
                        {currentRole === 'admin' ? '管理员' : '普通用户'}
                      </span>
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {currentRole === 'admin' ? '拥有用户管理、数据监控等全部权限' : '仅可使用检测、报告、会诊功能'}
                    </p>
                  </div>
                  {!confirmRole ? (
                    <button onClick={() => setConfirmRole(true)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                        currentRole === 'admin'
                          ? 'bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100'
                          : 'bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100'
                      }`}>
                      {currentRole === 'admin' ? '降为普通用户' : '升为管理员'}
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-slate-500 whitespace-nowrap">确认操作？</p>
                      <button onClick={handleRoleChange}
                        className="px-3 py-1.5 bg-teal-600 text-white rounded-full text-xs cursor-pointer whitespace-nowrap hover:bg-teal-700 transition-colors">确认</button>
                      <button onClick={() => setConfirmRole(false)}
                        className="px-3 py-1.5 border border-slate-200 text-slate-500 rounded-full text-xs cursor-pointer whitespace-nowrap hover:bg-slate-50 transition-colors">取消</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* DETECTION HISTORY TAB */}
          {tab === 'detection' && (
            <div className="space-y-3">
              {userReports.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-12 h-12 flex items-center justify-center mx-auto mb-3 rounded-2xl bg-slate-50">
                    <i className="ri-file-search-line text-2xl text-slate-300"></i>
                  </div>
                  <p className="text-slate-400 text-sm">暂无检测记录</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-slate-500">共 <strong className="text-slate-700">{userReports.length}</strong> 条检测记录</p>
                    <p className="text-xs text-slate-400">平均风险评分：<strong>{scoreAvg}</strong></p>
                  </div>
                  {userReports.map((r) => {
                    const rc = riskCfg[r.riskLevel];
                    return (
                      <div key={r.id} className="bg-white rounded-xl border border-slate-200 p-4 hover:border-teal-200 transition-all">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="text-sm font-semibold text-slate-800">{r.suspectedDisease}</p>
                            <p className="text-xs text-slate-400 mt-0.5">{r.id} · {r.date}</p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                            <span className="text-base font-bold text-slate-700">{r.riskScore}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${rc.cls}`}>{rc.label}</span>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { label: '颜色异常', val: r.scores.colorScore },
                            { label: '厚度异常', val: r.scores.thicknessScore },
                            { label: '形态异常', val: r.scores.morphologyScore },
                          ].map((s) => (
                            <div key={s.label}>
                              <div className="flex justify-between text-xs mb-1">
                                <span className="text-slate-500">{s.label}</span>
                                <span className="font-medium text-slate-600">{s.val}</span>
                              </div>
                              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${s.val >= 80 ? 'bg-rose-400' : s.val >= 50 ? 'bg-amber-400' : 'bg-emerald-400'}`} style={{ width: `${s.val}%` }}></div>
                              </div>
                            </div>
                          ))}
                        </div>
                        <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                          <i className="ri-brain-line text-teal-400"></i>
                          置信度 {r.confidence}%
                        </p>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          )}

          {/* CONSULTATION HISTORY TAB */}
          {tab === 'consultation' && (
            <div className="space-y-3">
              {userConsList.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-12 h-12 flex items-center justify-center mx-auto mb-3 rounded-2xl bg-slate-50">
                    <i className="ri-video-chat-line text-2xl text-slate-300"></i>
                  </div>
                  <p className="text-slate-400 text-sm">暂无会诊记录</p>
                </div>
              ) : (
                <>
                  <p className="text-sm text-slate-500 mb-2">共 <strong className="text-slate-700">{userConsList.length}</strong> 条会诊记录</p>
                  {userConsList.map((c) => {
                    const sc = consultStatusCfg[c.status];
                    return (
                      <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-4 hover:border-teal-200 transition-all">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 text-white text-sm font-bold flex-shrink-0">
                              {c.expertName.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-800">{c.expertName}</p>
                              <p className="text-xs text-slate-400">{c.hospital}</p>
                            </div>
                          </div>
                          <span className={`text-xs px-2.5 py-1 rounded-full font-medium flex items-center gap-1 whitespace-nowrap ${sc.cls}`}>
                            <i className={`${sc.icon} text-xs`}></i>
                            {sc.label}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-3 text-xs text-slate-500 mt-2 mb-2">
                          <div><p className="text-slate-400 mb-0.5">预约日期</p><p className="font-medium text-slate-700">{c.date}</p></div>
                          <div><p className="text-slate-400 mb-0.5">时段</p><p className="font-medium text-slate-700">{c.timeSlot}</p></div>
                          <div><p className="text-slate-400 mb-0.5">会诊费用</p><p className="font-medium text-teal-700">¥{c.fee}</p></div>
                        </div>
                        <p className="text-xs text-slate-500 mb-1.5">
                          <span className="text-slate-400">疾病类型：</span>{c.disease}
                        </p>
                        {c.summary && (
                          <div className="bg-teal-50 rounded-lg p-2.5 border border-teal-100">
                            <p className="text-xs text-slate-400 mb-1">会诊总结</p>
                            <p className="text-xs text-slate-700 leading-relaxed">{c.summary}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

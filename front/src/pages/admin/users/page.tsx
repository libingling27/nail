import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/feature/Navbar';
import UserFilters, { type UserFilterState } from './components/UserFilters';
import UserTable from './components/UserTable';
import UserDetailModal from './components/UserDetailModal';
import { type MockUser } from '@/mocks/users';
import { useAuth } from '@/contexts/AuthContext';
import { adminApi } from '@/services/api';

const NOW = new Date();
const nowTs = NOW.getTime();
const DAY = 86400000;

function dateToTs(dateStr: string) {
  return new Date(dateStr).getTime();
}

export default function AdminUsersPage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<MockUser[]>([]);
  const [apiStats, setApiStats] = useState<any>({});
  const [filters, setFilters] = useState<UserFilterState>({ search: '', role: 'all', riskLevel: 'all', timeRange: 'all', detectionRange: 'all' });
  const [selectedUser, setSelectedUser] = useState<MockUser | null>(null);
  const [sortKey, setSortKey] = useState<'createdAt' | 'detectionCount' | 'lastActive'>('lastActive');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') return;
    const params: Record<string, string> = {};
    if (filters.role !== 'all') params.role = filters.role;
    if (filters.riskLevel !== 'all') params.riskLevel = filters.riskLevel;
    if (filters.search) params.search = filters.search;

    adminApi.getUsers(params).then(data => {
      setUsers(data.users);
      setApiStats(data.stats);
    }).catch(() => {});
  }, [isAuthenticated, user, filters.role, filters.riskLevel, filters.search]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleSort = (key: typeof sortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const filteredUsers = useMemo(() => {
    let list = [...users];
    if (filters.timeRange !== 'all') {
      const cutoff = filters.timeRange === 'week' ? nowTs - 7 * DAY : filters.timeRange === 'month' ? nowTs - 30 * DAY : nowTs - 90 * DAY;
      list = list.filter((u: any) => dateToTs(u.createdAt) >= cutoff);
    }
    if (filters.detectionRange !== 'all') {
      list = list.filter((u: any) =>
        filters.detectionRange === 'none' ? u.detectionCount === 0
          : filters.detectionRange === 'low' ? u.detectionCount >= 1 && u.detectionCount <= 20
          : filters.detectionRange === 'mid' ? u.detectionCount >= 21 && u.detectionCount <= 50
          : u.detectionCount > 50
      );
    }
    list.sort((a: any, b: any) => {
      const av = sortKey === 'detectionCount' ? a.detectionCount : dateToTs(a[sortKey]);
      const bv = sortKey === 'detectionCount' ? b.detectionCount : dateToTs(b[sortKey]);
      return sortDir === 'desc' ? bv - av : av - bv;
    });
    return list;
  }, [users, filters, sortKey, sortDir]);

  const handleRoleToggle = (u: MockUser) => {
    const newRole = u.role === 'admin' ? 'user' : 'admin';
    adminApi.toggleRole(Number(u.id), newRole).then(data => {
      setUsers(prev => prev.map((p: any) => p.id === u.id ? { ...p, role: data.user.role } : p));
      showToast(`已将 ${u.username} 的角色更改为${newRole === 'admin' ? '管理员' : '普通用户'}`);
    }).catch(err => showToast(err.message));
  };

  const handleRoleChangeFromModal = (userId: string, newRole: 'user' | 'admin') => {
    adminApi.toggleRole(Number(userId), newRole).then(data => {
      setUsers(prev => prev.map((p: any) => p.id === userId ? { ...p, role: data.user.role } : p));
      showToast('角色权限已更新');
    }).catch(err => showToast(err.message));
  };

  const stats = useMemo(() => ({
    total: apiStats.totalUsers ?? users.length,
    admins: apiStats.adminCount ?? users.filter((u: any) => u.role === 'admin').length,
    highRisk: apiStats.highRiskUsers ?? users.filter((u: any) => u.riskLevel === 'high').length,
    activeToday: apiStats.activeToday ?? 0,
    totalDetections: users.reduce((s: number, u: any) => s + (u.detectionCount || 0), 0),
  }), [users, apiStats]);

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center max-w-sm">
          <div className="w-20 h-20 flex items-center justify-center mx-auto mb-5 rounded-2xl bg-rose-50">
            <i className="ri-shield-cross-line text-4xl text-rose-400"></i>
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">无访问权限</h2>
          <p className="text-slate-500 text-sm mb-6">该页面仅限管理员访问，请使用管理员账号登录</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => navigate('/')} className="px-5 py-2 border border-slate-200 text-slate-600 rounded-full text-sm cursor-pointer whitespace-nowrap hover:bg-slate-50 transition-colors">返回首页</button>
            <button onClick={() => navigate('/login')} className="px-5 py-2 bg-teal-600 text-white rounded-full text-sm font-medium cursor-pointer whitespace-nowrap hover:bg-teal-700 transition-colors">切换账号</button>
          </div>
        </div>
      </div>
    );
  }

  const sortBtnClass = (key: typeof sortKey) =>
    `flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap transition-all ${
      sortKey === key ? 'bg-teal-600 text-white' : 'bg-white border border-slate-200 text-slate-500 hover:border-teal-300'
    }`;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-slate-800 text-white text-sm px-5 py-2.5 rounded-full shadow-lg flex items-center gap-2">
          <i className="ri-checkbox-circle-line text-teal-400"></i>
          {toast}
        </div>
      )}

      <main className="pt-16">
        <div className="bg-gradient-to-r from-teal-700 to-cyan-500 px-6 py-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/20">
                <i className="ri-team-line text-white text-xl"></i>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">用户管理</h1>
                <p className="text-teal-100 text-sm">管理系统用户、角色权限与使用数据</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { label: '总用户数', value: stats.total, icon: 'ri-group-line', cls: 'bg-white/20' },
                { label: '管理员', value: stats.admins, icon: 'ri-shield-user-line', cls: 'bg-white/15' },
                { label: '今日活跃', value: stats.activeToday, icon: 'ri-pulse-line', cls: 'bg-emerald-500/30' },
                { label: '高风险用户', value: stats.highRisk, icon: 'ri-alarm-warning-line', cls: 'bg-rose-500/30' },
                { label: '总检测次数', value: stats.totalDetections, icon: 'ri-scan-line', cls: 'bg-cyan-500/30' },
              ].map((s) => (
                <div key={s.label} className={`${s.cls} rounded-xl p-3.5 text-white`}>
                  <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/20 mb-2">
                    <i className={`${s.icon} text-sm`}></i>
                  </div>
                  <p className="text-2xl font-bold leading-tight">{s.value}</p>
                  <p className="text-xs text-white/80 mt-0.5 whitespace-nowrap">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 space-y-4">
          <UserFilters filters={filters} onChange={setFilters} total={users.length} filtered={filteredUsers.length} />

          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-slate-500">排序：</span>
              <button onClick={() => handleSort('lastActive')} className={sortBtnClass('lastActive')}>
                <i className="ri-pulse-line text-xs"></i>
                最近活跃
                {sortKey === 'lastActive' && <i className={`${sortDir === 'desc' ? 'ri-arrow-down-line' : 'ri-arrow-up-line'} text-xs`}></i>}
              </button>
              <button onClick={() => handleSort('detectionCount')} className={sortBtnClass('detectionCount')}>
                <i className="ri-scan-line text-xs"></i>
                检测次数
                {sortKey === 'detectionCount' && <i className={`${sortDir === 'desc' ? 'ri-arrow-down-line' : 'ri-arrow-up-line'} text-xs`}></i>}
              </button>
              <button onClick={() => handleSort('createdAt')} className={sortBtnClass('createdAt')}>
                <i className="ri-calendar-line text-xs"></i>
                注册时间
                {sortKey === 'createdAt' && <i className={`${sortDir === 'desc' ? 'ri-arrow-down-line' : 'ri-arrow-up-line'} text-xs`}></i>}
              </button>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <i className="ri-information-line"></i>
              <span>点击行操作按钮管理用户</span>
            </div>
          </div>

          <UserTable users={filteredUsers} onSelect={setSelectedUser} onRoleToggle={handleRoleToggle} />

          {filteredUsers.length > 0 && (
            <p className="text-center text-xs text-slate-400 py-1">
              已显示 {filteredUsers.length} / {users.length} 位用户
            </p>
          )}
        </div>
      </main>

      {selectedUser && (
        <UserDetailModal user={selectedUser} onClose={() => setSelectedUser(null)} onRoleChange={handleRoleChangeFromModal} />
      )}
    </div>
  );
}

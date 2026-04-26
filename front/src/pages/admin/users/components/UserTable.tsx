import type { MockUser } from '@/mocks/users';

interface UserTableProps {
  users: MockUser[];
  onSelect: (u: MockUser) => void;
  onRoleToggle: (u: MockUser) => void;
}

const riskCfg = {
  high: { label: '高风险', cls: 'bg-rose-100 text-rose-600', dot: 'bg-rose-500' },
  medium: { label: '中风险', cls: 'bg-amber-100 text-amber-600', dot: 'bg-amber-500' },
  low: { label: '低风险', cls: 'bg-emerald-100 text-emerald-600', dot: 'bg-emerald-500' },
};

const avatarGrads = ['from-teal-400 to-cyan-500', 'from-cyan-400 to-sky-500', 'from-emerald-400 to-teal-500', 'from-sky-400 to-cyan-500'];

function ActivityBar({ count }: { count: number }) {
  const max = 160;
  const pct = Math.min((count / max) * 100, 100);
  const color = count > 80 ? 'bg-teal-500' : count > 30 ? 'bg-cyan-400' : 'bg-slate-300';
  return (
    <div className="flex items-center gap-2">
      <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }}></div>
      </div>
      <span className="text-xs text-slate-600 font-medium">{count}</span>
    </div>
  );
}

export default function UserTable({ users, onSelect, onRoleToggle }: UserTableProps) {
  if (users.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 py-20 text-center">
        <div className="w-16 h-16 flex items-center justify-center mx-auto mb-3 rounded-2xl bg-slate-50">
          <i className="ri-user-search-line text-3xl text-slate-300"></i>
        </div>
        <p className="text-slate-400 font-medium">暂无符合条件的用户</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      {/* Table Head */}
      <div className="hidden lg:grid grid-cols-12 gap-2 px-5 py-3 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
        <div className="col-span-3">用户信息</div>
        <div className="col-span-2">联系方式</div>
        <div className="col-span-1">角色</div>
        <div className="col-span-2">注册时间</div>
        <div className="col-span-1">风险</div>
        <div className="col-span-2">检测次数</div>
        <div className="col-span-1 text-right">操作</div>
      </div>

      <div className="divide-y divide-slate-100">
        {users.map((u, idx) => {
          const rc = riskCfg[u.riskLevel];
          const grad = avatarGrads[idx % avatarGrads.length];
          return (
            <div key={u.id}
              className="px-5 py-4 hover:bg-teal-50/30 transition-colors group"
            >
              {/* Mobile */}
              <div className="lg:hidden space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 flex items-center justify-center rounded-full bg-gradient-to-br ${grad} text-white text-sm font-bold flex-shrink-0`}>
                      {u.avatar}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{u.username}</p>
                      <p className="text-xs text-slate-400">{u.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${u.role === 'admin' ? 'bg-teal-100 text-teal-700' : 'bg-slate-100 text-slate-600'}`}>
                      {u.role === 'admin' ? '管理员' : '普通用户'}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${rc.cls}`}>{rc.label}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-xs text-slate-400">
                    <i className="ri-calendar-line"></i>
                    {u.createdAt} 注册
                  </div>
                  <ActivityBar count={u.detectionCount} />
                </div>
                <div className="flex gap-2">
                  <button onClick={() => onSelect(u)}
                    className="flex-1 py-1.5 text-xs font-medium text-teal-700 bg-teal-50 border border-teal-200 rounded-full cursor-pointer hover:bg-teal-100 whitespace-nowrap transition-colors">
                    查看详情
                  </button>
                  <button onClick={() => onRoleToggle(u)}
                    className="flex-1 py-1.5 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-full cursor-pointer hover:bg-slate-100 whitespace-nowrap transition-colors">
                    {u.role === 'admin' ? '降为普通用户' : '升为管理员'}
                  </button>
                </div>
              </div>

              {/* Desktop */}
              <div className="hidden lg:grid grid-cols-12 gap-2 items-center">
                <div className="col-span-3 flex items-center gap-3">
                  <div className={`w-9 h-9 flex items-center justify-center rounded-full bg-gradient-to-br ${grad} text-white text-sm font-bold flex-shrink-0`}>
                    {u.avatar}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">{u.username}</p>
                    <p className="text-xs text-slate-400 truncate">{u.id}</p>
                  </div>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-slate-600 truncate">{u.email}</p>
                  {u.phone && <p className="text-xs text-slate-400 mt-0.5">{u.phone}</p>}
                </div>
                <div className="col-span-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${u.role === 'admin' ? 'bg-teal-100 text-teal-700' : 'bg-slate-100 text-slate-600'}`}>
                    {u.role === 'admin' ? '管理员' : '普通用户'}
                  </span>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-slate-600">{u.createdAt}</p>
                  <p className="text-xs text-slate-400 mt-0.5">活跃 {u.lastActive}</p>
                </div>
                <div className="col-span-1">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${rc.dot}`}></span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${rc.cls}`}>{rc.label}</span>
                  </div>
                </div>
                <div className="col-span-2">
                  <ActivityBar count={u.detectionCount} />
                </div>
                <div className="col-span-1 flex items-center justify-end gap-1.5">
                  <button onClick={() => onSelect(u)}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-teal-100 transition-colors cursor-pointer"
                    title="查看详情">
                    <i className="ri-eye-line text-sm text-slate-400 group-hover:text-teal-600"></i>
                  </button>
                  <button onClick={() => onRoleToggle(u)}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-cyan-100 transition-colors cursor-pointer"
                    title={u.role === 'admin' ? '降为普通用户' : '升为管理员'}>
                    <i className={`text-sm text-slate-400 ${u.role === 'admin' ? 'ri-arrow-down-circle-line' : 'ri-arrow-up-circle-line'}`}></i>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

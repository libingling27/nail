import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';

type Mode = 'login' | 'register';
type Role = 'user' | 'admin';

export default function LoginPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('login');
  const [role, setRole] = useState<Role>('user');

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

  const features = [
    { icon: 'ri-brain-line', label: 'AI智能分析', desc: '轻量Transformer模型，96.4%准确率' },
    { icon: 'ri-shield-check-line', label: '四类疾病覆盖', desc: '银屑病甲、甲真菌病、甲沟炎等' },
    { icon: 'ri-video-chat-line', label: '远程会诊', desc: '跨机构数据共享与协同诊疗' },
    { icon: 'ri-file-text-line', label: '智能报告', desc: '自动生成检测报告，支持PDF下载' },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-between w-[52%] relative overflow-hidden bg-gradient-to-br from-teal-700 via-teal-600 to-cyan-500 p-10">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/5 rounded-full"></div>
          <div className="absolute top-1/2 -left-16 w-56 h-56 bg-cyan-400/10 rounded-full"></div>
          <div className="absolute -bottom-10 right-20 w-64 h-64 bg-teal-800/20 rounded-full"></div>
          <img
            src="https://readdy.ai/api/search-image?query=beautiful%20abstract%20medical%20technology%20background%20with%20digital%20fingerprint%20nail%20scan%20visualization%20teal%20cyan%20gradient%20patterns%20health%20technology%20illustration%20clean%20minimalist&width=800&height=900&seq=login_bg001&orientation=portrait"
            alt="bg"
            className="absolute inset-0 w-full h-full object-cover object-top opacity-10"
          />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-14">
            <img
              src="https://public.readdy.ai/ai/img_res/d5e15207-4c32-415d-bb0b-09ec5ffebc53.png"
              alt="Logo"
              className="h-11 w-auto"
            />
            <div>
              <p className="text-xl font-bold text-white">指甲AI筛查系统</p>
              <p className="text-sm text-teal-200">Nail Condition Screening System</p>
            </div>
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white leading-tight mb-4">
              智能指甲健康<br />筛查与诊疗平台
            </h1>
            <p className="text-teal-100 text-base leading-relaxed mb-10 max-w-sm">
              基于轻量Transformer模型，实现对指甲颜色、厚度、形态等异常特征的自动检测与分类，提供专业诊疗建议。
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {features.map((f) => (
              <div key={f.label} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/15">
                <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/20 mb-3">
                  <i className={`${f.icon} text-white text-base`}></i>
                </div>
                <p className="text-white font-semibold text-sm mb-1">{f.label}</p>
                <p className="text-teal-200 text-xs">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 flex items-center gap-6 pt-8 border-t border-white/20">
          {[
            { num: '97.2%', label: 'AI检测准确率' },
            { num: '4类', label: '指甲疾病覆盖' },
            { num: '1.2s', label: '平均响应时间' },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-2xl font-bold text-white">{s.num}</p>
              <p className="text-teal-200 text-xs">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Logo mobile */}
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <img src="https://public.readdy.ai/ai/img_res/d5e15207-4c32-415d-bb0b-09ec5ffebc53.png" alt="Logo" className="h-9 w-auto" />
            <p className="text-lg font-bold text-teal-700">指甲AI筛查系统</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-8">
            {mode === 'login' && (
              <>
                {/* Role Tabs */}
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-full mb-6">
                  {(['user', 'admin'] as Role[]).map((r) => (
                    <button
                      key={r}
                      onClick={() => setRole(r)}
                      className={`flex-1 py-1.5 px-3 rounded-full text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                        role === r
                          ? 'bg-white text-teal-700 font-semibold'
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      <span className="flex items-center justify-center gap-1.5">
                        <i className={r === 'admin' ? 'ri-shield-user-line text-xs' : 'ri-user-line text-xs'}></i>
                        {r === 'admin' ? '管理员登录' : '用户登录'}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="mb-6">
                  <h2 className="text-xl font-bold text-slate-800 mb-1">
                    {role === 'admin' ? '管理员登录' : '欢迎回来'}
                  </h2>
                  <p className="text-sm text-slate-400">
                    {role === 'admin' ? '请使用管理员账号登录系统' : '登录以使用完整功能'}
                  </p>
                </div>

                <LoginForm role={role} onSwitchToRegister={() => setMode('register')} />
              </>
            )}

            {mode === 'register' && (
              <>
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-slate-800 mb-1">创建账号</h2>
                  <p className="text-sm text-slate-400">注册后即可使用AI指甲筛查功能</p>
                </div>
                <RegisterForm onSwitchToLogin={() => setMode('login')} />
              </>
            )}
          </div>

          <p className="text-center text-xs text-slate-400 mt-4">
            © 2026 指甲AI筛查系统 · 仅供医疗辅助参考，不作为临床诊断依据
          </p>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { authApi } from '@/services/api';

interface LoginFormProps {
  role: 'user' | 'admin';
  onSwitchToRegister: () => void;
}

export default function LoginForm({ role, onSwitchToRegister }: LoginFormProps) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!formData.email || !formData.password) {
      setError('请填写邮箱和密码');
      return;
    }
    setLoading(true);
    try {
      const data = await authApi.login(formData.email, formData.password, role);
      login(data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.message || '登录失败，请检查账号密码');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    if (role === 'admin') {
      setFormData({ email: 'admin@nailai.com', password: 'admin123' });
    } else {
      setFormData({ email: 'li@nailai.com', password: 'user456' });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2.5 rounded-lg">
          <div className="w-4 h-4 flex items-center justify-center flex-shrink-0">
            <i className="ri-error-warning-line"></i>
          </div>
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">邮箱地址</label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-slate-400">
            <i className="ri-mail-line text-sm"></i>
          </div>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder={role === 'admin' ? 'admin@nailai.com' : '请输入邮箱'}
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 transition-all bg-slate-50"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">登录密码</label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-slate-400">
            <i className="ri-lock-line text-sm"></i>
          </div>
          <input
            type={showPass ? 'text' : 'password'}
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder="请输入密码"
            className="w-full pl-9 pr-10 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 transition-all bg-slate-50"
          />
          <button
            type="button"
            onClick={() => setShowPass(!showPass)}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <i className={showPass ? 'ri-eye-off-line text-sm' : 'ri-eye-line text-sm'}></i>
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={handleDemoLogin}
        className="text-xs text-teal-600 hover:text-teal-700 cursor-pointer underline decoration-dashed"
      >
        一键填入演示账号
      </button>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-lg bg-gradient-to-r from-teal-600 to-cyan-500 text-white font-semibold text-sm hover:from-teal-700 hover:to-cyan-600 transition-all disabled:opacity-70 cursor-pointer whitespace-nowrap"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <i className="ri-loader-4-line animate-spin"></i>
            登录中...
          </span>
        ) : (
          `${role === 'admin' ? '管理员' : '用户'}登录`
        )}
      </button>

      {role === 'user' && (
        <p className="text-center text-sm text-slate-500">
          还没有账号？
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="text-teal-600 font-medium hover:underline cursor-pointer ml-1"
          >
            立即注册
          </button>
        </p>
      )}
    </form>
  );
}

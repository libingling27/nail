import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { authApi } from '@/services/api';

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

export default function RegisterForm({ onSwitchToLogin }: RegisterFormProps) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreement: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.username.trim()) errs.username = '请输入用户名';
    if (!formData.email.includes('@')) errs.email = '请输入有效邮箱';
    if (formData.password.length < 6) errs.password = '密码至少6位';
    if (formData.password !== formData.confirmPassword) errs.confirmPassword = '两次密码不一致';
    if (!formData.agreement) errs.agreement = '请同意服务条款';
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setLoading(true);
    try {
      const data = await authApi.register(formData.username, formData.email, formData.password, formData.phone);
      setLoading(false);
      setSuccess(true);
      setTimeout(() => {
        login(data.user);
        navigate('/');
      }, 1500);
    } catch (err: any) {
      setLoading(false);
      setErrors({ submit: err.message || '注册失败' });
    }
  };

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 rounded-full bg-teal-50">
          <i className="ri-checkbox-circle-line text-4xl text-teal-500"></i>
        </div>
        <h3 className="text-lg font-semibold text-slate-700 mb-1">注册成功！</h3>
        <p className="text-sm text-slate-400">正在跳转到仪表盘...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">用户名</label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-slate-400">
            <i className="ri-user-line text-sm"></i>
          </div>
          <input
            type="text"
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            placeholder="请输入用户名"
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 bg-slate-50"
          />
        </div>
        {errors.username && <p className="text-xs text-red-500 mt-1">{errors.username}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">邮箱地址</label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-slate-400">
            <i className="ri-mail-line text-sm"></i>
          </div>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="请输入邮箱"
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 bg-slate-50"
          />
        </div>
        {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">手机号码（选填）</label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-slate-400">
            <i className="ri-phone-line text-sm"></i>
          </div>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="请输入手机号"
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 bg-slate-50"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">设置密码</label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-slate-400">
            <i className="ri-lock-line text-sm"></i>
          </div>
          <input
            type={showPass ? 'text' : 'password'}
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder="至少6位密码"
            className="w-full pl-9 pr-10 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 bg-slate-50"
          />
          <button
            type="button"
            onClick={() => setShowPass(!showPass)}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-slate-400 cursor-pointer"
          >
            <i className={showPass ? 'ri-eye-off-line text-sm' : 'ri-eye-line text-sm'}></i>
          </button>
        </div>
        {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">确认密码</label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-slate-400">
            <i className="ri-lock-2-line text-sm"></i>
          </div>
          <input
            type="password"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            placeholder="再次输入密码"
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 bg-slate-50"
          />
        </div>
        {errors.confirmPassword && <p className="text-xs text-red-500 mt-1">{errors.confirmPassword}</p>}
      </div>

      <div>
        <label className="flex items-start gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={formData.agreement}
            onChange={(e) => setFormData({ ...formData, agreement: e.target.checked })}
            className="mt-0.5 accent-teal-600"
          />
          <span className="text-xs text-slate-500">
            我已阅读并同意
            <span className="text-teal-600 font-medium cursor-pointer"> 《服务条款》</span>
            和
            <span className="text-teal-600 font-medium cursor-pointer"> 《隐私政策》</span>
          </span>
        </label>
        {errors.agreement && <p className="text-xs text-red-500 mt-1">{errors.agreement}</p>}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-lg bg-gradient-to-r from-teal-600 to-cyan-500 text-white font-semibold text-sm hover:from-teal-700 hover:to-cyan-600 transition-all disabled:opacity-70 cursor-pointer whitespace-nowrap"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <i className="ri-loader-4-line animate-spin"></i>
            注册中...
          </span>
        ) : '立即注册'}
      </button>

      <p className="text-center text-sm text-slate-500">
        已有账号？
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-teal-600 font-medium hover:underline cursor-pointer ml-1"
        >
          返回登录
        </button>
      </p>
    </form>
  );
}

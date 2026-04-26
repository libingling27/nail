import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: '仪表盘', path: '/', icon: 'ri-dashboard-line' },
    { label: '疾病介绍', path: '/diseases', icon: 'ri-stethoscope-line' },
    { label: '指甲检测', path: '/detection', icon: 'ri-scan-line' },
    { label: '检测报告', path: '/reports', icon: 'ri-file-text-line' },
    { label: '远程会诊', path: '/consultation', icon: 'ri-video-chat-line' },
    ...(user?.role === 'admin' ? [{ label: '用户管理', path: '/admin/users', icon: 'ri-team-line' }] : []),
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
    setDropdownOpen(false);
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="px-4 md:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => navigate('/')}
          >
            <img
              src="https://public.readdy.ai/ai/img_res/d5e15207-4c32-415d-bb0b-09ec5ffebc53.png"
              alt="NailAI Logo"
              className="h-9 w-auto"
            />
            <div>
              <p className="text-sm font-bold text-teal-700 leading-tight whitespace-nowrap">指甲AI筛查系统</p>
              <p className="text-xs text-slate-400 leading-tight whitespace-nowrap">Nail Screening AI</p>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                key={link.path}
                onClick={() => navigate(link.path)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isActive(link.path)
                    ? 'bg-teal-50 text-teal-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-teal-600'
                }`}
              >
                <div className="w-4 h-4 flex items-center justify-center">
                  <i className={`${link.icon} text-sm`}></i>
                </div>
                {link.label}
              </button>
            ))}
          </div>

          {/* User Area */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 hover:border-teal-300 transition-colors cursor-pointer"
                >
                  <div className="w-7 h-7 flex items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-cyan-500 text-white text-xs font-bold">
                    {user.avatar}
                  </div>
                  <span className="text-sm text-slate-700 font-medium hidden sm:block whitespace-nowrap">{user.username}</span>
                  {user.role === 'admin' && (
                    <span className="text-xs bg-teal-100 text-teal-700 px-1.5 py-0.5 rounded-full hidden sm:block whitespace-nowrap">管理员</span>
                  )}
                  <div className="w-4 h-4 flex items-center justify-center">
                    <i className="ri-arrow-down-s-line text-slate-400 text-sm"></i>
                  </div>
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-slate-200 py-1 shadow-lg">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-700">{user.username}</p>
                      <p className="text-xs text-slate-400">{user.email}</p>
                    </div>
                    <button
                      onClick={() => { setDropdownOpen(false); }}
                      className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                    >
                      <div className="w-4 h-4 flex items-center justify-center">
                        <i className="ri-user-line text-sm"></i>
                      </div>
                      个人资料
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                    >
                      <div className="w-4 h-4 flex items-center justify-center">
                        <i className="ri-logout-box-line text-sm"></i>
                      </div>
                      退出登录
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="px-4 py-1.5 bg-teal-600 text-white rounded-full text-sm font-medium hover:bg-teal-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                登录
              </button>
            )}
            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden w-8 h-8 flex items-center justify-center rounded-md hover:bg-slate-100 cursor-pointer"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <i className={`${mobileOpen ? 'ri-close-line' : 'ri-menu-line'} text-lg text-slate-600`}></i>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3">
          {navLinks.map((link) => (
            <button
              key={link.path}
              onClick={() => { navigate(link.path); setMobileOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium mb-1 cursor-pointer whitespace-nowrap ${
                isActive(link.path)
                  ? 'bg-teal-50 text-teal-700'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <div className="w-4 h-4 flex items-center justify-center">
                <i className={`${link.icon} text-sm`}></i>
              </div>
              {link.label}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}

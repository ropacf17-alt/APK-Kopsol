import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Building2, Lock, Mail, User, ShieldCheck, ArrowRight } from 'lucide-react';
import bgImage from '../assets/images/kopdit_solidaritas_building_1785723945426.jpg';

interface LoginProps {
  onForgotPassword: () => void;
}

export const Login: React.FC<LoginProps> = ({ onForgotPassword }) => {
  const { login } = useAuth();
  const [credential, setCredential] = useState('superadmin');
  const [password, setPassword] = useState('password123');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const result = await login(credential, password);
    setLoading(false);

    if (!result.success) {
      setErrorMsg(result.message || 'Login gagal. Periksa kembali credential Anda.');
    }
  };

  const fillQuickAcc = (username: string) => {
    setCredential(username);
    setPassword('password123');
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 bg-slate-950 overflow-hidden">
      {/* Background Image with Transparency & Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={bgImage}
          alt="Gedung KSP Kopdit Solidaritas"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-35 filter brightness-90 scale-105 transform transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-slate-950/80 backdrop-blur-[2px]" />
      </div>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/20">
        {/* Header Branding */}
        <div className="bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 p-8 text-white text-center relative">
          <div className="w-16 h-16 bg-white p-2 rounded-2xl mx-auto flex items-center justify-center border border-white/30 mb-3 shadow-lg">
            <img
              src="https://lh3.googleusercontent.com/d/1vfWOh7gUpO4mM28e04bOlp82WpsYqHCa"
              alt="Logo KSP Kopdit Solidaritas"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <h2 className="text-xl font-bold tracking-tight">E-Employee Management</h2>
          <p className="text-xs font-semibold text-blue-200 mt-1">
            KSP KOPDIT SOLIDARITAS
          </p>
          <p className="text-[11px] text-blue-200/80">
            Sta. Maria Assumpta
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email atau Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={credential}
                onChange={(e) => setCredential(e.target.value)}
                placeholder="Masukkan email / username"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Kata Sandi / Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center space-x-2 text-slate-600 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Ingat Saya</span>
            </label>

            <button
              type="button"
              onClick={onForgotPassword}
              className="text-blue-600 font-semibold hover:underline"
            >
              Lupa Password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/20 flex items-center justify-center space-x-2 transition active:scale-[0.99] disabled:opacity-50"
          >
            <span>{loading ? 'Proses Authentikasi...' : 'Masuk ke Sistem'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Quick Demo Login Preset Buttons */}
          <div className="pt-4 border-t border-slate-100">
            <p className="text-[11px] font-bold text-slate-400 text-center uppercase tracking-wider mb-2">
              Uji Coba Akun Demo
            </p>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => fillQuickAcc('superadmin')}
                className="p-2 bg-purple-50 text-purple-700 rounded-xl font-semibold border border-purple-200 hover:bg-purple-100 text-left transition"
              >
                👑 Super Admin
              </button>
              <button
                type="button"
                onClick={() => fillQuickAcc('sarah.hr')}
                className="p-2 bg-blue-50 text-blue-700 rounded-xl font-semibold border border-blue-200 hover:bg-blue-100 text-left transition"
              >
                👩‍💼 HR / Admin
              </button>
              <button
                type="button"
                onClick={() => fillQuickAcc('budi.mgr')}
                className="p-2 bg-indigo-50 text-indigo-700 rounded-xl font-semibold border border-indigo-200 hover:bg-indigo-100 text-left transition"
              >
                👨‍💼 Manager
              </button>
              <button
                type="button"
                onClick={() => fillQuickAcc('ahmad')}
                className="p-2 bg-emerald-50 text-emerald-700 rounded-xl font-semibold border border-emerald-200 hover:bg-emerald-100 text-left transition"
              >
                👨‍💻 Karyawan
              </button>
            </div>
          </div>
        </form>

        <div className="bg-slate-50 p-4 border-t border-slate-100 text-center text-[11px] text-slate-400 flex items-center justify-center space-x-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Sistem Dilengkapi Enkripsi SSL & Proteksi Role RBAC</span>
        </div>
      </div>
    </div>
  );
};

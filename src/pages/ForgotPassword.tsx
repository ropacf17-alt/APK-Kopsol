import React, { useState } from 'react';
import { api } from '../services/api';
import { Mail, ArrowLeft, CheckCircle2, Building2 } from 'lucide-react';
import bgImage from '../assets/images/kopdit_solidaritas_building_1785723945426.jpg';

interface ForgotPasswordProps {
  onBackToLogin: () => void;
}

export const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onBackToLogin }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      await api.forgotPassword(email);
      setSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal mengirim instruksi reset.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 bg-slate-950 overflow-hidden">
      {/* Background Image with Transparency */}
      <div className="absolute inset-0 z-0">
        <img
          src={bgImage}
          alt="Gedung KSP Kopdit Solidaritas"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-35 filter brightness-90 scale-105 transform transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-slate-950/80 backdrop-blur-[2px]" />
      </div>

      <div className="relative z-10 w-full max-w-md bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/20">
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-8 text-white text-center">
          <div className="w-12 h-12 bg-white/10 rounded-2xl mx-auto flex items-center justify-center mb-3">
            <Building2 className="w-6 h-6 text-blue-400" />
          </div>
          <h2 className="text-lg font-bold">Lupa Kata Sandi</h2>
          <p className="text-xs text-slate-300 mt-1">
            Masukkan email terdaftar Anda untuk reset password
          </p>
        </div>

        <div className="p-8">
          {success ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">Email Instruksi Terkirim!</h3>
              <p className="text-xs text-slate-600">
                Instruksi pemulihan kata sandi telah dikirim ke <strong>{email}</strong>.
              </p>
              <button
                onClick={onBackToLogin}
                className="w-full py-2.5 bg-slate-800 text-white rounded-xl text-xs font-semibold hover:bg-slate-900 transition"
              >
                Kembali ke Halaman Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Perusahaan / Terdaftar
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@company.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/20 transition active:scale-[0.99] disabled:opacity-50"
              >
                {loading ? 'Mengirim...' : 'Kirim Link Reset Password'}
              </button>

              <button
                type="button"
                onClick={onBackToLogin}
                className="w-full py-2 flex items-center justify-center space-x-1 text-slate-600 hover:text-slate-900 text-xs font-semibold"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Login</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { CompanySettings } from '../types';
import { Building2, Save, Shield, Clock, DollarSign, CheckCircle2, FileSpreadsheet, ExternalLink } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<CompanySettings | null>(null);
  const [savedMessage, setSavedMessage] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const s = await api.getSettings();
        setSettings(s);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    try {
      await api.updateSettings(settings);
      setSavedMessage(true);
      setTimeout(() => setSavedMessage(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  if (!settings) return null;

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Pengaturan Sistem & Aturan Kantor</h2>
          <p className="text-xs text-slate-500 font-medium">
            Konfigurasi profil perusahaan, aturan toleransi keterlambatan, dan formula potongan gaji.
          </p>
        </div>

        {savedMessage && (
          <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Pengaturan Berhasil Disimpan!</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Company Identity */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
            <Building2 className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-bold text-slate-800">Identitas Perusahaan</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="md:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">URL Logo Perusahaan (Google Drive / Image):</label>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-white border border-slate-200 rounded-xl p-1 shadow-xs flex items-center justify-center flex-shrink-0 overflow-hidden">
                  <img
                    src={settings.companyLogo || 'https://lh3.googleusercontent.com/d/1vfWOh7gUpO4mM28e04bOlp82WpsYqHCa'}
                    alt="Preview Logo"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
                <input
                  type="text"
                  value={settings.companyLogo ?? 'https://lh3.googleusercontent.com/d/1vfWOh7gUpO4mM28e04bOlp82WpsYqHCa'}
                  onChange={(e) => setSettings({ ...settings, companyLogo: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
                  placeholder="https://lh3.googleusercontent.com/d/..."
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Nama Perusahaan / Instansi:</label>
              <input
                type="text"
                value={settings.companyName ?? ''}
                onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Email Resmi:</label>
              <input
                type="email"
                value={settings.email ?? ''}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Nomor Telepon Hotline:</label>
              <input
                type="text"
                value={settings.phone ?? ''}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Alamat Kantor Pusat:</label>
              <input
                type="text"
                value={settings.address ?? ''}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
              />
            </div>
          </div>
        </div>

        {/* Attendance Rules */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
            <Clock className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-bold text-slate-800">Aturan Presensi & Toleransi Keterlambatan</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Toleransi Keterlambatan (Menit):
              </label>
              <input
                type="number"
                value={settings.lateToleranceMinutes ?? 0}
                onChange={(e) => setSettings({ ...settings, lateToleranceMinutes: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Absen setelah batas ini akan ditandai sebagai "Terlambat".
              </span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Denda Potongan Gaji per Menit Terlambat (Rp):
              </label>
              <input
                type="number"
                value={settings.lateDeductionPerMinute ?? 0}
                onChange={(e) => setSettings({ ...settings, lateDeductionPerMinute: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Dipakai otomatis dalam perhitungan slip gaji bulanan.
              </span>
            </div>
          </div>
        </div>

        {/* Google Sheets Integration Card */}
        <div className="bg-gradient-to-br from-emerald-900 to-slate-900 rounded-3xl p-6 text-white shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
              <span className="text-sm font-black tracking-wide text-white">Database Google Spreadsheet Live</span>
            </div>
            <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold rounded-full">
              Terintegrasi
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Aplikasi terhubung langsung dengan Google Spreadsheet <span className="font-mono text-emerald-300">1ci0tzJrTGQiatGnYViY3MeAsZUhoBZEmTdKmc_Vhvwk</span>.
            Anda dapat menyinkronkan data Karyawan, Absensi, Cuti, dan Penggajian kapan saja.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href="https://docs.google.com/spreadsheets/d/1ci0tzJrTGQiatGnYViY3MeAsZUhoBZEmTdKmc_Vhvwk/edit?gid=0#gid=0"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs rounded-xl transition flex items-center space-x-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Buka Google Sheet ↗</span>
            </a>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-2xl shadow-md transition flex items-center justify-center space-x-2"
        >
          <Save className="w-4 h-4" />
          <span>Simpan Perubahan Pengaturan</span>
        </button>
      </form>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { googleSignIn, getGoogleAccessToken, googleSignOut } from '../services/googleAuth';
import {
  FileSpreadsheet,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Download,
  Upload,
  Database,
  Layers,
  Sparkles,
  Lock,
  UserCheck,
} from 'lucide-react';

export const GoogleSheetsPage: React.FC = () => {
  const [spreadsheetId, setSpreadsheetId] = useState<string>('1ci0tzJrTGQiatGnYViY3MeAsZUhoBZEmTdKmc_Vhvwk');
  const [spreadsheetUrl, setSpreadsheetUrl] = useState<string>('https://docs.google.com/spreadsheets/d/1ci0tzJrTGQiatGnYViY3MeAsZUhoBZEmTdKmc_Vhvwk/edit');
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [hasToken, setHasToken] = useState<boolean>(false);

  useEffect(() => {
    loadConfig();
    const token = getGoogleAccessToken();
    if (token) {
      setHasToken(true);
    }
  }, []);

  const loadConfig = async () => {
    try {
      const config = await api.getGoogleSheetConfig();
      if (config.spreadsheetId) {
        setSpreadsheetId(config.spreadsheetId);
        setSpreadsheetUrl(config.spreadsheetUrl);
        setLastSync(config.lastSync);
      }
    } catch (err) {
      console.error('Failed to load Google Sheets config:', err);
    }
  };

  const handleSaveConfig = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      const res = await api.updateGoogleSheetConfig(spreadsheetId);
      setSpreadsheetUrl(res.spreadsheetUrl);
      setMessage({ type: 'success', text: 'Spreadsheet ID berhasil diperbarui.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Gagal menyimpan ID Spreadsheet.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleConnect = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setHasToken(true);
        setMessage({
          type: 'success',
          text: `Berhasil terhubung dengan Google Account (${result.user.email}). Siap melakukan sinkronisasi!`,
        });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Gagal menghubungkan akun Google.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      let token = getGoogleAccessToken();
      if (!token) {
        // Prompt Google Sign in
        const result = await googleSignIn();
        token = result?.accessToken || null;
      }

      if (!token) {
        throw new Error('Diperlukan izin otentikasi Google untuk mengekspor data.');
      }

      const res = await api.exportToGoogleSheets(token, spreadsheetId);
      if (res.success) {
        setLastSync(res.lastSync);
        setMessage({
          type: 'success',
          text: 'Berhasil! Seluruh data (Karyawan, Absensi, Pengajuan, Penggajian) telah disinkronkan ke Google Spreadsheet live.',
        });
      }
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || 'Gagal mengekspor data. Pastikan izin Google Sheets telah diberikan.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleImport = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      let token = getGoogleAccessToken();
      if (!token) {
        const result = await googleSignIn();
        token = result?.accessToken || null;
      }

      if (!token) {
        throw new Error('Diperlukan izin otentikasi Google untuk membaca data.');
      }

      const res = await api.importFromGoogleSheets(token, spreadsheetId);
      if (res.success) {
        setMessage({
          type: 'success',
          text: res.message || 'Berhasil mengimpor data karyawan dari Google Spreadsheet.',
        });
      }
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || 'Gagal mengimpor data. Pastikan sheet "Data Karyawan" ada pada spreadsheet.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 border border-emerald-400/30 rounded-full text-emerald-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" /> Integrasi Live Database Cloud
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight flex items-center gap-3">
              <FileSpreadsheet className="w-8 h-8 text-emerald-400" />
              Google Sheets Database KSP Solidaritas
            </h1>
            <p className="text-slate-300 text-xs md:text-sm max-w-2xl leading-relaxed">
              Aplikasi ini terhubung langsung dengan Google Spreadsheet sebagai basis data eksternal cloud.
              Anda dapat melakukan sinkronisasi dua arah untuk data Karyawan, Absensi, Pengajuan Cuti, dan Penggajian.
            </p>
          </div>

          <a
            href={spreadsheetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-2xl shadow-lg transition-all transform hover:-translate-y-0.5 text-xs md:text-sm whitespace-nowrap"
          >
            <ExternalLink className="w-4 h-4" /> Buka Spreadsheet ↗
          </a>
        </div>
      </div>

      {/* Alert Messages */}
      {message && (
        <div
          className={`p-4 rounded-2xl border flex items-center gap-3 text-xs font-semibold ${
            message.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Main Grid: Status & Config */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: OAuth & Quick Actions */}
        <div className="lg:col-span-1 space-y-6">
          {/* Connection Status Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-5">
            <h2 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-600" /> Otentikasi Google OAuth
            </h2>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-semibold">Status Izin API:</span>
                <span
                  className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${
                    hasToken
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {hasToken ? 'Otorisasi Aktif' : 'Belum Terhubung'}
                </span>
              </div>

              {googleUser && (
                <div className="flex items-center gap-3 pt-2 border-t border-slate-200/60">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-xs">
                    {googleUser.email ? googleUser.email.charAt(0).toUpperCase() : 'G'}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-bold text-slate-800 truncate">{googleUser.displayName || 'Google Account'}</p>
                    <p className="text-[10px] text-slate-500 truncate">{googleUser.email}</p>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleGoogleConnect}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:bg-slate-50 text-slate-800 font-bold rounded-2xl transition-all text-xs shadow-sm"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              {hasToken ? 'Otorisasi Ulang Google' : 'Hubungkan dengan Google'}
            </button>
          </div>

          {/* Sync Stats Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <h2 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-blue-600" /> Informasi Terakhir Sync
            </h2>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Terakhir Sinkron:</span>
                <span className="font-bold text-slate-800">{lastSync || 'Belum Pernah'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Status Spreadsheet:</span>
                <span className="font-bold text-emerald-600">Siap Ditulis & Dibaca</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-500 font-semibold">Tipe Akses:</span>
                <span className="font-bold text-slate-700">Full Access (Read/Write)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Spreadsheet Target & Action Controls */}
        <div className="lg:col-span-2 space-y-6">
          {/* Target Spreadsheet Input */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <h2 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-600" /> Konfigurasi URL / ID Google Spreadsheet
            </h2>

            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700">
                Spreadsheet ID Target:
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={spreadsheetId}
                  onChange={(e) => setSpreadsheetId(e.target.value)}
                  placeholder="Masukkan ID Spreadsheet Google"
                  className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  onClick={handleSaveConfig}
                  disabled={isLoading}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors whitespace-nowrap"
                >
                  Simpan ID
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                ID terdeteksi dari URL: <span className="font-mono text-emerald-700 font-bold">1ci0tzJrTGQiatGnYViY3MeAsZUhoBZEmTdKmc_Vhvwk</span>
              </p>
            </div>
          </div>

          {/* Sync Actions Grid */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-6">
            <h2 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-600" /> Operasi Sinkronisasi Dua Arah
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Export Box */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/80 space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
                    <Upload className="w-5 h-5" />
                  </div>
                  <h3 className="font-black text-slate-900 text-sm">Ekspor & Push ke Google Sheet</h3>
                  <p className="text-slate-600 text-xs leading-relaxed">
                    Kirim seluruh data Karyawan, Absensi, Pengajuan, dan Penggajian dari aplikasi ini ke sheet tab di Google Spreadsheet.
                  </p>
                </div>

                <button
                  onClick={handleExport}
                  disabled={isLoading}
                  className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {isLoading ? 'Menyinkronkan...' : 'Jalankan Sinkronisasi Ekspor'}
                </button>
              </div>

              {/* Import Box */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200/80 space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md">
                    <Download className="w-5 h-5" />
                  </div>
                  <h3 className="font-black text-slate-900 text-sm">Impor Karyawan dari Google Sheet</h3>
                  <p className="text-slate-600 text-xs leading-relaxed">
                    Tarik daftar pegawai dari tab <span className="font-bold text-blue-900">"Data Karyawan"</span> di Google Sheet untuk memperbarui database aplikasi local.
                  </p>
                </div>

                <button
                  onClick={handleImport}
                  disabled={isLoading}
                  className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  {isLoading ? 'Mengimpor...' : 'Tarik Data dari Spreadsheet'}
                </button>
              </div>
            </div>

            {/* Structure Preview Box */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-3">
              <h4 className="font-extrabold text-slate-800 text-xs flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-slate-600" /> Tab Lembar Kerja yang Dikelola Otomatis:
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="bg-white p-2.5 rounded-xl border border-slate-200 text-center">
                  <p className="text-emerald-700 font-black text-xs">Data Karyawan</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Identitas & Role</p>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-slate-200 text-center">
                  <p className="text-emerald-700 font-black text-xs">Absensi Harian</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Jam & Keterlambatan</p>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-slate-200 text-center">
                  <p className="text-emerald-700 font-black text-xs">Pengajuan Cuti/Izin</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Status Approvals</p>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-slate-200 text-center">
                  <p className="text-emerald-700 font-black text-xs">Data Penggajian</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Slip & THP Bersih</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

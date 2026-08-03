import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { AttendanceRecord, User, Department, LeaveRequest } from '../types';
import { ExportButtons } from '../components/ExportButtons';
import { StatusBadge } from '../components/StatusBadge';
import { googleSignIn, getGoogleAccessToken } from '../services/googleAuth';
import {
  FileText,
  Filter,
  Calendar,
  Search,
  BarChart3,
  Send,
  Mail,
  MessageSquare,
  FileSpreadsheet,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  Share2,
  CalendarDays,
  Sparkles,
  Zap,
} from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const [reportType, setReportType] = useState<'attendance' | 'lateness' | 'leaves'>('attendance');
  const [periodPreset, setPeriodPreset] = useState<'daily' | 'weekly' | 'monthly' | 'custom'>('monthly');
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  // Filters
  const [selectedDept, setSelectedDept] = useState('Semua');
  const [startDate, setStartDate] = useState('2026-08-01');
  const [endDate, setEndDate] = useState('2026-08-31');

  // Modal Kirim Laporan state
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [sendChannel, setSendChannel] = useState<'email' | 'whatsapp' | 'sheets' | 'schedule'>('email');
  const [recipientEmail, setRecipientEmail] = useState('direksi@kopditsolidaritas.co.id');
  const [customNote, setCustomNote] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Auto Schedule settings
  const [schedules, setSchedules] = useState<any>({
    daily: { autoSend: true, recipientEmail: 'direksi@kopditsolidaritas.co.id', sendTime: '17:00' },
    weekly: { autoSend: true, recipientEmail: 'hrd@kopditsolidaritas.co.id', sendDay: 'Jumat', sendTime: '16:00' },
    monthly: { autoSend: true, recipientEmail: 'management@kopditsolidaritas.co.id', sendDate: '1', sendTime: '09:00' },
  });

  useEffect(() => {
    const load = async () => {
      try {
        const atts = await api.getAttendance();
        setAttendance(atts);
        const l = await api.getLeaves();
        setLeaves(l);
        const emps = await api.getEmployees();
        setEmployees(emps);
        const depts = await api.getDepartments();
        setDepartments(depts);

        const sched = await api.getReportSchedules();
        if (sched) setSchedules(sched);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  // Preset Date handlers
  const handleSelectPreset = (preset: 'daily' | 'weekly' | 'monthly' | 'custom') => {
    setPeriodPreset(preset);
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    if (preset === 'daily') {
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (preset === 'weekly') {
      const pastWeek = new Date();
      pastWeek.setDate(today.getDate() - 6);
      setStartDate(pastWeek.toISOString().split('T')[0]);
      setEndDate(todayStr);
    } else if (preset === 'monthly') {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      setStartDate(firstDay.toISOString().split('T')[0]);
      setEndDate(lastDay.toISOString().split('T')[0]);
    }
  };

  const filteredAttendance = attendance.filter((a) => {
    const emp = employees.find((e) => e.employeeId === a.employeeId);
    const matchesDept = selectedDept === 'Semua' || emp?.departmentId === selectedDept;
    const matchesDate = a.date >= startDate && a.date <= endDate;
    return matchesDept && matchesDate;
  });

  const latenessReports = filteredAttendance.filter((a) => (a.lateMinutes || 0) > 0);

  // Summary Metrics
  const totalLateMins = latenessReports.reduce((acc, curr) => acc + (curr.lateMinutes || 0), 0);
  const totalFines = totalLateMins * 2000;
  const totalHadir = filteredAttendance.filter((a) => a.status === 'Hadir' || a.status === 'Terlambat').length;

  const exportData =
    reportType === 'attendance'
      ? filteredAttendance.map((a) => {
          const emp = employees.find((e) => e.employeeId === a.employeeId);
          return {
            Tanggal: a.date,
            'ID Karyawan': a.employeeId,
            Nama: emp?.name || '-',
            'Jam Masuk': a.clockInTime || '-',
            'Jam Pulang': a.clockOutTime || '-',
            Status: a.status,
            'Keterlambatan (Mnt)': a.lateMinutes || 0,
            Lokasi: a.clockInAddress || '-',
          };
        })
      : reportType === 'lateness'
      ? latenessReports.map((a) => {
          const emp = employees.find((e) => e.employeeId === a.employeeId);
          return {
            Tanggal: a.date,
            'ID Karyawan': a.employeeId,
            Nama: emp?.name || '-',
            'Jam Masuk': a.clockInTime || '-',
            'Keterlambatan (Mnt)': a.lateMinutes || 0,
            Denda: `Rp ${Number((a.lateMinutes || 0) * 2000).toLocaleString('id-ID')}`,
          };
        })
      : leaves.map((l) => {
          const emp = employees.find((e) => e.employeeId === l.employeeId);
          return {
            'ID Karyawan': l.employeeId,
            Nama: emp?.name || '-',
            'Jenis Cuti': l.leaveType,
            Tanggal: `${l.startDate} s/d ${l.endDate}`,
            Total: `${l.totalDays} Hari`,
            Status: l.status,
          };
        });

  // Formatted summary text for Email & WA
  const generateSummaryText = () => {
    const periodName =
      periodPreset === 'daily'
        ? `Harian (${startDate})`
        : periodPreset === 'weekly'
        ? `Mingguan (${startDate} s/d ${endDate})`
        : periodPreset === 'monthly'
        ? `Bulanan (${startDate} s/d ${endDate})`
        : `Periode (${startDate} s/d ${endDate})`;

    return `*REKAP LAPORAN ${reportType.toUpperCase()} HR (${periodName})*
KSP Solidaritas

📊 *Ringkasan Statistics:*
• Total Kehadiran Record: ${filteredAttendance.length}
• Total Hadir: ${totalHadir}
• Total Terlambat: ${latenessReports.length} transaksi (${totalLateMins} Menit)
• Total Estimasi Denda: Rp ${totalFines.toLocaleString('id-ID')}
• Total Pengajuan Cuti/Izin: ${leaves.length} pengajuan

${customNote ? `💬 *Catatan dari HR:* ${customNote}\n\n` : ''}Laporan disusun otomatis oleh Sistem Manajemen HR KSP Solidaritas.`;
  };

  const handleSendEmail = async () => {
    if (!recipientEmail) return alert('Masukkan email penerima!');
    setIsLoading(true);
    setFeedback(null);
    try {
      const res = await api.sendReportEmail({
        recipientEmail,
        periodType: periodPreset,
        reportTitle: `Laporan ${reportType.toUpperCase()} (${startDate} s/d ${endDate})`,
        totalRecords: exportData.length,
        summaryText: generateSummaryText(),
      });
      if (res.success) {
        setFeedback({ type: 'success', message: res.message });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Gagal mengirim email.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendWA = () => {
    const text = encodeURIComponent(generateSummaryText());
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const handleSyncSheets = async () => {
    setIsLoading(true);
    setFeedback(null);
    try {
      let token = getGoogleAccessToken();
      if (!token) {
        const result = await googleSignIn();
        token = result?.accessToken || null;
      }
      if (!token) throw new Error('Otorisasi Google diperlukan.');

      const res = await api.exportToGoogleSheets(token);
      if (res.success) {
        setFeedback({ type: 'success', message: res.message });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Gagal menyinkronkan ke Google Sheets.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSchedules = async () => {
    setIsLoading(true);
    setFeedback(null);
    try {
      const res = await api.updateReportSchedules(schedules);
      if (res.success) {
        setFeedback({ type: 'success', message: res.message });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Gagal menyimpan jadwal pengiriman.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 border border-blue-400/30 rounded-full text-blue-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" /> Pusat Pengiriman & Analytics HR
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-blue-400" />
              Laporan Harian, Mingguan & Bulanan
            </h1>
            <p className="text-slate-300 text-xs md:text-sm max-w-2xl leading-relaxed">
              Kelola rekapitulasi presensi, analisis denda keterlambatan, serta kirimkan laporan berkala melalui Email, WhatsApp, dan Google Sheets.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                setIsSendModalOpen(true);
                setFeedback(null);
              }}
              className="px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl shadow-lg transition transform hover:-translate-y-0.5 text-xs md:text-sm flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Kirim Laporan Sekarang</span>
            </button>

            <ExportButtons
              filename={`laporan_${reportType}_${startDate}_${endDate}`}
              data={exportData}
              title={`Laporan ${reportType.toUpperCase()}`}
            />
          </div>
        </div>
      </div>

      {/* Metrics Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs space-y-2">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Kehadiran (Record)</div>
          <div className="text-2xl font-black text-slate-900">{filteredAttendance.length} <span className="text-xs font-semibold text-slate-500">Log</span></div>
          <p className="text-[11px] text-slate-500 font-medium">{totalHadir} Karyawan Hadir Presensi</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs space-y-2">
          <div className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">Keterlambatan</div>
          <div className="text-2xl font-black text-amber-600">{latenessReports.length} <span className="text-xs font-semibold text-amber-700">Orang</span></div>
          <p className="text-[11px] text-rose-600 font-bold">Total Denda: Rp {totalFines.toLocaleString('id-ID')}</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs space-y-2">
          <div className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">Rekap Cuti & Izin</div>
          <div className="text-2xl font-black text-blue-600">{leaves.length} <span className="text-xs font-semibold text-blue-700">Pengajuan</span></div>
          <p className="text-[11px] text-slate-500 font-medium">Izin Resmi Terdaftar</p>
        </div>
      </div>

      {/* Preset Period & Type Selection Toolbar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          {/* Preset Buttons */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
              1. Pilih Rentang Periode Laporan:
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleSelectPreset('daily')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  periodPreset === 'daily'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Clock className="w-3.5 h-3.5" /> Laporan Harian (Hari Ini)
              </button>
              <button
                onClick={() => handleSelectPreset('weekly')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  periodPreset === 'weekly'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" /> Laporan Mingguan (7 Hari)
              </button>
              <button
                onClick={() => handleSelectPreset('monthly')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  periodPreset === 'monthly'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" /> Laporan Bulanan (Bulan Ini)
              </button>
              <button
                onClick={() => handleSelectPreset('custom')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  periodPreset === 'custom'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Filter className="w-3.5 h-3.5" /> Custom Date Range
              </button>
            </div>
          </div>

          {/* Report Type Tabs */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
              2. Kategori Laporan:
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setReportType('attendance')}
                className={`px-3 py-2 text-xs font-extrabold rounded-xl border transition ${
                  reportType === 'attendance'
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                Kehadiran
              </button>
              <button
                onClick={() => setReportType('lateness')}
                className={`px-3 py-2 text-xs font-extrabold rounded-xl border transition ${
                  reportType === 'lateness'
                    ? 'border-amber-600 bg-amber-50 text-amber-700'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                Keterlambatan
              </button>
              <button
                onClick={() => setReportType('leaves')}
                className={`px-3 py-2 text-xs font-extrabold rounded-xl border transition ${
                  reportType === 'leaves'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                Cuti & Izin
              </button>
            </div>
          </div>
        </div>

        {/* Date & Department Filter Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Dari Tanggal:</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPeriodPreset('custom');
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Sampai Tanggal:</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPeriodPreset('custom');
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Filter Departemen:</label>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            >
              <option value="Semua">Semua Departemen</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Report Tables */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">
            Tabel Rekapitulasi: Laporan {reportType.toUpperCase()} ({startDate} s/d {endDate})
          </div>
          <span className="text-[11px] text-slate-500 font-bold">{exportData.length} Baris Data</span>
        </div>

        <div className="overflow-x-auto">
          {reportType === 'attendance' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-200 font-bold text-slate-500 uppercase text-[11px]">
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Karyawan</th>
                  <th className="py-3 px-4">Jam Masuk</th>
                  <th className="py-3 px-4">Jam Pulang</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Keterlambatan</th>
                  <th className="py-3 px-4">Alamat Absensi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAttendance.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Tidak ada data kehadiran pada periode ini.
                    </td>
                  </tr>
                ) : (
                  filteredAttendance.map((a) => {
                    const emp = employees.find((e) => e.employeeId === a.employeeId);
                    return (
                      <tr key={a.id} className="hover:bg-slate-50 transition">
                        <td className="py-3.5 px-4 font-bold text-slate-800">{a.date}</td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-800">{emp?.name || a.employeeId}</div>
                          <div className="text-[10px] text-slate-400">{a.employeeId}</div>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-700">{a.clockInTime || '-'}</td>
                        <td className="py-3.5 px-4 font-semibold text-slate-700">{a.clockOutTime || '-'}</td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={a.status} />
                        </td>
                        <td className="py-3.5 px-4 font-medium">{a.lateMinutes ? `${a.lateMinutes} mnt` : '-'}</td>
                        <td className="py-3.5 px-4 text-slate-600 text-[11px] max-w-xs truncate">
                          {a.clockInAddress || 'Kantor Pusat'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {reportType === 'lateness' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-200 font-bold text-slate-500 uppercase text-[11px]">
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Karyawan</th>
                  <th className="py-3 px-4">Jam Masuk</th>
                  <th className="py-3 px-4">Keterlambatan</th>
                  <th className="py-3 px-4">Estimasi Denda (Rp 2.000/mnt)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {latenessReports.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Tidak ada catatan keterlambatan pada periode ini.
                    </td>
                  </tr>
                ) : (
                  latenessReports.map((a) => {
                    const emp = employees.find((e) => e.employeeId === a.employeeId);
                    return (
                      <tr key={a.id} className="hover:bg-slate-50 transition">
                        <td className="py-3.5 px-4 font-bold text-slate-800">{a.date}</td>
                        <td className="py-3.5 px-4 font-bold text-slate-800">{emp?.name || a.employeeId}</td>
                        <td className="py-3.5 px-4 font-semibold text-slate-700">{a.clockInTime}</td>
                        <td className="py-3.5 px-4 font-bold text-amber-600">{a.lateMinutes} Menit</td>
                        <td className="py-3.5 px-4 font-bold text-rose-600">
                          Rp {Number((a.lateMinutes || 0) * 2000).toLocaleString('id-ID')}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {reportType === 'leaves' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-200 font-bold text-slate-500 uppercase text-[11px]">
                  <th className="py-3 px-4">Karyawan</th>
                  <th className="py-3 px-4">Jenis Cuti</th>
                  <th className="py-3 px-4">Tanggal Range</th>
                  <th className="py-3 px-4">Total Hari</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leaves.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Tidak ada data cuti/izin.
                    </td>
                  </tr>
                ) : (
                  leaves.map((l) => {
                    const emp = employees.find((e) => e.employeeId === l.employeeId);
                    return (
                      <tr key={l.id} className="hover:bg-slate-50 transition">
                        <td className="py-3.5 px-4 font-bold text-slate-800">{emp?.name || l.employeeId}</td>
                        <td className="py-3.5 px-4 font-bold text-blue-600">{l.leaveType}</td>
                        <td className="py-3.5 px-4">
                          {l.startDate} s/d {l.endDate}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-700">{l.totalDays} Hari</td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={l.status} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* MODAL KIRIM LAPORAN */}
      {isSendModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-6 shadow-2xl relative border border-slate-200">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Send className="w-5 h-5 text-blue-600" /> Kirim Laporan HR ({periodPreset.toUpperCase()})
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Periode Aktif: <span className="font-bold text-slate-800">{startDate} s/d {endDate}</span>
                </p>
              </div>
              <button
                onClick={() => setIsSendModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Feedback alert */}
            {feedback && (
              <div
                className={`p-4 rounded-2xl border text-xs font-bold flex items-center gap-3 ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}

            {/* Channel Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                onClick={() => setSendChannel('email')}
                className={`p-3 rounded-2xl border text-xs font-bold transition flex flex-col items-center gap-1.5 ${
                  sendChannel === 'email'
                    ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Mail className="w-5 h-5 text-blue-600" />
                <span>Kirim Email</span>
              </button>

              <button
                onClick={() => setSendChannel('whatsapp')}
                className={`p-3 rounded-2xl border text-xs font-bold transition flex flex-col items-center gap-1.5 ${
                  sendChannel === 'whatsapp'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <MessageSquare className="w-5 h-5 text-emerald-600" />
                <span>Kirim WhatsApp</span>
              </button>

              <button
                onClick={() => setSendChannel('sheets')}
                className={`p-3 rounded-2xl border text-xs font-bold transition flex flex-col items-center gap-1.5 ${
                  sendChannel === 'sheets'
                    ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <FileSpreadsheet className="w-5 h-5 text-teal-600" />
                <span>Sync Google Sheets</span>
              </button>

              <button
                onClick={() => setSendChannel('schedule')}
                className={`p-3 rounded-2xl border text-xs font-bold transition flex flex-col items-center gap-1.5 ${
                  sendChannel === 'schedule'
                    ? 'bg-purple-50 border-purple-500 text-purple-700 shadow-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Clock className="w-5 h-5 text-purple-600" />
                <span>Jadwal Otomatis</span>
              </button>
            </div>

            {/* CHANNEL CONTENT */}

            {/* 1. EMAIL */}
            {sendChannel === 'email' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Tujuan (Direksi / Management):
                  </label>
                  <input
                    type="email"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="Contoh: direksi@kopditsolidaritas.co.id"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Catatan Tambahan (Optional):
                  </label>
                  <textarea
                    rows={3}
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder="Tuliskan pesan singkat atau arahan HR..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border text-[11px] text-slate-600 space-y-1">
                  <p className="font-bold text-slate-800">Preview Ringkasan Email:</p>
                  <p className="font-mono whitespace-pre-line">{generateSummaryText()}</p>
                </div>

                <button
                  onClick={handleSendEmail}
                  disabled={isLoading}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-xl text-xs shadow-md transition flex items-center justify-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  {isLoading ? 'Mengirim Email...' : 'Kirim Email Sekarang'}
                </button>
              </div>
            )}

            {/* 2. WHATSAPP */}
            {sendChannel === 'whatsapp' && (
              <div className="space-y-4">
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-900 text-xs space-y-2">
                  <p className="font-bold flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-emerald-600" /> Siap Kirim ke WhatsApp Group / Kontak Management
                  </p>
                  <p className="text-emerald-800 text-[11px] leading-relaxed">
                    Sistem akan memformat ringkasan data laporan harian/mingguan/bulanan beserta total kehadiran dan denda menjadi pesan resmi.
                  </p>
                </div>

                <div className="p-4 bg-slate-900 text-slate-100 rounded-2xl font-mono text-xs whitespace-pre-line leading-relaxed max-h-48 overflow-y-auto">
                  {generateSummaryText()}
                </div>

                <button
                  onClick={handleSendWA}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl text-xs shadow-md transition flex items-center justify-center gap-2"
                >
                  <Share2 className="w-4 h-4" /> Buka WhatsApp & Kirim Pesan ↗
                </button>
              </div>
            )}

            {/* 3. GOOGLE SHEETS */}
            {sendChannel === 'sheets' && (
              <div className="space-y-4">
                <div className="p-4 bg-teal-50 rounded-2xl border border-teal-200 text-teal-900 text-xs space-y-2">
                  <p className="font-bold flex items-center gap-1.5">
                    <FileSpreadsheet className="w-4 h-4 text-teal-600" /> Sinkronisasi Live ke Google Spreadsheet Target
                  </p>
                  <p className="text-teal-800 text-[11px]">
                    Seluruh data presensi dan denda periode ini akan dikirim langsung ke sheet Google Spreadsheet KSP Solidaritas.
                  </p>
                </div>

                <button
                  onClick={handleSyncSheets}
                  disabled={isLoading}
                  className="w-full py-3 bg-teal-600 hover:bg-teal-500 text-white font-black rounded-xl text-xs shadow-md transition flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4" />
                  {isLoading ? 'Menyinkronkan...' : 'Jalankan Push Data ke Google Sheets'}
                </button>
              </div>
            )}

            {/* 4. SCHEDULE */}
            {sendChannel === 'schedule' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 font-medium">
                  Atur jadwal pengiriman laporan otomatis via email untuk setiap periode:
                </p>

                <div className="space-y-3">
                  {/* Daily Schedule */}
                  <div className="p-3 bg-slate-50 rounded-2xl border space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">Laporan Harian (Daily)</span>
                      <input
                        type="checkbox"
                        checked={schedules.daily?.autoSend ?? true}
                        onChange={(e) =>
                          setSchedules({
                            ...schedules,
                            daily: { ...schedules.daily, autoSend: e.target.checked },
                          })
                        }
                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="email"
                        value={schedules.daily?.recipientEmail || ''}
                        onChange={(e) =>
                          setSchedules({
                            ...schedules,
                            daily: { ...schedules.daily, recipientEmail: e.target.value },
                          })
                        }
                        placeholder="Email Penerima"
                        className="px-2.5 py-1.5 bg-white border rounded-xl text-xs"
                      />
                      <input
                        type="time"
                        value={schedules.daily?.sendTime || '17:00'}
                        onChange={(e) =>
                          setSchedules({
                            ...schedules,
                            daily: { ...schedules.daily, sendTime: e.target.value },
                          })
                        }
                        className="px-2.5 py-1.5 bg-white border rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  {/* Weekly Schedule */}
                  <div className="p-3 bg-slate-50 rounded-2xl border space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">Laporan Mingguan (Weekly)</span>
                      <input
                        type="checkbox"
                        checked={schedules.weekly?.autoSend ?? true}
                        onChange={(e) =>
                          setSchedules({
                            ...schedules,
                            weekly: { ...schedules.weekly, autoSend: e.target.checked },
                          })
                        }
                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="email"
                        value={schedules.weekly?.recipientEmail || ''}
                        onChange={(e) =>
                          setSchedules({
                            ...schedules,
                            weekly: { ...schedules.weekly, recipientEmail: e.target.value },
                          })
                        }
                        placeholder="Email Penerima"
                        className="px-2.5 py-1.5 bg-white border rounded-xl text-xs"
                      />
                      <select
                        value={schedules.weekly?.sendDay || 'Jumat'}
                        onChange={(e) =>
                          setSchedules({
                            ...schedules,
                            weekly: { ...schedules.weekly, sendDay: e.target.value },
                          })
                        }
                        className="px-2.5 py-1.5 bg-white border rounded-xl text-xs font-semibold"
                      >
                        <option value="Senin">Senin</option>
                        <option value="Jumat">Jumat</option>
                        <option value="Sabtu">Sabtu</option>
                      </select>
                    </div>
                  </div>

                  {/* Monthly Schedule */}
                  <div className="p-3 bg-slate-50 rounded-2xl border space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">Laporan Bulanan (Monthly)</span>
                      <input
                        type="checkbox"
                        checked={schedules.monthly?.autoSend ?? true}
                        onChange={(e) =>
                          setSchedules({
                            ...schedules,
                            monthly: { ...schedules.monthly, autoSend: e.target.checked },
                          })
                        }
                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="email"
                        value={schedules.monthly?.recipientEmail || ''}
                        onChange={(e) =>
                          setSchedules({
                            ...schedules,
                            monthly: { ...schedules.monthly, recipientEmail: e.target.value },
                          })
                        }
                        placeholder="Email Penerima"
                        className="px-2.5 py-1.5 bg-white border rounded-xl text-xs"
                      />
                      <div className="flex items-center gap-1 text-[11px]">
                        <span>Tgl 1 Tiap Bulan pkl</span>
                        <input
                          type="time"
                          value={schedules.monthly?.sendTime || '09:00'}
                          onChange={(e) =>
                            setSchedules({
                              ...schedules,
                              monthly: { ...schedules.monthly, sendTime: e.target.value },
                            })
                          }
                          className="px-2 py-1 bg-white border rounded-xl text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleSaveSchedules}
                  disabled={isLoading}
                  className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-black rounded-xl text-xs shadow-md transition flex items-center justify-center gap-2"
                >
                  <Clock className="w-4 h-4" /> Simpan Pengaturan Jadwal Otomatis
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};


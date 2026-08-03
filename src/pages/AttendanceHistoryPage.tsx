import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { AttendanceRecord } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { ExportButtons } from '../components/ExportButtons';
import { CalendarDays, Camera, MapPin, Clock, Search, Filter } from 'lucide-react';

export const AttendanceHistoryPage: React.FC = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState<AttendanceRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');

  useEffect(() => {
    const loadHistory = async () => {
      if (!user) return;
      try {
        const atts = await api.getAttendance();
        const userAtts = atts.filter((a) => a.employeeId === user.employeeId);
        setHistory(userAtts);
      } catch (err) {
        console.error(err);
      }
    };
    loadHistory();
  }, [user]);

  const filteredHistory = history.filter((item) => {
    const matchSearch =
      item.date.includes(searchTerm) ||
      (item.clockInAddress || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'Semua' || item.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const exportData = filteredHistory.map((h) => ({
    Tanggal: h.date,
    'Jam Masuk': h.clockInTime || '-',
    'Jam Pulang': h.clockOutTime || '-',
    Status: h.status,
    'Keterlambatan (Menit)': h.lateMinutes || 0,
    Lokasi: h.clockInAddress || '-',
  }));

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Riwayat Absensi Presensi</h2>
          <p className="text-xs text-slate-500 font-medium">
            Catatan historis absensi masuk, pulang, selfie verifikasi, dan koordinat GPS Anda.
          </p>
        </div>

        <ExportButtons filename={`riwayat_absensi_${user?.employeeId}`} data={exportData} title="Riwayat Absensi Karyawan" />
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-2xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Cari tanggal (YYYY-MM-DD) / lokasi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="Semua">Semua Status</option>
            <option value="Hadir">Hadir</option>
            <option value="Terlambat">Terlambat</option>
            <option value="Izin">Izin</option>
            <option value="Cuti">Cuti</option>
            <option value="Sakit">Sakit</option>
          </select>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4">Selfie</th>
                <th className="py-3 px-4">Jam Masuk</th>
                <th className="py-3 px-4">Jam Pulang</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Keterlambatan</th>
                <th className="py-3 px-4">Alamat Lokasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Tidak ada catatan riwayat absensi ditemukan.
                  </td>
                </tr>
              ) : (
                filteredHistory.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 font-bold text-slate-800">{row.date}</td>
                    <td className="py-3.5 px-4">
                      {row.clockInPhoto ? (
                        <img
                          src={row.clockInPhoto}
                          alt="Selfie"
                          className="w-9 h-9 rounded-xl object-cover border border-slate-200 shadow-2xs"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                          <Camera className="w-4 h-4" />
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {row.clockInTime || '-'}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {row.clockOutTime || '-'}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-medium">
                      {row.lateMinutes ? `${row.lateMinutes} Menit` : 'Tepat Waktu'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate text-[11px]">
                      {row.clockInAddress || 'Kantor Pusat'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

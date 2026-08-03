import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { AttendanceRecord, User, Department } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { ExportButtons } from '../components/ExportButtons';
import { Modal } from '../components/Modal';
import { Search, Filter, Calendar, Edit, Camera, MapPin, CheckCircle2 } from 'lucide-react';

export const AttendanceMonitoringPage: React.FC = () => {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  // Filter States
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState('Semua');

  // Manual Correction Modal
  const [isCorrectionOpen, setIsCorrectionOpen] = useState(false);
  const [correctEmpId, setCorrectEmpId] = useState('');
  const [correctClockIn, setCorrectClockIn] = useState('08:00:00');
  const [correctClockOut, setCorrectClockOut] = useState('17:00:00');
  const [correctStatus, setCorrectStatus] = useState('Hadir');
  const [correctReason, setCorrectReason] = useState('Sistem error / Lupa absen');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      const atts = await api.getAttendance();
      setAttendance(atts);
      const emps = await api.getEmployees();
      setEmployees(emps);
      const depts = await api.getDepartments();
      setDepartments(depts);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredAttendance = attendance.filter((a) => {
    const emp = employees.find((e) => e.employeeId === a.employeeId);
    const matchesDate = !selectedDate || a.date === selectedDate;
    const matchesSearch =
      !searchQuery ||
      (emp?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.employeeId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = deptFilter === 'Semua' || emp?.departmentId === deptFilter;
    const matchesStatus = statusFilter === 'Semua' || a.status === statusFilter;

    return matchesDate && matchesSearch && matchesDept && matchesStatus;
  });

  const handleOpenCorrection = (employeeId?: string) => {
    if (employeeId) setCorrectEmpId(employeeId);
    else if (employees.length > 0) setCorrectEmpId(employees[0].employeeId);
    setIsCorrectionOpen(true);
  };

  const handleSubmitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.manualCorrection({
        employeeId: correctEmpId,
        date: selectedDate,
        clockInTime: correctClockIn,
        clockOutTime: correctClockOut,
        status: correctStatus,
        reason: correctReason,
        adminName: user?.name || 'Administrator',
      });
      setIsCorrectionOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const exportData = filteredAttendance.map((a) => {
    const emp = employees.find((e) => e.employeeId === a.employeeId);
    return {
      'ID Karyawan': a.employeeId,
      Nama: emp?.name || '-',
      Tanggal: a.date,
      'Jam Masuk': a.clockInTime || '-',
      'Jam Pulang': a.clockOutTime || '-',
      Status: a.status,
      'Keterlambatan (menit)': a.lateMinutes || 0,
      Lokasi: a.clockInAddress || '-',
    };
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Monitoring Absensi Karyawan</h2>
          <p className="text-xs text-slate-500 font-medium">
            Pemantauan langsung daftar kehadiran, foto selfie, koordinat lokasi GPS, dan koreksi manual.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleOpenCorrection()}
            className="px-3.5 py-1.5 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 transition shadow-sm flex items-center space-x-1.5"
          >
            <Edit className="w-3.5 h-3.5" />
            <span>Koreksi Absensi Manual</span>
          </button>
          <ExportButtons filename={`monitoring_absensi_${selectedDate}`} data={exportData} title="Laporan Monitoring Absensi" />
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-slate-500 mb-1">Tanggal Absensi:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 mb-1">Cari Karyawan:</label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Nama / ID Karyawan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 mb-1">Filter Departemen:</label>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="Semua">Semua Departemen</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 mb-1">Filter Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="Semua">Semua Status</option>
            <option value="Hadir">Hadir</option>
            <option value="Terlambat">Terlambat</option>
            <option value="Dinas Luar">Dinas Luar</option>
            <option value="Izin">Izin</option>
            <option value="Cuti">Cuti</option>
          </select>
        </div>
      </div>

      {/* Monitoring Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                <th className="py-3 px-4">Karyawan</th>
                <th className="py-3 px-4">Selfie</th>
                <th className="py-3 px-4">Jam Masuk</th>
                <th className="py-3 px-4">Jam Pulang</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Keterlambatan</th>
                <th className="py-3 px-4">Lokasi Absensi</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredAttendance.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    Tidak ada data absensi ditemukan untuk kriteria filter ini.
                  </td>
                </tr>
              ) : (
                filteredAttendance.map((row) => {
                  const emp = employees.find((e) => e.employeeId === row.employeeId);
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">{emp?.name || row.employeeId}</div>
                        <div className="text-[10px] text-slate-400">{row.employeeId}</div>
                      </td>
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
                        {row.isManual && (
                          <span className="ml-1 text-[9px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-bold">
                            Koreksi
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-medium">
                        {row.lateMinutes ? `${row.lateMinutes} Menit` : 'Tepat Waktu'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate text-[11px]">
                        {row.clockInAddress || 'Kantor Pusat'}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleOpenCorrection(row.employeeId)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold rounded-lg transition"
                        >
                          Koreksi
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Correction Modal */}
      <Modal
        isOpen={isCorrectionOpen}
        onClose={() => setIsCorrectionOpen(false)}
        title="Koreksi Absensi Manual (Admin Audit)"
      >
        <form onSubmit={handleSubmitCorrection} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Pilih Karyawan:
            </label>
            <select
              value={correctEmpId}
              onChange={(e) => setCorrectEmpId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
            >
              {employees.map((e) => (
                <option key={e.id} value={e.employeeId}>
                  {e.name} ({e.employeeId})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Jam Masuk (HH:mm:ss):
              </label>
              <input
                type="text"
                value={correctClockIn}
                onChange={(e) => setCorrectClockIn(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Jam Pulang (HH:mm:ss):
              </label>
              <input
                type="text"
                value={correctClockOut}
                onChange={(e) => setCorrectClockOut(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Status Kehadiran:</label>
            <select
              value={correctStatus}
              onChange={(e) => setCorrectStatus(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            >
              <option value="Hadir">Hadir</option>
              <option value="Terlambat">Terlambat</option>
              <option value="Izin">Izin</option>
              <option value="Sakit">Sakit</option>
              <option value="Cuti">Cuti</option>
              <option value="Dinas Luar">Dinas Luar</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Alasan Koreksi Manual (Catat Audit Log):
            </label>
            <textarea
              required
              rows={2}
              value={correctReason}
              onChange={(e) => setCorrectReason(e.target.value)}
              placeholder="Contoh: Lupa absen karena gangguan koneksi / kegiatan dinas..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition"
          >
            {submitting ? 'Menyimpan...' : 'Simpan Koreksi Absensi'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

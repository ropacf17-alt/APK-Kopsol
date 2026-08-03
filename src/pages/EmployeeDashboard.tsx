import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { AttendanceRecord, Announcement, LeaveRequest } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import {
  CalendarCheck,
  Clock,
  AlertCircle,
  FileCheck2,
  Megaphone,
  Camera,
  ArrowRight,
  User,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

interface EmployeeDashboardProps {
  onNavigate: (tab: string) => void;
}

export const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [attendanceToday, setAttendanceToday] = useState<AttendanceRecord | null>(null);
  const [monthlyAttendance, setMonthlyAttendance] = useState<AttendanceRecord[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [pendingRequests, setPendingRequests] = useState<LeaveRequest[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const attList = await api.getAttendance();
        const userAtt = attList.filter((a) => a.employeeId === user.employeeId);
        const todayStr = new Date().toISOString().split('T')[0];
        const todayRec = userAtt.find((a) => a.date === todayStr);

        setAttendanceToday(todayRec || null);
        setMonthlyAttendance(userAtt);

        const anc = await api.getAnnouncements();
        setAnnouncements(anc.slice(0, 3));

        const leaves = await api.getLeaves();
        const pending = leaves.filter(
          (l) => l.employeeId === user.employeeId && l.status === 'Menunggu'
        );
        setPendingRequests(pending);
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, [user]);

  // Calculated Counters
  const presentCount = monthlyAttendance.filter((a) => a.status === 'Hadir' || a.status === 'Terlambat').length;
  const lateCount = monthlyAttendance.filter((a) => a.clockInStatus === 'Terlambat').length;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Profile Welcome Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white overflow-hidden border-2 border-blue-100 flex items-center justify-center font-bold text-xl shadow-md">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <User className="w-8 h-8 text-white" />
            )}
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-bold text-slate-800">{user?.name}</h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                {user?.employeeId}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">
              Role Karyawan • {user?.positionId || 'Staff'}
            </p>
            <div className="flex items-center space-x-3 text-xs text-slate-500 mt-2 font-medium">
              <span>Status: <strong className="text-emerald-600">Aktif</strong></span>
              <span>•</span>
              <span>Sisa Cuti: <strong className="text-blue-600">{(user?.leaveQuota || 12) - (user?.leaveUsed || 0)} Hari</strong></span>
            </div>
          </div>
        </div>

        {/* Dynamic CTA Button */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col sm:flex-row items-center gap-3">
          <div className="text-left">
            <div className="text-[11px] text-slate-400 font-bold uppercase">Status Absensi Hari Ini</div>
            <div className="text-xs font-bold text-slate-800 mt-0.5">
              {attendanceToday?.clockOutTime
                ? 'Selesai Bekerja'
                : attendanceToday?.clockInTime
                ? 'Sudah Absen Masuk'
                : 'Belum Absen Masuk'}
            </div>
          </div>

          <button
            onClick={() => onNavigate('attendance')}
            className="w-full sm:w-auto px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-2xl shadow-md shadow-blue-500/20 flex items-center justify-center space-x-2 transition active:scale-95"
          >
            <Camera className="w-4 h-4" />
            <span>
              {attendanceToday?.clockOutTime
                ? 'Lihat Detail Absensi'
                : attendanceToday?.clockInTime
                ? 'Lakukan Absen Pulang'
                : 'Lakukan Absen Masuk'}
            </span>
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase">Hadir Bulan Ini</span>
            <CalendarCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-800">{presentCount} <span className="text-xs font-normal text-slate-400">Hari</span></div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase">Terlambat</span>
            <AlertCircle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600">{lateCount} <span className="text-xs font-normal text-slate-400">Kali</span></div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase">Izin / Sakit</span>
            <Clock className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-black text-slate-800">1 <span className="text-xs font-normal text-slate-400">Hari</span></div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase">Sisa Cuti Tahunan</span>
            <FileCheck2 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-blue-600">{(user?.leaveQuota || 12) - (user?.leaveUsed || 0)} <span className="text-xs font-normal text-slate-400">Hari</span></div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1 col-span-2 md:col-span-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase">Proses Pengajuan</span>
            <TrendingUp className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-slate-800">{pendingRequests.length} <span className="text-xs font-normal text-slate-400">Berkas</span></div>
        </div>
      </div>

      {/* Two Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Requests Widget */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <FileCheck2 className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-bold text-slate-800">Pengajuan Dalam Proses</span>
            </div>
            <button
              onClick={() => onNavigate('requests')}
              className="text-xs text-blue-600 font-bold hover:underline flex items-center space-x-1"
            >
              <span>Ajukan Baru</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {pendingRequests.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                Tidak ada pengajuan yang sedang menunggu persetujuan.
              </div>
            ) : (
              pendingRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-800">{req.leaveType}</div>
                    <div className="text-slate-500 mt-0.5">
                      {req.startDate} s/d {req.endDate} ({req.totalDays} hari)
                    </div>
                  </div>
                  <StatusBadge status={req.status} />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Announcements Widget */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <Megaphone className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-bold text-slate-800">Pengumuman Terbaru</span>
            </div>
            <button
              onClick={() => onNavigate('announcements')}
              className="text-xs text-blue-600 font-bold hover:underline flex items-center space-x-1"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {announcements.map((anc) => (
              <div key={anc.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                    {anc.category}
                  </span>
                  <span className="text-[10px] text-slate-400">{anc.createdAt}</span>
                </div>
                <div className="text-xs font-bold text-slate-800">{anc.title}</div>
                <p className="text-xs text-slate-600 line-clamp-2">{anc.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

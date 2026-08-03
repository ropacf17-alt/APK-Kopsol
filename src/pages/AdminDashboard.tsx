import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { User, AttendanceRecord, LeaveRequest, Department } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  Briefcase,
  FileText,
  Building,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Calendar,
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigate: (tab: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const [employees, setEmployees] = useState<User[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [pendingLeaves, setPendingLeaves] = useState<LeaveRequest[]>([]);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const emps = await api.getEmployees();
        setEmployees(emps);

        const atts = await api.getAttendance();
        setAttendance(atts);

        const depts = await api.getDepartments();
        setDepartments(depts);

        const leaves = await api.getLeaves();
        setPendingLeaves(leaves.filter((l) => l.status === 'Menunggu'));
      } catch (err) {
        console.error(err);
      }
    };

    loadDashboardData();
  }, []);

  const totalEmployees = employees.length;
  const todayStr = new Date().toISOString().split('T')[0];
  const todayAtt = attendance.filter((a) => a.date === todayStr);

  const presentToday = todayAtt.filter((a) => a.status === 'Hadir' || a.status === 'Terlambat').length;
  const lateToday = todayAtt.filter((a) => a.clockInStatus === 'Terlambat').length;
  const leaveToday = todayAtt.filter((a) => a.status === 'Cuti' || a.status === 'Izin' || a.status === 'Sakit').length;
  const absentToday = Math.max(0, totalEmployees - presentToday - leaveToday);

  const attendanceRate = totalEmployees > 0 ? Math.round((presentToday / totalEmployees) * 100) : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Title & Real-time Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Dashboard Administrasi & HR</h2>
          <p className="text-xs text-slate-500 font-medium">
            Pemantauan aktivitas karyawan real-time, statistik kehadiran, dan persetujuan berkas.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-bold text-slate-700">Real-Time Sync Active</span>
        </div>
      </div>

      {/* Main KPI Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-slate-400">Total Karyawan</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-800">{totalEmployees}</div>
          <div className="text-[11px] text-slate-500 font-medium">Terdaftar dalam sistem</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-slate-400">Hadir Hari Ini</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-600">{presentToday}</div>
          <div className="text-[11px] text-emerald-700 font-semibold">{attendanceRate}% Kehadiran</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-slate-400">Terlambat</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-600">{lateToday}</div>
          <div className="text-[11px] text-amber-700 font-medium">Toleransi 15 menit</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-slate-400">Belum Absen</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
              <UserX className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-rose-600">{absentToday}</div>
          <div className="text-[11px] text-slate-500 font-medium">Atau shift mendatang</div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Live Table Feed (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-bold text-slate-800">
                Log Presensi Kehadiran Hari Ini ({todayStr})
              </span>
            </div>
            <button
              onClick={() => onNavigate('monitoring')}
              className="text-xs text-blue-600 font-bold hover:underline flex items-center space-x-1"
            >
              <span>Monitoring Lengkap</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase">
                  <th className="py-2.5 px-3">Karyawan</th>
                  <th className="py-2.5 px-3">Jam Masuk</th>
                  <th className="py-2.5 px-3">Jam Pulang</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Lokasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-xs">
                {todayAtt.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Belum ada data absensi tercatat hari ini.
                    </td>
                  </tr>
                ) : (
                  todayAtt.map((att) => {
                    const emp = employees.find((e) => e.employeeId === att.employeeId);
                    return (
                      <tr key={att.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3 px-3">
                          <div className="font-bold text-slate-800">{emp?.name || att.employeeId}</div>
                          <div className="text-[10px] text-slate-400">{att.employeeId}</div>
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-700">
                          {att.clockInTime || '-'}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-700">
                          {att.clockOutTime || '-'}
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge status={att.status} />
                        </td>
                        <td className="py-3 px-3 text-slate-600 text-[11px] max-w-[150px] truncate">
                          {att.clockInAddress || 'Kantor Pusat'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pending Approvals & Department Distribution (1 col) */}
        <div className="space-y-6">
          {/* Pending Approvals */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-sm font-bold text-slate-800">Butuh Persetujuan ({pendingLeaves.length})</span>
              <button
                onClick={() => onNavigate('approvals')}
                className="text-xs text-blue-600 font-bold hover:underline"
              >
                Proses
              </button>
            </div>

            <div className="space-y-3">
              {pendingLeaves.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  Tidak ada pengajuan menumpuk.
                </div>
              ) : (
                pendingLeaves.slice(0, 3).map((req) => {
                  const emp = employees.find((e) => e.employeeId === req.employeeId);
                  return (
                    <div
                      key={req.id}
                      className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between font-bold text-slate-800">
                        <span>{emp?.name || req.employeeId}</span>
                        <StatusBadge status={req.status} />
                      </div>
                      <div className="text-slate-500">{req.leaveType} • {req.totalDays} hari</div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Quick Department Distribution */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-3">
            <span className="text-sm font-bold text-slate-800 block pb-2 border-b border-slate-100">
              Sebaran Karyawan Per Departemen
            </span>

            <div className="space-y-2">
              {departments.map((dept) => {
                const count = employees.filter((e) => e.departmentId === dept.id).length;
                const pct = totalEmployees > 0 ? Math.round((count / totalEmployees) * 100) : 0;
                return (
                  <div key={dept.id} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>{dept.name}</span>
                      <span>{count} orang ({pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-600 h-full rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

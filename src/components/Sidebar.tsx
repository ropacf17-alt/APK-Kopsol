import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Camera,
  CalendarDays,
  FileCheck2,
  Users,
  Building,
  MapPin,
  Clock,
  Banknote,
  FolderKanban,
  Megaphone,
  BarChart3,
  ShieldAlert,
  Settings,
  User,
  MonitorCheck,
  FileSpreadsheet,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { user } = useAuth();
  const role = user?.role || 'KARYAWAN';

  const isSuperAdmin = role === 'SUPER_ADMIN';
  const isHR = role === 'HR' || isSuperAdmin;
  const isManager = role === 'MANAGER' || isHR;

  const menuSections = [
    {
      title: 'UTAMA',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'attendance', label: 'Absensi GPS & Selfie', icon: Camera },
        { id: 'history', label: 'Riwayat Absensi', icon: CalendarDays },
      ],
    },
    {
      title: 'PENGAJUAN & APPROVAL',
      items: [
        { id: 'requests', label: 'Pengajuan Saya', icon: FileCheck2 },
        ...(isManager ? [{ id: 'approvals', label: 'Persetujuan (Approvals)', icon: MonitorCheck }] : []),
      ],
    },
    ...(isManager
      ? [
          {
            title: 'MONITORING & TIM',
            items: [
              { id: 'monitoring', label: 'Monitoring Absensi', icon: MonitorCheck },
            ],
          },
        ]
      : []),
    ...(isHR
      ? [
          {
            title: 'ADMINISTRASI HR',
            items: [
              { id: 'employees', label: 'Data Karyawan', icon: Users },
              { id: 'departments', label: 'Departemen & Jabatan', icon: Building },
              { id: 'locations-shifts', label: 'Lokasi & Shift Kerja', icon: MapPin },
              { id: 'schedules', label: 'Jadwal Kerja', icon: Clock },
            ],
          },
        ]
      : []),
    {
      title: 'DOKUMEN & KEUANGAN',
      items: [
        { id: 'payroll', label: 'Payroll & Slip Gaji', icon: Banknote },
        { id: 'documents', label: 'Dokumen Karyawan', icon: FolderKanban },
        { id: 'announcements', label: 'Pengumuman', icon: Megaphone },
      ],
    },
    {
      title: 'LAPORAN & SISTEM',
      items: [
        { id: 'reports', label: 'Laporan Rekap', icon: BarChart3 },
        ...(isHR ? [{ id: 'google-sheets', label: 'Google Sheets Live Sync', icon: FileSpreadsheet }] : []),
        ...(isSuperAdmin
          ? [
              { id: 'audit-logs', label: 'Audit Log System', icon: ShieldAlert },
              { id: 'settings', label: 'Pengaturan & Backup', icon: Settings },
            ]
          : []),
        { id: 'profile', label: 'Profil Saya', icon: User },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col flex-shrink-0 min-h-[calc(100vh-4rem)] hidden md:flex border-r border-slate-800">
      {/* Sidebar Logo Header */}
      <div className="p-4 border-b border-slate-800/80 flex items-center space-x-3 bg-slate-950/40">
        <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shadow-md flex-shrink-0">
          <img
            src="https://lh3.googleusercontent.com/d/1vfWOh7gUpO4mM28e04bOlp82WpsYqHCa"
            alt="Logo KSP Kopdit Solidaritas"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>
        <div className="overflow-hidden">
          <h1 className="text-xs font-black text-white truncate leading-tight tracking-tight">
            KSP KOPDIT SOLIDARITAS
          </h1>
          <p className="text-[10px] font-bold text-blue-400 truncate">
            Sta. Maria Assumpta
          </p>
        </div>
      </div>

      <div className="p-4 flex-1 space-y-6 overflow-y-auto">
        {menuSections.map((section, idx) => (
          <div key={idx} className="space-y-1">
            <h2 className="px-3 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              {section.title}
            </h2>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30 font-bold'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-800 text-[11px] text-slate-500 text-center">
        v2.5.0 • Web Employee System
      </div>
    </aside>
  );
};

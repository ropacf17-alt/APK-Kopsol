import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Camera,
  FileCheck2,
  Megaphone,
  Menu,
  X,
  Users,
  Building,
  MapPin,
  Clock,
  Banknote,
  FolderKanban,
  BarChart3,
  ShieldAlert,
  Settings,
  User,
  MonitorCheck,
  CalendarDays,
} from 'lucide-react';

interface MobileNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ activeTab, setActiveTab }) => {
  const { user } = useAuth();
  const role = user?.role || 'KARYAWAN';
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isSuperAdmin = role === 'SUPER_ADMIN';
  const isHR = role === 'HR' || isSuperAdmin;
  const isManager = role === 'MANAGER' || isHR;

  const handleSelect = (tab: string) => {
    setActiveTab(tab);
    setIsMenuOpen(false);
  };

  const allNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'attendance', label: 'Absensi GPS', icon: Camera },
    { id: 'history', label: 'Riwayat Absensi', icon: CalendarDays },
    { id: 'requests', label: 'Pengajuan Saya', icon: FileCheck2 },
    ...(isManager ? [{ id: 'approvals', label: 'Persetujuan (Approvals)', icon: MonitorCheck }] : []),
    ...(isManager ? [{ id: 'monitoring', label: 'Monitoring Absensi', icon: MonitorCheck }] : []),
    ...(isHR
      ? [
          { id: 'employees', label: 'Data Karyawan', icon: Users },
          { id: 'departments', label: 'Departemen', icon: Building },
          { id: 'locations-shifts', label: 'Lokasi & Shift', icon: MapPin },
          { id: 'schedules', label: 'Jadwal Kerja', icon: Clock },
        ]
      : []),
    { id: 'payroll', label: 'Payroll & Slip Gaji', icon: Banknote },
    { id: 'documents', label: 'Dokumen', icon: FolderKanban },
    { id: 'announcements', label: 'Pengumuman', icon: Megaphone },
    { id: 'reports', label: 'Laporan', icon: BarChart3 },
    ...(isSuperAdmin
      ? [
          { id: 'audit-logs', label: 'Audit Log', icon: ShieldAlert },
          { id: 'settings', label: 'Pengaturan & Backup', icon: Settings },
        ]
      : []),
    { id: 'profile', label: 'Profil Saya', icon: User },
  ];

  return (
    <>
      {/* Bottom Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900 border-t border-slate-800 px-2 py-1.5 flex items-center justify-around text-slate-400">
        <button
          onClick={() => handleSelect('dashboard')}
          className={`flex flex-col items-center py-1 px-3 rounded-xl ${
            activeTab === 'dashboard' ? 'text-blue-400 font-bold' : ''
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Beranda</span>
        </button>

        <button
          onClick={() => handleSelect('attendance')}
          className="flex flex-col items-center justify-center -mt-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white w-12 h-12 rounded-full shadow-lg border-2 border-slate-900 active:scale-95 transition"
        >
          <Camera className="w-6 h-6" />
        </button>

        <button
          onClick={() => handleSelect('requests')}
          className={`flex flex-col items-center py-1 px-3 rounded-xl ${
            activeTab === 'requests' ? 'text-blue-400 font-bold' : ''
          }`}
        >
          <FileCheck2 className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Izin/Cuti</span>
        </button>

        <button
          onClick={() => setIsMenuOpen(true)}
          className="flex flex-col items-center py-1 px-3 rounded-xl text-slate-400"
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Menu</span>
        </button>
      </nav>

      {/* Full Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex flex-col justify-end">
          <div className="bg-slate-900 text-white rounded-t-3xl max-h-[85vh] flex flex-col p-5 overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-sm font-bold text-slate-200">Menu Navigasi Aplikasi</span>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 py-4 overflow-y-auto">
              {allNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item.id)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl text-center border text-xs transition ${
                      isActive
                        ? 'bg-blue-600 border-blue-500 text-white font-bold shadow'
                        : 'bg-slate-800/80 border-slate-700/60 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <Icon className="w-5 h-5 mb-1 text-slate-200" />
                    <span className="line-clamp-2 text-[11px]">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

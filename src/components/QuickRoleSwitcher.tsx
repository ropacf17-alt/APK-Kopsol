import React from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { ShieldCheck, UserCheck, Users, Briefcase } from 'lucide-react';

export const QuickRoleSwitcher: React.FC = () => {
  const { user, switchRole } = useAuth();

  const roles: { role: UserRole; label: string; icon: React.ReactNode; color: string }[] = [
    { role: 'SUPER_ADMIN', label: 'Super Admin', icon: <ShieldCheck className="w-3.5 h-3.5" />, color: 'bg-purple-600' },
    { role: 'HR', label: 'HR / Admin', icon: <Users className="w-3.5 h-3.5" />, color: 'bg-blue-600' },
    { role: 'MANAGER', label: 'Atasan / Manager', icon: <Briefcase className="w-3.5 h-3.5" />, color: 'bg-indigo-600' },
    { role: 'KARYAWAN', label: 'Karyawan', icon: <UserCheck className="w-3.5 h-3.5" />, color: 'bg-emerald-600' },
  ];

  return (
    <div className="bg-slate-900 text-white px-3 py-1.5 text-xs flex flex-wrap items-center justify-between gap-2 shadow-sm border-b border-slate-800">
      <div className="flex items-center space-x-2">
        <span className="bg-amber-500/20 text-amber-300 font-semibold px-2 py-0.5 rounded border border-amber-500/30">
          DEMO MULTI-ROLE
        </span>
        <span className="hidden sm:inline text-slate-300">Ganti Hak Akses Uji Coba:</span>
      </div>

      <div className="flex items-center space-x-1.5 overflow-x-auto">
        {roles.map((item) => {
          const isActive = user?.role === item.role;
          return (
            <button
              key={item.role}
              onClick={() => switchRole(item.role)}
              className={`flex items-center space-x-1 px-2.5 py-1 rounded transition-all font-medium ${
                isActive
                  ? `${item.color} text-white ring-2 ring-white/30 shadow`
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

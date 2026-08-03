import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { AppNotification } from '../types';
import { Bell, Clock, LogOut, CheckCheck, Building2, User as UserIcon } from 'lucide-react';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const [time, setTime] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotifPopover, setShowNotifPopover] = useState<boolean>(false);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
      setDate(
        now.toLocaleDateString('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      );
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifs = async () => {
    if (!user) return;
    try {
      const list = await api.getNotifications(user.id);
      setNotifications(list);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotifs();
    const timer = setInterval(fetchNotifs, 10000);
    return () => clearInterval(timer);
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllRead = async () => {
    if (!user) return;
    try {
      await api.markAllNotificationsRead(user.id);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-2xs">
      <div className="px-4 lg:px-6 h-16 flex items-center justify-between">
        {/* Company Title / Live Clock */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-white p-1 border border-slate-200/80 shadow-xs flex items-center justify-center flex-shrink-0">
            <img
              src="https://lh3.googleusercontent.com/d/1vfWOh7gUpO4mM28e04bOlp82WpsYqHCa"
              alt="Logo KSP Kopdit Solidaritas"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h1 className="text-xs sm:text-sm font-black text-slate-800 leading-tight">
              KSP KOPDIT SOLIDARITAS
            </h1>
            <p className="text-[10px] font-bold text-blue-700 leading-tight">
              Sta. Maria Assumpta
            </p>
            <div className="flex items-center space-x-2 text-[11px] text-slate-500 font-medium mt-0.5">
              <span>{date}</span>
              <span>•</span>
              <span className="flex items-center text-blue-600 font-semibold">
                <Clock className="w-3 h-3 mr-1 inline" />
                {time} WIB
              </span>
            </div>
          </div>
        </div>

        {/* User Menu & Notifications */}
        <div className="flex items-center space-x-3">
          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifPopover(!showNotifPopover)}
              className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition"
              title="Notifikasi"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifPopover && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 overflow-hidden">
                <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Notifikasi ({unreadCount} baru)
                  </span>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="text-[11px] text-blue-600 hover:underline flex items-center font-medium"
                    >
                      <CheckCheck className="w-3 h-3 mr-1" />
                      Tandai dibaca
                    </button>
                  )}
                </div>

                <div className="max-h-64 overflow-y-auto divide-y divide-slate-50">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400">
                      Belum ada notifikasi
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={`p-3 text-xs transition ${
                          notif.isRead ? 'bg-white' : 'bg-blue-50/50 font-medium'
                        }`}
                      >
                        <div className="font-semibold text-slate-800">{notif.title}</div>
                        <div className="text-slate-600 mt-0.5 line-clamp-2">{notif.message}</div>
                        <div className="text-[10px] text-slate-400 mt-1">{notif.createdAt}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Info */}
          <div className="flex items-center space-x-2.5 pl-3 border-l border-slate-200">
            <div className="w-9 h-9 rounded-full bg-slate-200 border border-slate-300 overflow-hidden flex items-center justify-center text-slate-600 font-bold">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <UserIcon className="w-5 h-5 text-slate-500" />
              )}
            </div>
            <div className="hidden md:block text-left">
              <div className="text-xs font-bold text-slate-800">{user?.name}</div>
              <div className="text-[11px] font-medium text-slate-500">
                {user?.role === 'SUPER_ADMIN'
                  ? 'Super Admin'
                  : user?.role === 'HR'
                  ? 'HR Admin'
                  : user?.role === 'MANAGER'
                  ? 'Manager'
                  : 'Karyawan'}{' '}
                ({user?.employeeId})
              </div>
            </div>

            <button
              onClick={logout}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
              title="Keluar / Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

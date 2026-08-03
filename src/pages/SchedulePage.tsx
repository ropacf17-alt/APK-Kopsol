import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { AttendanceRecord, Shift } from '../types';
import { CalendarDays, Clock, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';

export const SchedulePage: React.FC = () => {
  const { user } = useAuth();
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        const s = await api.getShifts();
        setShifts(s);
        const atts = await api.getAttendance();
        setAttendance(atts.filter((a) => a.employeeId === user.employeeId));
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, [user]);

  // Calendar Days Calculation
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay(); // 0 = Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const prevMonth = () => setCurrentMonth(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(year, month + 1, 1));

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Jadwal Kerja & Kalender Presensi</h2>
          <p className="text-xs text-slate-500 font-medium">
            Kalender terintegrasi shift kerja, status kehadiran, hari libur nasional, dan pengajuan cuti.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-white px-3 py-1.5 rounded-2xl border border-slate-200 shadow-2xs">
          <button onClick={prevMonth} className="p-1 hover:bg-slate-100 rounded-lg text-slate-600">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold text-slate-800 min-w-[120px] text-center">
            {currentMonth.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
          </span>
          <button onClick={nextMonth} className="p-1 hover:bg-slate-100 rounded-lg text-slate-600">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Legend Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-2xs flex flex-wrap items-center gap-4 text-xs font-medium">
        <div className="flex items-center space-x-1.5">
          <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
          <span>Hadir / Tepat Waktu</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>
          <span>Terlambat</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-3 h-3 rounded-full bg-sky-500 inline-block"></span>
          <span>Cuti / Izin</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-3 h-3 rounded-full bg-rose-500 inline-block"></span>
          <span>Libur Akhir Pekan</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs p-6 overflow-hidden">
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 uppercase mb-3">
          <div>Min</div>
          <div>Sen</div>
          <div>Sel</div>
          <div>Rab</div>
          <div>Kam</div>
          <div>Jum</div>
          <div>Sab</div>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {/* Empty padding for start of month */}
          {Array.from({ length: firstDay }).map((_, idx) => (
            <div key={`empty-${idx}`} className="h-20 bg-slate-50/50 rounded-2xl"></div>
          ))}

          {/* Actual Month Days */}
          {daysArray.map((day) => {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const att = attendance.find((a) => a.date === dateStr);
            const dateObj = new Date(year, month, day);
            const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;

            let bgStyle = 'bg-slate-50 text-slate-800 border-slate-200';
            if (att) {
              if (att.status === 'Hadir') bgStyle = 'bg-emerald-50 border-emerald-300 text-emerald-900';
              else if (att.status === 'Terlambat') bgStyle = 'bg-amber-50 border-amber-300 text-amber-900';
              else if (att.status === 'Cuti' || att.status === 'Izin') bgStyle = 'bg-sky-50 border-sky-300 text-sky-900';
            } else if (isWeekend) {
              bgStyle = 'bg-rose-50/50 border-rose-200 text-rose-800';
            }

            return (
              <div
                key={day}
                className={`h-20 p-2 border rounded-2xl flex flex-col justify-between text-xs font-bold transition shadow-2xs ${bgStyle}`}
              >
                <div className="flex justify-between items-center">
                  <span>{day}</span>
                  {isWeekend && <span className="text-[9px] text-rose-600 uppercase font-black">Libur</span>}
                </div>

                <div className="text-[10px] font-normal truncate">
                  {att ? (
                    <span className="font-bold">{att.clockInTime ? `Masuk: ${att.clockInTime}` : att.status}</span>
                  ) : isWeekend ? (
                    'Akhir Pekan'
                  ) : (
                    <span className="text-slate-400">Shift Pagi (08:00 - 17:00)</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

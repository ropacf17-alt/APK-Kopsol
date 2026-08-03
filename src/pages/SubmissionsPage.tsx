import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  LeaveRequest,
  PermissionRequest,
  SickRequest,
  BusinessTripRequest,
  OvertimeRequest,
} from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import {
  FileCheck2,
  Plus,
  Calendar,
  Clock,
  Briefcase,
  FileText,
  AlertCircle,
  Paperclip,
  CheckCircle2,
} from 'lucide-react';

export const SubmissionsPage: React.FC = () => {
  const { user } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState<'cuti' | 'izin' | 'sakit' | 'dinas' | 'lembur'>('cuti');

  // Request Lists
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [permissions, setPermissions] = useState<PermissionRequest[]>([]);
  const [sicks, setSicks] = useState<SickRequest[]>([]);
  const [trips, setTrips] = useState<BusinessTripRequest[]>([]);
  const [overtimes, setOvertimes] = useState<OvertimeRequest[]>([]);

  // Modal Open State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Forms
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [reason, setReason] = useState('');
  const [leaveType, setLeaveType] = useState<'Cuti Tahunan' | 'Cuti Melahirkan' | 'Cuti Menikah' | 'Cuti Alasan Penting'>('Cuti Tahunan');
  const [permType, setPermType] = useState<'Keperluan Keluarga' | 'Urusan Pribadi' | 'Izin Terlambat' | 'Izin Pulang Cepat' | 'Urusan Kantor' | 'Lainnya'>('Keperluan Keluarga');
  const [diagnosis, setDiagnosis] = useState('');
  const [tripLocation, setTripLocation] = useState('');
  const [tripPurpose, setTripPurpose] = useState('');
  const [otStartTime, setOtStartTime] = useState('17:00');
  const [otEndTime, setOtEndTime] = useState('20:00');
  const [otTask, setOtTask] = useState('');

  const loadData = async () => {
    if (!user) return;
    try {
      const l = await api.getLeaves();
      setLeaves(l.filter((x) => x.employeeId === user.employeeId));

      const p = await api.getPermissions();
      setPermissions(p.filter((x) => x.employeeId === user.employeeId));

      const s = await api.getSicks();
      setSicks(s.filter((x) => x.employeeId === user.employeeId));

      const t = await api.getTrips();
      setTrips(t.filter((x) => x.employeeId === user.employeeId));

      const o = await api.getOvertimes();
      setOvertimes(o.filter((x) => x.employeeId === user.employeeId));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const calculateDays = (start: string, end: string) => {
    const d1 = new Date(start);
    const d2 = new Date(end);
    const diff = Math.max(0, d2.getTime() - d1.getTime());
    return Math.floor(diff / (1000 * 3600 * 24)) + 1;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);

    try {
      if (activeSubTab === 'cuti') {
        const days = calculateDays(startDate, endDate);
        await api.createLeave({
          employeeId: user.employeeId,
          leaveType,
          startDate,
          endDate,
          totalDays: days,
          reason,
        });
      } else if (activeSubTab === 'izin') {
        await api.createPermission({
          employeeId: user.employeeId,
          permissionType: permType,
          startDate,
          endDate,
          reason,
        });
      } else if (activeSubTab === 'sakit') {
        await api.createSick({
          employeeId: user.employeeId,
          startDate,
          endDate,
          diagnosis,
          reason,
        });
      } else if (activeSubTab === 'dinas') {
        await api.createTrip({
          employeeId: user.employeeId,
          title: `Dinas Luar - ${tripLocation}`,
          location: tripLocation,
          startDate,
          endDate,
          purpose: tripPurpose,
        });
      } else if (activeSubTab === 'lembur') {
        await api.createOvertime({
          employeeId: user.employeeId,
          date: startDate,
          startTime: otStartTime,
          endTime: otEndTime,
          durationHours: 3,
          reason,
          taskDescription: otTask,
        });
      }

      setIsModalOpen(false);
      setReason('');
      setTripLocation('');
      setTripPurpose('');
      setOtTask('');
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const leaveQuota = user?.leaveQuota || 12;
  const leaveUsed = user?.leaveUsed || 0;
  const leaveRemaining = Math.max(0, leaveQuota - leaveUsed);

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Banner Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Pusat Pengajuan Online</h2>
          <p className="text-xs text-slate-500 font-medium">
            Pengajuan Cuti, Izin, Sakit, Dinas Luar, dan Lembur dengan alur persetujuan otomatis.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-2xl shadow-md shadow-blue-500/20 flex items-center justify-center space-x-1.5 transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Pengajuan Baru</span>
        </button>
      </div>

      {/* Cuti Quota Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-blue-50/70 border border-blue-200 rounded-3xl p-5 text-blue-900">
          <div className="text-[11px] font-bold uppercase text-blue-600">Hak Cuti Tahunan</div>
          <div className="text-2xl font-black mt-1">{leaveQuota} <span className="text-xs font-normal">Hari</span></div>
        </div>
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-3xl p-5 text-emerald-900">
          <div className="text-[11px] font-bold uppercase text-emerald-600">Sisa Cuti Tersisa</div>
          <div className="text-2xl font-black mt-1">{leaveRemaining} <span className="text-xs font-normal">Hari</span></div>
        </div>
        <div className="bg-amber-50/70 border border-amber-200 rounded-3xl p-5 text-amber-900">
          <div className="text-[11px] font-bold uppercase text-amber-600">Cuti Telah Terpakai</div>
          <div className="text-2xl font-black mt-1">{leaveUsed} <span className="text-xs font-normal">Hari</span></div>
        </div>
      </div>

      {/* Category Sub-Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto space-x-1">
        {[
          { id: 'cuti', label: `Cuti Online (${leaves.length})` },
          { id: 'izin', label: `Izin Online (${permissions.length})` },
          { id: 'sakit', label: `Izin Sakit (${sicks.length})` },
          { id: 'dinas', label: `Dinas Luar (${trips.length})` },
          { id: 'lembur', label: `Lembur (${overtimes.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`px-4 py-3 text-xs font-bold whitespace-nowrap border-b-2 transition ${
              activeSubTab === tab.id
                ? 'border-blue-600 text-blue-600 bg-blue-50/40'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content Tables */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        {activeSubTab === 'cuti' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase text-[11px]">
                  <th className="py-3 px-4">Jenis Cuti</th>
                  <th className="py-3 px-4">Tanggal Tanggal</th>
                  <th className="py-3 px-4">Durasi</th>
                  <th className="py-3 px-4">Alasan / Keterangan</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Approver</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leaves.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">Belum ada pengajuan cuti.</td>
                  </tr>
                ) : (
                  leaves.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4 font-bold text-slate-800">{l.leaveType}</td>
                      <td className="py-3 px-4">{l.startDate} s/d {l.endDate}</td>
                      <td className="py-3 px-4 font-semibold text-blue-600">{l.totalDays} Hari</td>
                      <td className="py-3 px-4 max-w-xs truncate">{l.reason}</td>
                      <td className="py-3 px-4"><StatusBadge status={l.status} /></td>
                      <td className="py-3 px-4 font-medium text-slate-600">{l.approverName || 'Atasan Direct'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeSubTab === 'izin' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase text-[11px]">
                  <th className="py-3 px-4">Jenis Izin</th>
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Alasan</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {permissions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">Belum ada pengajuan izin.</td>
                  </tr>
                ) : (
                  permissions.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4 font-bold text-slate-800">{p.permissionType}</td>
                      <td className="py-3 px-4">{p.startDate} s/d {p.endDate}</td>
                      <td className="py-3 px-4">{p.reason}</td>
                      <td className="py-3 px-4"><StatusBadge status={p.status} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeSubTab === 'sakit' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase text-[11px]">
                  <th className="py-3 px-4">Tanggal Sakit</th>
                  <th className="py-3 px-4">Diagnosis Dokter</th>
                  <th className="py-3 px-4">Surat Dokter</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sicks.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">Belum ada pengajuan izin sakit.</td>
                  </tr>
                ) : (
                  sicks.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4 font-bold text-slate-800">{s.startDate} s/d {s.endDate}</td>
                      <td className="py-3 px-4">{s.diagnosis || s.reason}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center text-blue-600 font-semibold hover:underline cursor-pointer">
                          <Paperclip className="w-3.5 h-3.5 mr-1" /> View Surat Dokter
                        </span>
                      </td>
                      <td className="py-3 px-4"><StatusBadge status={s.status} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeSubTab === 'dinas' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase text-[11px]">
                  <th className="py-3 px-4">Lokasi Dinas</th>
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Keperluan Proyek</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {trips.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">Belum ada pengajuan dinas luar.</td>
                  </tr>
                ) : (
                  trips.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4 font-bold text-slate-800">{t.location}</td>
                      <td className="py-3 px-4">{t.startDate} s/d {t.endDate}</td>
                      <td className="py-3 px-4">{t.purpose}</td>
                      <td className="py-3 px-4"><StatusBadge status={t.status} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeSubTab === 'lembur' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase text-[11px]">
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Jam Lembur</th>
                  <th className="py-3 px-4">Tugas Dikerjakan</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overtimes.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">Belum ada pengajuan lembur.</td>
                  </tr>
                ) : (
                  overtimes.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4 font-bold text-slate-800">{o.date}</td>
                      <td className="py-3 px-4 font-semibold text-slate-700">{o.startTime} - {o.endTime} ({o.durationHours} jam)</td>
                      <td className="py-3 px-4">{o.taskDescription}</td>
                      <td className="py-3 px-4"><StatusBadge status={o.status} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Submission Modal Drawer */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Form Pengajuan Baru - ${activeSubTab.toUpperCase()}`}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {activeSubTab === 'cuti' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Cuti:</label>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              >
                <option value="Cuti Tahunan">Cuti Tahunan (Potong Saldo)</option>
                <option value="Cuti Melahirkan">Cuti Melahirkan</option>
                <option value="Cuti Menikah">Cuti Menikah</option>
                <option value="Cuti Alasan Penting">Cuti Alasan Penting</option>
              </select>
            </div>
          )}

          {activeSubTab === 'izin' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Kategori Izin:</label>
              <select
                value={permType}
                onChange={(e) => setPermType(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              >
                <option value="Keperluan Keluarga">Keperluan Keluarga</option>
                <option value="Urusan Pribadi">Urusan Pribadi</option>
                <option value="Izin Terlambat">Izin Terlambat Masuk</option>
                <option value="Izin Pulang Cepat">Izin Pulang Cepat</option>
                <option value="Urusan Kantor">Urusan Kantor / Eksternal</option>
              </select>
            </div>
          )}

          {activeSubTab === 'sakit' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Diagnosis / Gejala Sakit:</label>
              <input
                type="text"
                required
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="Contoh: Demam tinggi & pusing..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>
          )}

          {activeSubTab === 'dinas' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Lokasi & Tujuan Dinas:</label>
              <input
                type="text"
                required
                value={tripLocation}
                onChange={(e) => setTripLocation(e.target.value)}
                placeholder="Contoh: Cabang Bandung / Klien PT ABC..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>
          )}

          {activeSubTab === 'lembur' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Jam Mulai:</label>
                <input
                  type="text"
                  value={otStartTime}
                  onChange={(e) => setOtStartTime(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Jam Selesai:</label>
                <input
                  type="text"
                  value={otEndTime}
                  onChange={(e) => setOtEndTime(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Mulai:</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Selesai:</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Alasan & Detail Pengajuan:
            </label>
            <textarea
              required
              rows={3}
              value={activeSubTab === 'dinas' ? tripPurpose : activeSubTab === 'lembur' ? otTask : reason}
              onChange={(e) => {
                if (activeSubTab === 'dinas') setTripPurpose(e.target.value);
                else if (activeSubTab === 'lembur') setOtTask(e.target.value);
                else setReason(e.target.value);
              }}
              placeholder="Berikan alasan atau uraian singkat..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow transition"
          >
            {submitting ? 'Mengirim Berkas...' : 'Kirim Pengajuan Sekarang'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

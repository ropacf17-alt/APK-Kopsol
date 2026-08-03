import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { LeaveRequest, User } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import { MonitorCheck, CheckCircle2, XCircle, Clock, Search, ShieldCheck } from 'lucide-react';

export const ApprovalsPage: React.FC = () => {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      const list = await api.getLeaves();
      setLeaves(list);
      const emps = await api.getEmployees();
      setEmployees(emps);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (req: LeaveRequest) => {
    if (!user) return;
    try {
      await api.approveLeave(req.id, `${user.name} (${user.role})`);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenReject = (req: LeaveRequest) => {
    setSelectedRequest(req);
    setRejectionReason('Kebutuhan operasional kantor padat.');
    setIsRejectModalOpen(true);
  };

  const handleSubmitReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest || !user) return;
    setSubmitting(true);
    try {
      await api.rejectLeave(selectedRequest.id, rejectionReason, `${user.name} (${user.role})`);
      setIsRejectModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Persetujuan Berkas (Approvals)</h2>
          <p className="text-xs text-slate-500 font-medium">
            Panel verifikasi dan persetujuan pengajuan cuti, izin, dan lembur dari tim bawahan / karyawan.
          </p>
        </div>
      </div>

      {/* Approvals Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase text-[11px]">
                <th className="py-3 px-4">Pemohon</th>
                <th className="py-3 px-4">Jenis Pengajuan</th>
                <th className="py-3 px-4">Tanggal Range</th>
                <th className="py-3 px-4">Jumlah Hari</th>
                <th className="py-3 px-4">Alasan</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi Persetujuan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leaves.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Tidak ada pengajuan menanti persetujuan.
                  </td>
                </tr>
              ) : (
                leaves.map((l) => {
                  const emp = employees.find((e) => e.employeeId === l.employeeId);
                  return (
                    <tr key={l.id} className="hover:bg-slate-50 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">{emp?.name || l.employeeId}</div>
                        <div className="text-[10px] text-slate-400">{l.employeeId}</div>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-blue-600">{l.leaveType}</td>
                      <td className="py-3.5 px-4">{l.startDate} s/d {l.endDate}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700">{l.totalDays} Hari</td>
                      <td className="py-3.5 px-4 max-w-xs truncate text-slate-600">{l.reason}</td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={l.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-1.5">
                        {l.status === 'Menunggu' ? (
                          <>
                            <button
                              onClick={() => handleApprove(l)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-lg transition inline-flex items-center space-x-1 shadow-2xs"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Setujui</span>
                            </button>
                            <button
                              onClick={() => handleOpenReject(l)}
                              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold rounded-lg transition inline-flex items-center space-x-1 shadow-2xs"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Tolak</span>
                            </button>
                          </>
                        ) : (
                          <span className="text-[11px] text-slate-400 font-medium">
                            Diproses oleh {l.approverName || 'Approver'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reject Reason Modal */}
      <Modal
        isOpen={isRejectModalOpen}
        onClose={() => setIsRejectModalOpen(false)}
        title="Penolakan Berkas Pengajuan"
      >
        <form onSubmit={handleSubmitReject} className="space-y-4">
          <p className="text-xs text-slate-600">
            Tentukan alasan penolakan pengajuan untuk <strong>{selectedRequest?.employeeId}</strong>:
          </p>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Alasan Penolakan:
            </label>
            <textarea
              required
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow transition"
          >
            {submitting ? 'Memproses...' : 'Tolak Pengajuan Ini'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

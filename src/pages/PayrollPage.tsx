import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { PayrollRecord, User } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { ExportButtons } from '../components/ExportButtons';
import { Modal } from '../components/Modal';
import {
  CreditCard,
  DollarSign,
  Download,
  Printer,
  Search,
  CheckCircle2,
  FileText,
  Lock,
  Building,
} from 'lucide-react';

export const PayrollPage: React.FC = () => {
  const { user } = useAuth();
  const [payrolls, setPayrolls] = useState<PayrollRecord[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [selectedPayslip, setSelectedPayslip] = useState<PayrollRecord | null>(null);
  const [isPayslipOpen, setIsPayslipOpen] = useState(false);
  const [periodFilter, setPeriodFilter] = useState('2026-08');

  const loadData = async () => {
    try {
      const p = await api.getPayrolls();
      setPayrolls(p);
      const e = await api.getEmployees();
      setEmployees(e);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const visiblePayrolls = user?.role === 'KARYAWAN'
    ? payrolls.filter((p) => p.employeeId === user.employeeId)
    : payrolls;

  const handleOpenPayslip = (record: PayrollRecord) => {
    setSelectedPayslip(record);
    setIsPayslipOpen(true);
  };

  const exportData = visiblePayrolls.map((p) => {
    const emp = employees.find((e) => e.employeeId === p.employeeId);
    return {
      'ID Karyawan': p.employeeId,
      Nama: emp?.name || '-',
      Periode: p.period,
      'Gaji Pokok': p.baseSalary,
      Tunjangan: p.allowances,
      'Bonus Lembur': p.overtimePay,
      Potongan: p.deductions,
      'Gaji Bersih (THP)': p.netSalary,
      Status: p.status,
    };
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Penggajian & Slip Gaji Digital</h2>
          <p className="text-xs text-slate-500 font-medium">
            Rincian Take Home Pay (THP), perhitungan gaji pokok, tunjangan, lembur, dan potongan otomatis.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <ExportButtons filename={`payroll_${periodFilter}`} data={exportData} title="Laporan Payroll Rekapitulasi Gaji" />
        </div>
      </div>

      {/* Payroll Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <span className="text-xs font-bold text-slate-700">Daftar Slip Gaji Periode: {periodFilter}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase text-[11px]">
                <th className="py-3 px-4">Karyawan</th>
                <th className="py-3 px-4">Periode</th>
                <th className="py-3 px-4">Gaji Pokok</th>
                <th className="py-3 px-4">Tunjangan & Lembur</th>
                <th className="py-3 px-4">Potongan</th>
                <th className="py-3 px-4">Gaji Bersih (THP)</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visiblePayrolls.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Tidak ada catatan slip gaji ditemukan.
                  </td>
                </tr>
              ) : (
                visiblePayrolls.map((row) => {
                  const emp = employees.find((e) => e.employeeId === row.employeeId);
                  return (
                    <tr key={row.id} className="hover:bg-slate-50 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">{emp?.name || row.employeeId}</div>
                        <div className="text-[10px] text-slate-400">{row.employeeId}</div>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-600">{row.period}</td>
                      <td className="py-3.5 px-4 font-medium">Rp {(row.baseSalary ?? 0).toLocaleString('id-ID')}</td>
                      <td className="py-3.5 px-4 font-medium text-emerald-600">
                        +Rp {((row.allowances ?? 0) + (row.overtimePay ?? 0)).toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-rose-600">
                        -Rp {(row.deductions ?? 0).toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 px-4 font-black text-slate-900 text-sm">
                        Rp {(row.netSalary ?? 0).toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleOpenPayslip(row)}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] rounded-xl transition shadow-2xs inline-flex items-center space-x-1"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Cetak Slip</span>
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

      {/* Payslip Digital Modal Printable */}
      <Modal
        isOpen={isPayslipOpen}
        onClose={() => setIsPayslipOpen(false)}
        title="Slip Gaji Digital (Rincian Take Home Pay)"
      >
        {selectedPayslip && (
          <div className="space-y-6 text-xs p-2">
            {/* Payslip Header */}
            <div className="border-b pb-4 flex justify-between items-start">
              <div>
                <h3 className="text-base font-black text-slate-900">PT UTAMA KARYA INDONESIA</h3>
                <p className="text-[10px] text-slate-500">Gedung Perkantoran Lt. 12, Jakarta Selatan</p>
                <div className="mt-2 text-xs font-bold text-blue-600 uppercase">
                  SLIP GAJI BULANAN - PERIODE {selectedPayslip.period}
                </div>
              </div>
              <div className="text-right">
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full">
                  LUNAS / DIBAYARKAN
                </span>
                <p className="text-[10px] text-slate-400 mt-1">
                  Tanggal Transfer: {selectedPayslip.paymentDate}
                </p>
              </div>
            </div>

            {/* Employee Info */}
            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">ID / Nama Karyawan:</span>
                <span className="font-bold text-slate-800">{selectedPayslip.employeeId}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Status Pembayaran:</span>
                <span className="font-bold text-slate-800">Transfer Bank (BCA)</span>
              </div>
            </div>

            {/* Breakdown Table */}
            <div className="grid grid-cols-2 gap-6">
              {/* Income */}
              <div className="space-y-2">
                <div className="font-bold text-slate-800 border-b pb-1 text-xs">Penerimaan (Income)</div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Gaji Pokok:</span>
                  <span className="font-semibold">Rp {(selectedPayslip.baseSalary ?? 0).toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Tunjangan Jabatan:</span>
                  <span className="font-semibold">Rp {(selectedPayslip.allowances ?? 0).toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Bonus Lembur:</span>
                  <span className="font-semibold">Rp {(selectedPayslip.overtimePay ?? 0).toLocaleString('id-ID')}</span>
                </div>
              </div>

              {/* Deductions */}
              <div className="space-y-2">
                <div className="font-bold text-slate-800 border-b pb-1 text-xs">Potongan (Deductions)</div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Potongan Terlambat / BPJS:</span>
                  <span className="font-semibold text-rose-600">
                    -Rp {(selectedPayslip.deductions ?? 0).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </div>

            {/* Total THP Box */}
            <div className="bg-slate-900 text-white p-4 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Total Gaji Bersih (THP)</span>
                <div className="text-xl font-black text-emerald-400 mt-0.5">
                  Rp {(selectedPayslip.netSalary ?? 0).toLocaleString('id-ID')}
                </div>
              </div>

              <button
                onClick={() => window.print()}
                className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center space-x-1"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak PDF</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

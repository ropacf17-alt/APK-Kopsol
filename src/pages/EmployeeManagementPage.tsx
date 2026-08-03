import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { User, Department, Position, OfficeLocation, UserRole } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { ExportButtons } from '../components/ExportButtons';
import { Modal } from '../components/Modal';
import { Users, Plus, Search, Edit2, Trash2, Shield, Mail, Phone, Lock, Building, MapPin, AlertTriangle, CheckCircle2, X } from 'lucide-react';

export const EmployeeManagementPage: React.FC = () => {
  const [employees, setEmployees] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [locations, setLocations] = useState<OfficeLocation[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('Semua');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState<User | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Delete Modal State & Feedback
  const [deletingEmp, setDeletingEmp] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    username: '',
    password: 'password123',
    role: 'KARYAWAN' as UserRole,
    departmentId: 'dept-1',
    positionId: 'pos-5',
    locationId: 'loc-1',
    phone: '08123456789',
    address: 'Jakarta',
    gender: 'Laki-laki' as 'Laki-laki' | 'Perempuan',
    bankAccount: '1234567890',
    bankName: 'BCA',
    emergencyContact: '0811223344',
    leaveQuota: 12,
  });

  const loadData = async () => {
    try {
      const emps = await api.getEmployees();
      setEmployees(emps);
      const depts = await api.getDepartments();
      setDepartments(depts);
      const pos = await api.getPositions();
      setPositions(pos);
      const locs = await api.getLocations();
      setLocations(locs);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setEditingEmp(null);
    setFeedback(null);
    setFormData({
      name: '',
      email: '',
      username: '',
      password: 'password123',
      role: 'KARYAWAN',
      departmentId: departments[0]?.id || 'dept-1',
      positionId: positions[0]?.id || 'pos-5',
      locationId: locations[0]?.id || 'loc-1',
      phone: '08123456789',
      address: 'Jakarta',
      gender: 'Laki-laki',
      bankAccount: '1234567890',
      bankName: 'BCA',
      emergencyContact: '0811223344',
      leaveQuota: 12,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (emp: User) => {
    setEditingEmp(emp);
    setFeedback(null);
    setFormData({
      name: emp.name ?? '',
      email: emp.email ?? '',
      username: emp.username ?? '',
      password: 'password123',
      role: emp.role ?? 'KARYAWAN',
      departmentId: emp.departmentId ?? '',
      positionId: emp.positionId ?? '',
      locationId: emp.locationId ?? locations[0]?.id ?? 'loc-1',
      phone: emp.phone ?? '',
      address: emp.address ?? '',
      gender: emp.gender ?? 'Laki-laki',
      bankAccount: emp.bankAccount ?? '',
      bankName: emp.bankName ?? '',
      emergencyContact: emp.emergencyContact ?? '',
      leaveQuota: emp.leaveQuota ?? 12,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      if (editingEmp) {
        await api.updateEmployee(editingEmp.id, formData);
        setFeedback({ type: 'success', message: `Data karyawan ${formData.name} berhasil diperbarui.` });
      } else {
        await api.createEmployee(formData);
        setFeedback({ type: 'success', message: `Karyawan baru ${formData.name} berhasil ditambahkan.` });
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      console.error(err);
      setFeedback({ type: 'error', message: err.message || 'Gagal menyimpan data karyawan.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingEmp) return;
    setDeleting(true);
    setFeedback(null);
    try {
      const res = await api.deleteEmployee(deletingEmp.id || deletingEmp.employeeId);
      if (res.success) {
        setFeedback({ type: 'success', message: res.message || `Karyawan ${deletingEmp.name} berhasil dihapus.` });
        setDeletingEmp(null);
        await loadData();
      } else {
        setFeedback({ type: 'error', message: res.message || 'Gagal menghapus karyawan.' });
      }
    } catch (err: any) {
      console.error(err);
      setFeedback({ type: 'error', message: err.message || 'Gagal menghapus data karyawan.' });
    } finally {
      setDeleting(false);
    }
  };

  const filtered = employees.filter((e) => {
    const matchesSearch =
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'Semua' || e.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const exportData = filtered.map((e) => {
    const dept = departments.find((d) => d.id === e.departmentId);
    const pos = positions.find((p) => p.id === e.positionId);
    return {
      'ID Karyawan': e.employeeId,
      Nama: e.name,
      Email: e.email,
      Role: e.role,
      Departemen: dept?.name || '-',
      Jabatan: pos?.name || '-',
      'No. HP': e.phone,
      Status: e.status,
      'Sisa Cuti': e.leaveQuota - e.leaveUsed,
    };
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Kelola Data Karyawan</h2>
          <p className="text-xs text-slate-500 font-medium">
            Manajemen database seluruh anggota staff, hak akses role, departemen, dan rekening bank.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Karyawan</span>
          </button>
          <ExportButtons filename="data_karyawan" data={exportData} title="Daftar Karyawan Perusahaan" />
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs font-bold flex items-center justify-between shadow-xs ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="p-1 rounded-lg hover:bg-black/5 text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Toolbar Filter */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-2xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Cari Nama / ID / Email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          <span className="text-xs text-slate-500 font-bold">Role:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="Semua">Semua Role</option>
            <option value="SUPER_ADMIN">Super Admin</option>
            <option value="HR">HR / Admin</option>
            <option value="MANAGER">Manager</option>
            <option value="KARYAWAN">Karyawan</option>
          </select>
        </div>
      </div>

      {/* Employee List Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase text-[11px]">
                <th className="py-3 px-4">Karyawan</th>
                <th className="py-3 px-4">Email / HP</th>
                <th className="py-3 px-4">Role Akses</th>
                <th className="py-3 px-4">Departemen & Jabatan</th>
                <th className="py-3 px-4">Lokasi Kantor Tujuan</th>
                <th className="py-3 px-4">Hak Cuti</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((emp) => {
                const dept = departments.find((d) => d.id === emp.departmentId);
                const pos = positions.find((p) => p.id === emp.positionId);
                const loc = locations.find((l) => l.id === emp.locationId) || locations[0];
                return (
                  <tr key={emp.id} className="hover:bg-slate-50 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{emp.name}</div>
                      <div className="text-[10px] text-slate-400">{emp.employeeId} • {emp.gender}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-slate-800 font-medium">{emp.email}</div>
                      <div className="text-[10px] text-slate-400">{emp.phone}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                        {emp.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">{dept?.name || 'IT'}</div>
                      <div className="text-[10px] text-slate-400">{pos?.name || 'Staff'}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800 flex items-center space-x-1 text-xs">
                        <MapPin className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                        <span className="truncate max-w-[130px]">{loc?.name || 'Kantor Pusat'}</span>
                      </div>
                      <div className="text-[10px] text-blue-600 font-semibold">Diatur Super Admin</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-blue-600">
                      {emp.leaveQuota - emp.leaveUsed} / {emp.leaveQuota} Hari
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={emp.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1">
                      <button
                        onClick={() => handleOpenEdit(emp)}
                        className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="Edit Data"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeletingEmp(emp)}
                        className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        title="Hapus Karyawan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deletingEmp && (
        <Modal
          isOpen={!!deletingEmp}
          onClose={() => setDeletingEmp(null)}
          title="Konfirmasi Hapus Data Karyawan"
        >
          <div className="space-y-4">
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start space-x-3 text-rose-900">
              <AlertTriangle className="w-6 h-6 text-rose-600 flex-shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-bold">Apakah Anda yakin ingin menghapus data karyawan berikut?</p>
                <p className="text-rose-700">
                  Tindakan ini akan menghapus data profil, riwayat kehadiran, dan akun akses dari sistem.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Nama Lengkap:</span>
                <span className="font-bold text-slate-800">{deletingEmp.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">ID Karyawan:</span>
                <span className="font-mono font-bold text-blue-700">{deletingEmp.employeeId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Email:</span>
                <span className="font-semibold text-slate-800">{deletingEmp.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Role Akses:</span>
                <span className="font-bold text-purple-700">{deletingEmp.role}</span>
              </div>
            </div>

            {deletingEmp.id === 'user-admin-1' || deletingEmp.employeeId === 'EMP-000' ? (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs font-bold">
                ⚠️ Akun Super Administrator utama dilindungi dan tidak dapat dihapus.
              </div>
            ) : null}

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingEmp(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting || deletingEmp.id === 'user-admin-1' || deletingEmp.employeeId === 'EMP-000'}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow transition flex items-center space-x-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>{deleting ? 'Menghapus...' : 'Ya, Hapus Data Karyawan'}</span>
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal Form */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingEmp ? `Edit Karyawan: ${editingEmp.name}` : 'Tambah Karyawan Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap:</label>
              <input
                type="text"
                required
                value={formData.name ?? ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Perusahaan:</label>
              <input
                type="email"
                required
                value={formData.email ?? ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Username:</label>
              <input
                type="text"
                required
                value={formData.username ?? ''}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password:</label>
              <input
                type="password"
                required
                value={formData.password ?? ''}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Role Akses:</label>
              <select
                value={formData.role ?? 'KARYAWAN'}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              >
                <option value="KARYAWAN">Karyawan</option>
                <option value="MANAGER">Manager</option>
                <option value="HR">HR / Admin</option>
                <option value="SUPER_ADMIN">Super Admin</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Departemen:</label>
              <select
                value={formData.departmentId ?? ''}
                onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Jabatan:</label>
              <select
                value={formData.positionId ?? ''}
                onChange={(e) => setFormData({ ...formData, positionId: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              >
                {positions.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
              <span className="flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                <span>Lokasi Kantor Tujuan Absensi:</span>
              </span>
              <span className="text-[10px] bg-purple-100 text-purple-800 font-extrabold px-2 py-0.5 rounded-full flex items-center space-x-1">
                <Shield className="w-3 h-3 text-purple-600" />
                <span>Diatur Super Admin via GPS Link</span>
              </span>
            </label>
            <select
              value={formData.locationId ?? ''}
              onChange={(e) => setFormData({ ...formData, locationId: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name} — Radius {loc.radiusMeters}m ({loc.address})
                </option>
              ))}
            </select>

            {/* Display Selected Location GPS Info */}
            {(() => {
              const selLoc = locations.find((l) => l.id === formData.locationId) || locations[0];
              if (!selLoc) return null;
              return (
                <div className="mt-2 p-2.5 bg-blue-50/70 border border-blue-200 rounded-xl text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-slate-800">
                    <span className="text-[11px] text-blue-900">{selLoc.name}</span>
                    <span className="text-[10px] bg-blue-200 text-blue-800 font-mono font-bold px-1.5 py-0.5 rounded">
                      Lat: {selLoc.latitude}, Lng: {selLoc.longitude}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-600">
                    <span>Radius Valid: <strong>{selLoc.radiusMeters} Meter</strong></span>
                    {selLoc.gpsUrl && (
                      <a
                        href={selLoc.gpsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-blue-600 hover:underline inline-flex items-center space-x-0.5"
                      >
                        <span>Cek Link GPS</span>
                      </a>
                    )}
                  </div>
                </div>
              );
            })()}
            <p className="text-[10px] text-slate-400 mt-1">
              Karyawan wajib melakukan presensi di lokasi kantor yang diset oleh Super Admin.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nomor Telepon / WA:</label>
              <input
                type="text"
                value={formData.phone ?? ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Kuota Cuti (Hari):</label>
              <input
                type="number"
                value={formData.leaveQuota ?? 0}
                onChange={(e) => setFormData({ ...formData, leaveQuota: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition"
          >
            {submitting ? 'Menyimpan...' : 'Simpan Karyawan'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

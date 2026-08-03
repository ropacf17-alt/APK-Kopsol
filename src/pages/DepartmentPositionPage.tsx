import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Department, Position } from '../types';
import { Modal } from '../components/Modal';
import { Building, Briefcase, Plus, Trash2, Edit2 } from 'lucide-react';

export const DepartmentPositionPage: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [isPosModalOpen, setIsPosModalOpen] = useState(false);

  // Forms
  const [deptName, setDeptName] = useState('');
  const [deptCode, setDeptCode] = useState('');
  const [deptDesc, setDeptDesc] = useState('');

  const [posName, setPosName] = useState('');
  const [posDeptId, setPosDeptId] = useState('');
  const [posSalary, setPosSalary] = useState(7500000);
  const [posLevel, setPosLevel] = useState('Staff');

  const loadData = async () => {
    try {
      const d = await api.getDepartments();
      setDepartments(d);
      const p = await api.getPositions();
      setPositions(p);
      if (d.length > 0 && !posDeptId) setPosDeptId(d[0].id);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createDepartment({ name: deptName, code: deptCode, description: deptDesc });
      setIsDeptModalOpen(false);
      setDeptName('');
      setDeptCode('');
      setDeptDesc('');
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreatePos = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createPosition({ name: posName, departmentId: posDeptId, baseSalary: posSalary, level: posLevel });
      setIsPosModalOpen(false);
      setPosName('');
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Departemen & Jabatan</h2>
          <p className="text-xs text-slate-500 font-medium">
            Kelola struktur organisasi perusahaan, daftar departemen, dan tingkat jabatan beserta gaji pokok standar.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsDeptModalOpen(true)}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center space-x-1"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Departemen</span>
          </button>
          <button
            onClick={() => setIsPosModalOpen(true)}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center space-x-1"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Jabatan</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Departments List */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <Building className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-bold text-slate-800">Daftar Departemen ({departments.length})</span>
            </div>
          </div>

          <div className="space-y-3">
            {departments.map((d) => (
              <div key={d.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-800">{d.name} ({d.code})</div>
                  <div className="text-slate-500 mt-0.5">{d.description || 'Tidak ada deskripsi'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Positions List */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <Briefcase className="w-4 h-4 text-indigo-600" />
              <span className="text-sm font-bold text-slate-800">Daftar Jabatan ({positions.length})</span>
            </div>
          </div>

          <div className="space-y-3">
            {positions.map((p) => {
              const dept = departments.find((d) => d.id === p.departmentId);
              return (
                <div key={p.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-slate-800">{p.name} ({p.level})</div>
                    <div className="text-slate-500 mt-0.5">
                      {dept?.name || 'IT'} • Standar Gaji: Rp {(p.baseSalary ?? 0).toLocaleString('id-ID')}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Create Dept Modal */}
      <Modal isOpen={isDeptModalOpen} onClose={() => setIsDeptModalOpen(false)} title="Tambah Departemen Baru">
        <form onSubmit={handleCreateDept} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Nama Departemen:</label>
            <input
              type="text"
              required
              placeholder="Contoh: Pemasaran & Penjualan"
              value={deptName}
              onChange={(e) => setDeptName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Kode Singkatan:</label>
            <input
              type="text"
              required
              placeholder="Contoh: MKT"
              value={deptCode}
              onChange={(e) => setDeptCode(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Deskripsi:</label>
            <textarea
              rows={2}
              value={deptDesc}
              onChange={(e) => setDeptDesc(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-medium"
            />
          </div>
          <button type="submit" className="w-full py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow">
            Simpan Departemen
          </button>
        </form>
      </Modal>

      {/* Create Pos Modal */}
      <Modal isOpen={isPosModalOpen} onClose={() => setIsPosModalOpen(false)} title="Tambah Jabatan Baru">
        <form onSubmit={handleCreatePos} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Nama Jabatan:</label>
            <input
              type="text"
              required
              placeholder="Contoh: Senior Software Engineer"
              value={posName}
              onChange={(e) => setPosName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Departemen:</label>
            <select
              value={posDeptId}
              onChange={(e) => setPosDeptId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Gaji Pokok Standar (Rp):</label>
              <input
                type="number"
                value={posSalary}
                onChange={(e) => setPosSalary(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Level Tingkatan:</label>
              <select
                value={posLevel}
                onChange={(e) => setPosLevel(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
              >
                <option value="Staff">Staff</option>
                <option value="Senior">Senior</option>
                <option value="Supervisor">Supervisor</option>
                <option value="Manager">Manager</option>
                <option value="Executive">Executive</option>
              </select>
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white font-bold rounded-xl shadow">
            Simpan Jabatan
          </button>
        </form>
      </Modal>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { EmployeeDocument } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import { Folder, FileText, Upload, Download, Plus, CheckCircle2 } from 'lucide-react';

export const DocumentsPage: React.FC = () => {
  const { user } = useAuth();
  const [docs, setDocs] = useState<EmployeeDocument[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form
  const [docName, setDocName] = useState('');
  const [docCategory, setDocCategory] = useState<'KTP' | 'KK' | 'NPWP' | 'Kontrak Kerja' | 'Ijazah' | 'Sertifikat' | 'SK Jabatan'>('KTP');

  const loadData = async () => {
    if (!user) return;
    try {
      const list = await api.getDocuments();
      const userDocs = user.role === 'KARYAWAN' ? list.filter((d) => d.employeeId === user.employeeId) : list;
      setDocs(userDocs);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await api.createDocument({
        employeeId: user.employeeId,
        documentName: docName,
        category: docCategory,
        fileUrl: '/docs/sample_document.pdf',
      });
      setIsModalOpen(false);
      setDocName('');
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Manajemen Dokumen & Berkas</h2>
          <p className="text-xs text-slate-500 font-medium">
            Penyimpanan digital dokumen pribadi (KTP, NPWP, Ijazah) dan Surat Keputusan (SK) Jabatan.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-2xl shadow transition flex items-center space-x-1.5"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Dokumen Baru</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase text-[11px]">
                <th className="py-3 px-4">Nama Dokumen</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">ID Karyawan</th>
                <th className="py-3 px-4">Tanggal Upload</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {docs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Belum ada dokumen tersimpan.
                  </td>
                </tr>
              ) : (
                docs.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50 transition">
                    <td className="py-3.5 px-4 font-bold text-slate-800 flex items-center space-x-2">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span>{d.documentName}</span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-600">{d.category}</td>
                    <td className="py-3.5 px-4 text-slate-500 font-mono">{d.employeeId}</td>
                    <td className="py-3.5 px-4 text-slate-500">{d.uploadDate}</td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={d.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <a
                        href={d.fileUrl}
                        download
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] rounded-xl transition inline-flex items-center space-x-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Unduh</span>
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Upload Dokumen Karyawan">
        <form onSubmit={handleUpload} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Nama / Judul Dokumen:</label>
            <input
              type="text"
              required
              placeholder="Contoh: KTP_Budi_Setiawan.pdf"
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Kategori Berkas:</label>
            <select
              value={docCategory}
              onChange={(e) => setDocCategory(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
            >
              <option value="KTP">KTP / Identitas</option>
              <option value="KK">Kartu Keluarga (KK)</option>
              <option value="NPWP">NPWP Perpajakan</option>
              <option value="Kontrak Kerja">Kontrak Kerja (PKWT/PKWTT)</option>
              <option value="Ijazah">Ijazah & Transkrip</option>
              <option value="SK Jabatan">SK Jabatan / Mutasi</option>
              <option value="Sertifikat">Sertifikat Pelatihan</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Pilih File (PDF / JPG / PNG):</label>
            <input
              type="file"
              required
              className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>

          <button type="submit" className="w-full py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow">
            Simpan Dokumen
          </button>
        </form>
      </Modal>
    </div>
  );
};

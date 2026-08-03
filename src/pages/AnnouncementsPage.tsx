import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Announcement } from '../types';
import { Modal } from '../components/Modal';
import { Megaphone, Plus, Calendar, User, Tag, Trash2 } from 'lucide-react';

export const AnnouncementsPage: React.FC = () => {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'Pengumuman' | 'Kebijakan' | 'Kegiatan' | 'Penting'>('Pengumuman');
  const [content, setContent] = useState('');

  const loadData = async () => {
    try {
      const a = await api.getAnnouncements();
      setAnnouncements(a);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createAnnouncement({
        title,
        category,
        content,
        authorName: user?.name || 'HRD Manager',
      });
      setIsModalOpen(false);
      setTitle('');
      setContent('');
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Pengumuman & Informasi Perusahaan</h2>
          <p className="text-xs text-slate-500 font-medium">
            Papan informasi resmi, perubahan kebijakan HRD, jadwal libur bersama, dan edaran manajemen.
          </p>
        </div>

        {(user?.role === 'SUPER_ADMIN' || user?.role === 'HR') && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-2xl shadow transition flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Pengumuman Baru</span>
          </button>
        )}
      </div>

      <div className="space-y-4">
        {announcements.map((anc) => (
          <div key={anc.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                {anc.category}
              </span>
              <span className="text-xs text-slate-400 font-medium">{anc.createdAt}</span>
            </div>

            <h3 className="text-base font-bold text-slate-800">{anc.title}</h3>
            <p className="text-xs text-slate-600 whitespace-pre-line leading-relaxed">{anc.content}</p>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-medium">
              <span>Diterbitkan oleh: <strong className="text-slate-700">{anc.authorName}</strong></span>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Buat Pengumuman Baru">
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Judul Pengumuman:</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Perubahan Jam Kerja Selama Ramadan..."
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Kategori:</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
            >
              <option value="Pengumuman">Pengumuman Umum</option>
              <option value="Kebijakan">Kebijakan Baru</option>
              <option value="Kegiatan">Kegiatan Perusahaan</option>
              <option value="Penting">Sangat Penting</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Isi Pesan / Informasi:</label>
            <textarea
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tuliskan isi pengumuman lengkap..."
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-medium"
            />
          </div>

          <button type="submit" className="w-full py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow">
            Terbitkan Pengumuman
          </button>
        </form>
      </Modal>
    </div>
  );
};

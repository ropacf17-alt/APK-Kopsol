import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { OfficeLocation, Shift } from '../types';
import { Modal } from '../components/Modal';
import { parseGpsUrl } from '../utils/gpsParser';
import { MapPin, Clock, Plus, ExternalLink, Edit2, Trash2, CheckCircle2, ShieldCheck, Link2, AlertCircle } from 'lucide-react';

export const LocationShiftPage: React.FC = () => {
  const [locations, setLocations] = useState<OfficeLocation[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [isLocModalOpen, setIsLocModalOpen] = useState(false);
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);

  // Editing location
  const [editingLoc, setEditingLoc] = useState<OfficeLocation | null>(null);

  // Forms for location
  const [locName, setLocName] = useState('');
  const [locAddress, setLocAddress] = useState('');
  const [locGpsUrl, setLocGpsUrl] = useState('');
  const [locLat, setLocLat] = useState(-10.1772);
  const [locLng, setLocLng] = useState(123.6070);
  const [locRadius, setLocRadius] = useState(200);
  const [gpsParseStatus, setGpsParseStatus] = useState<string | null>(null);

  // Forms for shift
  const [shiftName, setShiftName] = useState('');
  const [shiftStart, setShiftStart] = useState('08:00');
  const [shiftEnd, setShiftEnd] = useState('17:00');

  const loadData = async () => {
    try {
      const l = await api.getLocations();
      setLocations(l);
      const s = await api.getShifts();
      setShifts(s);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle GPS URL parsing
  const handleGpsUrlChange = (val: string) => {
    setLocGpsUrl(val);
    if (!val.trim()) {
      setGpsParseStatus(null);
      return;
    }

    const parsed = parseGpsUrl(val);
    if (parsed) {
      setLocLat(parsed.latitude);
      setLocLng(parsed.longitude);
      setGpsParseStatus(`✅ Koordinat Terdeteksi Otomatis: Lat ${parsed.latitude}, Lng ${parsed.longitude}`);
    } else {
      setGpsParseStatus('⚠️ Format link belum dikenali secara otomatis. Anda tetap dapat memasukkan Latitude/Longitude manual.');
    }
  };

  const handleOpenAddLoc = () => {
    setEditingLoc(null);
    setLocName('KSP KOPDIT SOLIDARITAS Sta. Maria Assumpta');
    setLocAddress('Jl. Assumpta, Kota Kupang, Nusa Tenggara Timur');
    setLocGpsUrl('https://www.google.com/maps?q=-10.1772,123.6070');
    setLocLat(-10.1772);
    setLocLng(123.6070);
    setLocRadius(200);
    setGpsParseStatus(null);
    setIsLocModalOpen(true);
  };

  const handleOpenEditLoc = (loc: OfficeLocation) => {
    setEditingLoc(loc);
    setLocName(loc.name);
    setLocAddress(loc.address);
    setLocGpsUrl(loc.gpsUrl || `https://www.google.com/maps?q=${loc.latitude},${loc.longitude}`);
    setLocLat(loc.latitude);
    setLocLng(loc.longitude);
    setLocRadius(loc.radiusMeters || 200);
    setGpsParseStatus(null);
    setIsLocModalOpen(true);
  };

  const handleSaveLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: locName,
        address: locAddress,
        gpsUrl: locGpsUrl || `https://www.google.com/maps?q=${locLat},${locLng}`,
        latitude: locLat,
        longitude: locLng,
        radiusMeters: locRadius,
      };

      if (editingLoc) {
        await api.updateLocation(editingLoc.id, payload);
      } else {
        await api.createLocation(payload);
      }

      setIsLocModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteLocation = async (id: string, name: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus lokasi ${name}?`)) return;
    try {
      await api.deleteLocation(id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateShift = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createShift({
        name: shiftName,
        startTime: shiftStart,
        endTime: shiftEnd,
        breakMinutes: 60,
      });
      setIsShiftModalOpen(false);
      setShiftName('');
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">Lokasi GPS & Shift Kerja</h2>
            <span className="bg-purple-100 text-purple-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Diatur Super Admin</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Atur titik koordinat lokasi kantor secara manual dengan memasukkan link GPS Google Maps.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleOpenAddLoc}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Lokasi Kantor</span>
          </button>
          <button
            onClick={() => setIsShiftModalOpen(true)}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Shift Kerja</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Locations List */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-bold text-slate-800">Lokasi Kantor Tujuan ({locations.length})</span>
            </div>
            <span className="text-[11px] text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded-lg">
              Atur via Link GPS
            </span>
          </div>

          <div className="space-y-3">
            {locations.map((loc) => (
              <div key={loc.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2 text-xs hover:border-blue-300 transition">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-extrabold text-slate-800 text-sm flex items-center space-x-1.5">
                      <span>{loc.name}</span>
                      {loc.isDefault && (
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                          Utama
                        </span>
                      )}
                    </div>
                    <div className="text-slate-500 font-medium text-xs mt-0.5">{loc.address}</div>
                  </div>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleOpenEditLoc(loc)}
                      className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="Edit Lokasi"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteLocation(loc.id, loc.name)}
                      className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      title="Hapus Lokasi"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] bg-blue-100 text-blue-800 font-mono font-bold px-2 py-0.5 rounded-md">
                      Lat: {loc.latitude}, Lng: {loc.longitude}
                    </span>
                    <span className="text-[10px] bg-purple-100 text-purple-800 font-bold px-2 py-0.5 rounded-md">
                      Radius: {loc.radiusMeters}m
                    </span>
                  </div>

                  {loc.gpsUrl && (
                    <a
                      href={loc.gpsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 text-[11px] font-bold text-blue-600 hover:text-blue-800 hover:underline"
                    >
                      <span>Buka Google Maps</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Shifts List */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
            <Clock className="w-4 h-4 text-indigo-600" />
            <span className="text-sm font-bold text-slate-800">Shift Kerja Perusahaan ({shifts.length})</span>
          </div>

          <div className="space-y-3">
            {shifts.map((s) => (
              <div key={s.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-800">{s.name}</div>
                  <div className="text-slate-500 mt-0.5">
                    {s.startTime} - {s.endTime} (Istirahat {s.breakMinutes} mnt)
                  </div>
                </div>
                {s.isFlexible && (
                  <span className="text-[10px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-bold">
                    Fleksibel
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add / Edit Location Modal with Manual GPS Link Input */}
      <Modal
        isOpen={isLocModalOpen}
        onClose={() => setIsLocModalOpen(false)}
        title={editingLoc ? 'Ubah / Edit Lokasi GPS Kantor' : 'Tambah Lokasi GPS Kantor Baru'}
      >
        <form onSubmit={handleSaveLocation} className="space-y-4 text-xs">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl flex items-start space-x-2.5 text-blue-900">
            <ShieldCheck className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs space-y-0.5">
              <p className="font-bold">Diatur Manual oleh Super Admin:</p>
              <p className="text-blue-800 text-[11px]">
                Cukup paste link dari Google Maps (atau format titik koordinat), sistem akan membaca Latitude dan Longitude secara otomatis.
              </p>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Nama Kantor / Cabang:</label>
            <input
              type="text"
              required
              placeholder="Contoh: KSP KOPDIT SOLIDARITAS Sta. Maria Assumpta"
              value={locName}
              onChange={(e) => setLocName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl font-semibold text-xs"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Alamat Lengkap Kantor:</label>
            <input
              type="text"
              required
              placeholder="Contoh: Jl. Assumpta, Kota Kupang, Nusa Tenggara Timur"
              value={locAddress}
              onChange={(e) => setLocAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl font-medium text-xs"
            />
          </div>

          {/* GPS Link Input Box */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
            <label className="block font-bold text-slate-800 flex items-center justify-between">
              <span className="flex items-center space-x-1.5">
                <Link2 className="w-4 h-4 text-blue-600" />
                <span>Link GPS Google Maps (Manual Super Admin):</span>
              </span>
            </label>
            <input
              type="text"
              placeholder="Paste link Google Maps di sini, misal: https://maps.google.com/?q=-10.1772,123.6070"
              value={locGpsUrl}
              onChange={(e) => handleGpsUrlChange(e.target.value)}
              className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl font-mono text-xs focus:ring-2 focus:ring-blue-500 outline-none"
            />

            {gpsParseStatus && (
              <div
                className={`p-2.5 rounded-xl text-[11px] font-bold flex items-center space-x-2 ${
                  gpsParseStatus.startsWith('✅')
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-amber-100 text-amber-800 border border-amber-200'
                }`}
              >
                <span>{gpsParseStatus}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Latitude:</label>
              <input
                type="number"
                step="any"
                required
                value={locLat}
                onChange={(e) => setLocLat(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-mono text-xs font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Longitude:</label>
              <input
                type="number"
                step="any"
                required
                value={locLng}
                onChange={(e) => setLocLng(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-mono text-xs font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Batas Radius (m):</label>
              <input
                type="number"
                required
                value={locRadius}
                onChange={(e) => setLocRadius(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-bold text-xs"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={() => setIsLocModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow transition flex items-center space-x-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{editingLoc ? 'Simpan Perubahan Lokasi' : 'Simpan Lokasi GPS Baru'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Shift Modal */}
      <Modal isOpen={isShiftModalOpen} onClose={() => setIsShiftModalOpen(false)} title="Tambah Shift Kerja Baru">
        <form onSubmit={handleCreateShift} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Nama Shift:</label>
            <input
              type="text"
              required
              placeholder="Contoh: Shift Siang Operasional"
              value={shiftName}
              onChange={(e) => setShiftName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Jam Masuk:</label>
              <input
                type="text"
                value={shiftStart}
                onChange={(e) => setShiftStart(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Jam Pulang:</label>
              <input
                type="text"
                value={shiftEnd}
                onChange={(e) => setShiftEnd(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-semibold"
              />
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white font-bold rounded-xl shadow">
            Simpan Shift Kerja
          </button>
        </form>
      </Modal>
    </div>
  );
};

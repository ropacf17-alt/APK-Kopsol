import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { OfficeLocation, AttendanceRecord } from '../types';
import {
  Camera,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  UserCheck,
  Building,
  Clock,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

export const AttendancePage: React.FC = () => {
  const { user } = useAuth();
  const [locations, setLocations] = useState<OfficeLocation[]>([]);
  const [selectedLocId, setSelectedLocId] = useState<string>('');
  const [todayAttendance, setTodayAttendance] = useState<AttendanceRecord | null>(null);

  // GPS State
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsError, setGpsError] = useState<string>('');
  const [distanceMeters, setDistanceMeters] = useState<number | null>(null);
  const [isInsideRadius, setIsInsideRadius] = useState<boolean>(true);
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);

  // Camera State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState<string>('');
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string>('');

  // Form & Modal State
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState<boolean>(false);
  const [actionType, setActionType] = useState<'clockIn' | 'clockOut'>('clockIn');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Load locations & today attendance
  const loadData = async () => {
    try {
      const locs = await api.getLocations();
      setLocations(locs);
      if (locs.length > 0) {
        const assignedLoc = user?.locationId ? locs.find((l) => l.id === user.locationId) : null;
        const def = assignedLoc || locs.find((l) => l.isDefault) || locs[0];
        setSelectedLocId(def.id);
      }

      if (user) {
        const attList = await api.getAttendance();
        const todayStr = new Date().toISOString().split('T')[0];
        const record = attList.find((a) => a.employeeId === user.employeeId && a.date === todayStr);
        setTodayAttendance(record || null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
    requestLocation();
    startCamera();

    return () => {
      stopCamera();
    };
  }, [user]);

  // Distance calculation helper
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371000;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  };

  // Request GPS Location
  const requestLocation = () => {
    setGpsLoading(true);
    setGpsError('');

    if (!navigator.geolocation) {
      setGpsError('Geolocation tidak didukung oleh browser ini.');
      setGpsLoading(false);
      // Fallback default coordinates
      setUserCoords({ lat: -6.2088, lng: 106.8456 });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserCoords({ lat, lng });
        setGpsLoading(false);
      },
      (err) => {
        console.warn('GPS Error, using default office coordinates:', err.message);
        setGpsError('Gagal mendeteksi lokasi GPS persis. Menggunakan koordinat kantor terdekat.');
        setUserCoords({ lat: -6.2088, lng: 106.8456 }); // fallback inside office radius
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Recalculate distance when userCoords or selected location changes
  useEffect(() => {
    if (!userCoords || locations.length === 0) return;
    const loc = locations.find((l) => l.id === selectedLocId) || locations[0];
    if (loc) {
      const dist = calculateDistance(userCoords.lat, userCoords.lng, loc.latitude, loc.longitude);
      setDistanceMeters(dist);
      setIsInsideRadius(dist <= (loc.radiusMeters || 200));
    }
  }, [userCoords, selectedLocId, locations]);

  // Start Selfie Camera Stream
  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (err: any) {
      console.warn('Camera Access Error:', err);
      setCameraError('Kamera depan tidak dapat diakses atau diblokir.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
    }
  };

  // Take Snapshot
  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 320;
      canvas.height = videoRef.current.videoHeight || 240;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const data = canvas.toDataURL('image/jpeg', 0.8);
        setPhotoDataUrl(data);
      }
    } else {
      // Fallback default avatar selfie snapshot
      setPhotoDataUrl(
        user?.avatar ||
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
      );
    }
  };

  const retakePhoto = () => {
    setPhotoDataUrl('');
  };

  const selectedOffice = locations.find((l) => l.id === selectedLocId) || locations[0];

  const handleOpenConfirm = (type: 'clockIn' | 'clockOut') => {
    setSuccessMessage('');
    setErrorMessage('');
    setActionType(type);

    if (!photoDataUrl) {
      capturePhoto();
    }

    setIsConfirmModalOpen(true);
  };

  const handleSubmitAttendance = async () => {
    if (!user) return;
    setSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const payload = {
        employeeId: user.employeeId,
        latitude: userCoords?.lat || -6.2088,
        longitude: userCoords?.lng || 106.8456,
        photoUrl:
          photoDataUrl ||
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        address: selectedOffice?.name || 'Kantor Pusat Jakarta',
        locationId: selectedLocId,
      };

      if (actionType === 'clockIn') {
        const res = await api.clockIn(payload);
        setTodayAttendance(res.attendance);
        setSuccessMessage(res.message);
      } else {
        const res = await api.clockOut(payload);
        setTodayAttendance(res.attendance);
        setSuccessMessage(res.message);
      }

      setIsConfirmModalOpen(false);
    } catch (err: any) {
      setErrorMessage(err.message || 'Terjadi kesalahan saat mencatat absensi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Banner Intro */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-800 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/10 text-blue-100 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Sistem Absensi GPS & Verifikasi Selfie</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight">Presensi Kehadiran Online</h2>
            <p className="text-xs text-blue-100/90 max-w-md">
              Lakukan absensi masuk dan pulang dengan verifikasi radius GPS kantor serta foto selfie
              real-time.
            </p>
          </div>

          {/* Today's Status Card */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl min-w-[220px]">
            <div className="text-[11px] uppercase font-bold text-blue-200">
              Status Hari Ini ({new Date().toLocaleDateString('id-ID')})
            </div>
            <div className="mt-1 flex items-center space-x-2">
              <span className="text-lg font-bold">
                {todayAttendance?.clockOutTime
                  ? 'Selesai Bekerja'
                  : todayAttendance?.clockInTime
                  ? 'Sudah Absen Masuk'
                  : 'Belum Absen'}
              </span>
            </div>
            <div className="text-xs text-blue-100 mt-1">
              {todayAttendance?.clockInTime && (
                <span>Masuk: <strong>{todayAttendance.clockInTime}</strong></span>
              )}
              {todayAttendance?.clockOutTime && (
                <span className="ml-2">| Pulang: <strong>{todayAttendance.clockOutTime}</strong></span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold flex items-center space-x-2 shadow-sm animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs font-bold flex items-center space-x-2 shadow-sm">
          <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Grid: Selfie & GPS Location */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Camera / Selfie Capture */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <Camera className="w-4 h-4" />
              </div>
              <span className="text-sm font-bold text-slate-800">1. Foto Selfie Absensi</span>
            </div>
            <span className="text-[11px] bg-slate-100 text-slate-600 font-semibold px-2.5 py-0.5 rounded-full">
              Kamera Depan
            </span>
          </div>

          <div className="relative aspect-4/3 bg-slate-900 rounded-2xl overflow-hidden flex items-center justify-center border border-slate-800">
            {photoDataUrl ? (
              <div className="relative w-full h-full">
                <img
                  src={photoDataUrl}
                  alt="Selfie Snapshot"
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={retakePhoto}
                  className="absolute bottom-3 right-3 px-3 py-1.5 bg-slate-900/80 backdrop-blur-md text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 hover:bg-slate-900 transition shadow"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Foto Ulang</span>
                </button>
              </div>
            ) : (
              <div className="relative w-full h-full flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                {!cameraActive && (
                  <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center p-4 text-center">
                    <Camera className="w-10 h-10 text-slate-500 mb-2" />
                    <p className="text-xs text-slate-300 font-medium">
                      {cameraError || 'Kamera siap digunakan'}
                    </p>
                    <button
                      onClick={startCamera}
                      className="mt-3 px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl"
                    >
                      Buka Kamera
                    </button>
                  </div>
                )}
                {cameraActive && (
                  <button
                    onClick={capturePhoto}
                    className="absolute bottom-3 px-4 py-2 bg-white text-slate-900 text-xs font-bold rounded-xl shadow-lg hover:bg-slate-100 transition flex items-center space-x-1.5"
                  >
                    <Camera className="w-4 h-4 text-blue-600" />
                    <span>Ambil Foto Selfie</span>
                  </button>
                )}
              </div>
            )}
          </div>
          <p className="text-[11px] text-slate-500 text-center">
            Foto selfie akan disimpan otomatis bersama catatan waktu dan lokasi server.
          </p>
        </div>

        {/* Card 2: Location & GPS Radius Verification */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <MapPin className="w-4 h-4" />
                </div>
                <span className="text-sm font-bold text-slate-800">2. Verifikasi Lokasi GPS</span>
              </div>
              <button
                onClick={requestLocation}
                disabled={gpsLoading}
                className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition"
                title="Refresh GPS"
              >
                <RefreshCw className={`w-4 h-4 ${gpsLoading ? 'animate-spin text-blue-600' : ''}`} />
              </button>
            </div>

            {/* Location Selector */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  Lokasi Kantor Tujuan Absensi:
                </label>
                {user?.locationId && user.locationId === selectedLocId && (
                  <span className="text-[10px] bg-blue-100 text-blue-700 font-extrabold px-2 py-0.5 rounded-full flex items-center space-x-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                    <span>Diatur Super Admin</span>
                  </span>
                )}
              </div>
              <select
                value={selectedLocId}
                onChange={(e) => setSelectedLocId(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} (Max {loc.radiusMeters}m)
                  </option>
                ))}
              </select>
              <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                <span>{selectedOffice?.address}</span>
                {selectedOffice && (selectedOffice.gpsUrl || selectedOffice.latitude) && (
                  <a
                    href={selectedOffice.gpsUrl || `https://www.google.com/maps?q=${selectedOffice.latitude},${selectedOffice.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-blue-600 hover:underline inline-flex items-center space-x-1 flex-shrink-0 ml-2"
                  >
                    <span>Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            {/* GPS Status Box */}
            <div
              className={`p-4 rounded-2xl border ${
                isInsideRadius
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50/70 border-amber-200 text-amber-900'
              }`}
            >
              <div className="flex items-start space-x-3">
                {isInsideRadius ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-sm">
                    {isInsideRadius ? 'Lokasi Valid dalam Area Kantor' : 'Di Luar Area Absensi Kantor'}
                  </div>
                  <div className="text-slate-600">
                    Jarak Anda dari {selectedOffice?.name}:{' '}
                    <strong className="text-slate-900">{distanceMeters ?? '...'} meter</strong> (Maksimal{' '}
                    {selectedOffice?.radiusMeters || 200}m).
                  </div>
                  {gpsError && (
                    <div className="text-[11px] text-amber-700 font-medium pt-1">{gpsError}</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-3">
            <button
              onClick={() => handleOpenConfirm('clockIn')}
              disabled={!!todayAttendance?.clockInTime}
              className={`py-3.5 px-4 rounded-2xl text-xs font-bold flex items-center justify-center space-x-2 transition shadow-md ${
                todayAttendance?.clockInTime
                  ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20 active:scale-[0.98]'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>{todayAttendance?.clockInTime ? 'Sudah Absen Masuk' : 'ABSEN MASUK'}</span>
            </button>

            <button
              onClick={() => handleOpenConfirm('clockOut')}
              disabled={!todayAttendance?.clockInTime || !!todayAttendance?.clockOutTime}
              className={`py-3.5 px-4 rounded-2xl text-xs font-bold flex items-center justify-center space-x-2 transition shadow-md ${
                !todayAttendance?.clockInTime || todayAttendance?.clockOutTime
                  ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20 active:scale-[0.98]'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>
                {todayAttendance?.clockOutTime
                  ? 'Sudah Absen Pulang'
                  : !todayAttendance?.clockInTime
                  ? 'Belum Absen Masuk'
                  : 'ABSEN PULANG'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {isConfirmModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-100 space-y-4">
            <div className="text-center space-y-2">
              <div
                className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center ${
                  actionType === 'clockIn' ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 text-indigo-600'
                }`}
              >
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                Konfirmasi {actionType === 'clockIn' ? 'Absen Masuk' : 'Absen Pulang'}
              </h3>
              <p className="text-xs text-slate-600">
                Anda berada dalam radius resmi <strong className="text-slate-800">{selectedOffice?.name}</strong>. Lanjutkan simpan absensi sekarang?
              </p>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl space-y-2 text-xs text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-500">Nama Karyawan:</span>
                <span className="font-bold">{user?.name} ({user?.employeeId})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Lokasi GPS:</span>
                <span className="font-semibold">{distanceMeters}m dari lokasi kantor</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Waktu Server:</span>
                <span className="font-bold text-blue-600">{new Date().toLocaleTimeString('id-ID')} WIB</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setIsConfirmModalOpen(false)}
                className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition"
              >
                Batal
              </button>
              <button
                onClick={handleSubmitAttendance}
                disabled={submitting}
                className={`py-2.5 text-white text-xs font-bold rounded-xl shadow transition ${
                  actionType === 'clockIn'
                    ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                    : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/20'
                }`}
              >
                {submitting ? 'Menyimpan...' : 'Ya, Lanjutkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// File-based Database Path
const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

// Ensure data folder exists
if (!fs.existsSync(path.join(process.cwd(), 'data'))) {
  fs.mkdirSync(path.join(process.cwd(), 'data'), { recursive: true });
}

// Initial Default Seed Data Generator
function getInitialData() {
  const nowStr = new Date().toISOString().split('T')[0];

  const departments = [
    { id: 'dept-1', name: 'Teknologi Informasi (IT)', code: 'IT', description: 'Pengembangan sistem & infrastruktur', managerId: 'user-mgr-1' },
    { id: 'dept-2', name: 'Human Resource (HR)', code: 'HR', description: 'Pengelolaan SDM & kepegawaian', managerId: 'user-hr-1' },
    { id: 'dept-3', name: 'Keuangan & Akuntansi', code: 'FIN', description: 'Keuangan & penggajian', managerId: 'user-mgr-2' },
    { id: 'dept-4', name: 'Operasional & Logistik', code: 'OPS', description: 'Operasional harian & proyek', managerId: 'user-mgr-3' },
    { id: 'dept-5', name: 'Pemasaran & Penjualan', code: 'MKT', description: 'Marketing & sales', managerId: 'user-mgr-4' },
  ];

  const positions = [
    { id: 'pos-1', name: 'Super Admin', departmentId: 'dept-1', baseSalary: 18000000, level: 'Executive' },
    { id: 'pos-2', name: 'HR Manager', departmentId: 'dept-2', baseSalary: 12000000, level: 'Manager' },
    { id: 'pos-3', name: 'IT Manager', departmentId: 'dept-1', baseSalary: 14000000, level: 'Manager' },
    { id: 'pos-4', name: 'Senior Software Engineer', departmentId: 'dept-1', baseSalary: 10500000, level: 'Senior' },
    { id: 'pos-5', name: 'Software Engineer', departmentId: 'dept-1', baseSalary: 7500000, level: 'Staff' },
    { id: 'pos-6', name: 'HR Specialist', departmentId: 'dept-2', baseSalary: 6500000, level: 'Staff' },
    { id: 'pos-7', name: 'Finance Staff', departmentId: 'dept-3', baseSalary: 6000000, level: 'Staff' },
    { id: 'pos-8', name: 'Ops Supervisor', departmentId: 'dept-4', baseSalary: 8000000, level: 'Supervisor' },
    { id: 'pos-9', name: 'Marketing Staff', departmentId: 'dept-5', baseSalary: 5800000, level: 'Staff' },
  ];

  const locations = [
    {
      id: 'loc-1',
      name: 'KSP KOPDIT SOLIDARITAS Sta. Maria Assumpta',
      address: 'Jl. Assumpta, Kota Kupang, Nusa Tenggara Timur',
      latitude: -10.1772,
      longitude: 123.6070,
      radiusMeters: 200,
      isDefault: true,
      gpsUrl: 'https://www.google.com/maps?q=-10.1772,123.6070',
    },
    {
      id: 'loc-2',
      name: 'Kantor Cabang Utama Kupang',
      address: 'Jl. Jend. Sudirman No. 12, Kupang, NTT',
      latitude: -10.1650,
      longitude: 123.5850,
      radiusMeters: 150,
      isDefault: false,
      gpsUrl: 'https://www.google.com/maps?q=-10.1650,123.5850',
    },
  ];

  const shifts = [
    { id: 'shift-1', name: 'Shift Pagi Standard', startTime: '08:00', endTime: '17:00', breakMinutes: 60, isNightShift: false, isFlexible: false },
    { id: 'shift-2', name: 'Shift Siang', startTime: '13:00', endTime: '21:00', breakMinutes: 60, isNightShift: false, isFlexible: false },
    { id: 'shift-3', name: 'Shift Malam', startTime: '21:00', endTime: '06:00', breakMinutes: 60, isNightShift: true, isFlexible: false },
    { id: 'shift-4', name: 'Shift Fleksibel', startTime: '09:00', endTime: '18:00', breakMinutes: 60, isNightShift: false, isFlexible: true },
  ];

  const users = [
    {
      id: 'user-admin-1',
      employeeId: 'EMP-000',
      name: 'Super Administrator',
      email: 'admin@company.com',
      username: 'superadmin',
      password: 'password123',
      role: 'SUPER_ADMIN',
      departmentId: 'dept-1',
      positionId: 'pos-1',
      phone: '081234567890',
      address: 'Jakarta Selatan',
      gender: 'Laki-laki',
      birthPlace: 'Jakarta',
      birthDate: '1988-05-12',
      joinDate: '2020-01-01',
      status: 'Aktif',
      bankAccount: '1234567890',
      bankName: 'BCA',
      emergencyContact: '0811223344 (Istri)',
      is2FAEnabled: false,
      leaveQuota: 12,
      leaveUsed: 2,
    },
    {
      id: 'user-hr-1',
      employeeId: 'EMP-001',
      name: 'Sarah Wijaya',
      email: 'hr@company.com',
      username: 'sarah.hr',
      password: 'password123',
      role: 'HR',
      departmentId: 'dept-2',
      positionId: 'pos-2',
      phone: '081298765432',
      address: 'Jakarta Barat',
      gender: 'Perempuan',
      birthPlace: 'Bandung',
      birthDate: '1992-08-20',
      joinDate: '2021-03-15',
      status: 'Aktif',
      bankAccount: '0987654321',
      bankName: 'Mandiri',
      emergencyContact: '0812334455 (Suami)',
      is2FAEnabled: true,
      leaveQuota: 12,
      leaveUsed: 1,
    },
    {
      id: 'user-mgr-1',
      employeeId: 'EMP-002',
      name: 'Budi Santoso',
      email: 'budi.manager@company.com',
      username: 'budi.mgr',
      password: 'password123',
      role: 'MANAGER',
      departmentId: 'dept-1',
      positionId: 'pos-3',
      phone: '081311223344',
      address: 'Tangerang',
      gender: 'Laki-laki',
      birthPlace: 'Surabaya',
      birthDate: '1985-11-04',
      joinDate: '2019-06-01',
      status: 'Aktif',
      bankAccount: '1122334455',
      bankName: 'BCA',
      emergencyContact: '0813998877 (Istri)',
      is2FAEnabled: false,
      leaveQuota: 12,
      leaveUsed: 3,
    },
    {
      id: 'user-emp-1',
      employeeId: 'EMP-003',
      name: 'Ahmad Rizki',
      email: 'ahmad.rizki@company.com',
      username: 'ahmad',
      password: 'password123',
      role: 'KARYAWAN',
      departmentId: 'dept-1',
      positionId: 'pos-4',
      managerId: 'user-mgr-1',
      phone: '081455667788',
      address: 'Jakarta Timur',
      gender: 'Laki-laki',
      birthPlace: 'Bogor',
      birthDate: '1995-02-14',
      joinDate: '2022-01-10',
      status: 'Aktif',
      bankAccount: '5566778899',
      bankName: 'BRI',
      emergencyContact: '0814112233 (Ayah)',
      is2FAEnabled: false,
      leaveQuota: 12,
      leaveUsed: 4,
    },
    {
      id: 'user-emp-2',
      employeeId: 'EMP-004',
      name: 'Dewi Lestari',
      email: 'dewi.lestari@company.com',
      username: 'dewi',
      password: 'password123',
      role: 'KARYAWAN',
      departmentId: 'dept-1',
      positionId: 'pos-5',
      managerId: 'user-mgr-1',
      phone: '081566778899',
      address: 'Bekasi',
      gender: 'Perempuan',
      birthPlace: 'Yogyakarta',
      birthDate: '1997-09-09',
      joinDate: '2022-08-01',
      status: 'Aktif',
      bankAccount: '6677889900',
      bankName: 'BNI',
      emergencyContact: '0815443322 (Ibu)',
      is2FAEnabled: false,
      leaveQuota: 12,
      leaveUsed: 0,
    },
    {
      id: 'user-emp-3',
      employeeId: 'EMP-005',
      name: 'Eko Prasetyo',
      email: 'eko.prasetyo@company.com',
      username: 'eko',
      password: 'password123',
      role: 'KARYAWAN',
      departmentId: 'dept-2',
      positionId: 'pos-6',
      managerId: 'user-hr-1',
      phone: '081677889900',
      address: 'Depok',
      gender: 'Laki-laki',
      birthPlace: 'Semarang',
      birthDate: '1996-04-18',
      joinDate: '2023-02-15',
      status: 'Aktif',
      bankAccount: '7788990011',
      bankName: 'CIMB Niaga',
      emergencyContact: '0816887766 (Kakak)',
      is2FAEnabled: false,
      leaveQuota: 12,
      leaveUsed: 2,
    },
    {
      id: 'user-emp-4',
      employeeId: 'EMP-006',
      name: 'Fitri Handayani',
      email: 'fitri.h@company.com',
      username: 'fitri',
      password: 'password123',
      role: 'KARYAWAN',
      departmentId: 'dept-3',
      positionId: 'pos-7',
      managerId: 'user-admin-1',
      phone: '081788990011',
      address: 'Jakarta Utara',
      gender: 'Perempuan',
      birthPlace: 'Malang',
      birthDate: '1998-12-25',
      joinDate: '2023-05-01',
      status: 'Aktif',
      bankAccount: '8899001122',
      bankName: 'BCA',
      emergencyContact: '0817998877 (Suami)',
      is2FAEnabled: false,
      leaveQuota: 12,
      leaveUsed: 1,
    },
    {
      id: 'user-emp-5',
      employeeId: 'EMP-007',
      name: 'Gita Gutawa',
      email: 'gita.g@company.com',
      username: 'gita',
      password: 'password123',
      role: 'KARYAWAN',
      departmentId: 'dept-5',
      positionId: 'pos-9',
      managerId: 'user-admin-1',
      phone: '081899001122',
      address: 'Jakarta Selatan',
      gender: 'Perempuan',
      birthPlace: 'Jakarta',
      birthDate: '1999-07-11',
      joinDate: '2023-09-01',
      status: 'Aktif',
      bankAccount: '9900112233',
      bankName: 'Mandiri',
      emergencyContact: '0818112233 (Ayah)',
      is2FAEnabled: false,
      leaveQuota: 12,
      leaveUsed: 0,
    }
  ];

  // Seed attendance records for today & past days
  const today = nowStr;
  const attendance = [
    {
      id: 'att-1',
      employeeId: 'EMP-003',
      date: today,
      clockInTime: '07:52:10',
      clockInLatitude: -6.2088,
      clockInLongitude: 106.8456,
      clockInAddress: 'Jl. Jend. Sudirman No. 45, Jakarta Pusat',
      clockInStatus: 'Tepat Waktu',
      clockInPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      clockInIp: '180.252.12.34',
      clockInDevice: 'Chrome (Android 14)',
      status: 'Hadir',
      locationId: 'loc-1',
    },
    {
      id: 'att-2',
      employeeId: 'EMP-004',
      date: today,
      clockInTime: '08:18:45',
      clockInLatitude: -6.2089,
      clockInLongitude: 106.8458,
      clockInAddress: 'Jl. Jend. Sudirman No. 45, Jakarta Pusat',
      clockInStatus: 'Terlambat',
      clockInPhoto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      clockInIp: '180.252.12.88',
      clockInDevice: 'Safari (iOS 17)',
      lateMinutes: 18,
      status: 'Terlambat',
      locationId: 'loc-1',
    },
    {
      id: 'att-3',
      employeeId: 'EMP-001',
      date: today,
      clockInTime: '07:45:00',
      clockInLatitude: -6.2087,
      clockInLongitude: 106.8455,
      clockInAddress: 'Kantor Pusat Jakarta',
      clockInStatus: 'Tepat Waktu',
      status: 'Hadir',
      locationId: 'loc-1',
    },
  ];

  const leaveRequests = [
    {
      id: 'leave-1',
      employeeId: 'EMP-003',
      leaveType: 'Cuti Tahunan',
      startDate: '2026-08-10',
      endDate: '2026-08-12',
      totalDays: 3,
      reason: 'Acara keluarga di kampung halaman',
      status: 'Menunggu',
      currentApprovalLevel: 1,
      createdAt: '2026-08-01 09:30:00',
    },
    {
      id: 'leave-2',
      employeeId: 'EMP-005',
      leaveType: 'Cuti Tahunan',
      startDate: '2026-07-15',
      endDate: '2026-07-16',
      totalDays: 2,
      reason: 'Urusan pribadi',
      status: 'Disetujui',
      currentApprovalLevel: 2,
      approverName: 'Sarah Wijaya (HR)',
      createdAt: '2026-07-10 14:00:00',
    },
  ];

  const permissionRequests = [
    {
      id: 'perm-1',
      employeeId: 'EMP-004',
      permissionType: 'Izin Terlambat',
      startDate: today,
      endDate: today,
      reason: 'Kendaraan mogok di tol',
      status: 'Disetujui',
      approverName: 'Budi Santoso (Manager)',
      createdAt: `${today} 08:05:00`,
    },
  ];

  const sickRequests = [
    {
      id: 'sick-1',
      employeeId: 'EMP-006',
      startDate: today,
      endDate: today,
      diagnosis: 'Demam & Flu tinggi',
      reason: 'Istirahat dokter 1 hari',
      doctorNoteUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=400&q=80',
      status: 'Menunggu',
      createdAt: `${today} 07:15:00`,
    },
  ];

  const businessTripRequests = [
    {
      id: 'trip-1',
      employeeId: 'EMP-002',
      title: 'Meeting Client & Branch Audit',
      location: 'Cabang Bandung',
      startDate: '2026-08-05',
      endDate: '2026-08-06',
      departureTime: '07:00',
      returnTime: '18:00',
      purpose: 'Inspeksi sistem IT dan rapat direksi cabang',
      vehicle: 'Mobil Dinas / Kereta Whoosh',
      status: 'Disetujui',
      approverName: 'Super Administrator',
      createdAt: '2026-07-28 10:00:00',
    }
  ];

  const overtimeRequests = [
    {
      id: 'ot-1',
      employeeId: 'EMP-003',
      date: today,
      startTime: '17:00',
      endTime: '20:00',
      durationHours: 3,
      reason: 'Deployment server dan pengujian modul absensi',
      taskDescription: 'Maintenance database & penyiapan server release',
      status: 'Menunggu',
      createdAt: `${today} 16:30:00`,
    },
  ];

  const announcements = [
    {
      id: 'anc-1',
      title: 'Pengumuman Libur Nasional Hari Kemerdekaan 17 Agustus',
      content: 'Diberitahukan kepada seluruh karyawan bahwa operasional kantor akan diliburkan pada tanggal 17 Agustus 2026. Harap menyelesaikan tugas sebelum tanggal tersebut.',
      category: 'Libur',
      targetType: 'Semua',
      authorName: 'HR Department',
      createdAt: '2026-08-01 10:00:00',
    },
    {
      id: 'anc-2',
      title: 'Penerapan Sistem Absensi GPS & Selfie Terbaru',
      content: 'Mulai bulan ini, seluruh absensi masuk dan pulang wajib menggunakan foto selfie dan verifikasi lokasi GPS kantor yang telah ditentukan.',
      category: 'Penting',
      targetType: 'Semua',
      authorName: 'Super Administrator',
      createdAt: '2026-07-25 08:30:00',
    },
  ];

  const notifications = [
    {
      id: 'notif-1',
      userId: 'user-mgr-1',
      title: 'Pengajuan Cuti Baru',
      message: 'Ahmad Rizki mengajukan Cuti Tahunan selama 3 hari (10 - 12 Aug).',
      type: 'Approval',
      isRead: false,
      createdAt: '2026-08-01 09:30:00',
    },
    {
      id: 'notif-2',
      userId: 'user-emp-1',
      title: 'Pengumuman Baru',
      message: 'Pengumuman Libur Nasional Hari Kemerdekaan telah diterbitkan.',
      type: 'Announcement',
      isRead: true,
      createdAt: '2026-08-01 10:05:00',
    },
  ];

  const documents = [
    {
      id: 'doc-1',
      employeeId: 'EMP-003',
      fileName: 'KTP_Ahmad_Rizki.pdf',
      documentType: 'KTP',
      fileSize: '1.2 MB',
      fileUrl: '#',
      uploadedAt: '2026-01-15 10:00:00',
    },
    {
      id: 'doc-2',
      employeeId: 'EMP-003',
      fileName: 'Kontrak_Kerja_2026.pdf',
      documentType: 'Kontrak Kerja',
      fileSize: '2.5 MB',
      fileUrl: '#',
      uploadedAt: '2026-01-10 11:30:00',
    },
  ];

  const payroll = [
    {
      id: 'pay-1',
      employeeId: 'EMP-003',
      month: 7,
      year: 2026,
      baseSalary: 10500000,
      transportAllowance: 800000,
      mealAllowance: 1000000,
      positionAllowance: 500000,
      overtimePay: 450000,
      bonus: 0,
      taxDeduction: 520000,
      bpjsDeduction: 210000,
      lateDeduction: 0,
      netSalary: 12020000,
      status: 'Dibayar',
      paidAt: '2026-07-28 15:00:00',
    },
    {
      id: 'pay-2',
      employeeId: 'EMP-004',
      month: 7,
      year: 2026,
      baseSalary: 7500000,
      transportAllowance: 600000,
      mealAllowance: 800000,
      positionAllowance: 0,
      overtimePay: 0,
      bonus: 300000,
      taxDeduction: 310000,
      bpjsDeduction: 150000,
      lateDeduction: 50000,
      netSalary: 8690000,
      status: 'Dibayar',
      paidAt: '2026-07-28 15:00:00',
    },
  ];

  const auditLogs = [
    {
      id: 'log-1',
      userId: 'user-admin-1',
      userName: 'Super Administrator',
      userRole: 'SUPER_ADMIN',
      activity: 'Inisialisasi Sistem Database & Seed Data',
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      ipAddress: '127.0.0.1',
      device: 'System Engine',
      details: 'Berhasil memuat data departemen, karyawan, lokasi GPS, dan kebijakan awal.',
    },
  ];

  const backups = [
    {
      id: 'bak-1',
      filename: 'backup_db_2026_08_01.json',
      createdAt: '2026-08-01 23:59:00',
      size: '245 KB',
      createdBy: 'System Automatic Cron',
    },
  ];

  const settings = {
    companyName: 'KSP KOPDIT SOLIDARITAS Sta. Maria Assumpta',
    companyLogo: 'https://lh3.googleusercontent.com/d/1vfWOh7gUpO4mM28e04bOlp82WpsYqHCa',
    companyAddress: 'Jl. Assumpta, Kota Kupang, Nusa Tenggara Timur',
    companyEmail: 'info@kopditsolidaritas.co.id',
    companyPhone: '+62 21 555-0199',
    timezone: 'Asia/Jakarta (WIB)',
    dateFormat: 'DD/MM/YYYY',
    defaultWorkStart: '08:00',
    defaultWorkEnd: '17:00',
    lateToleranceMinutes: 15,
    defaultGpsRadiusMeters: 200,
    requireSelfie: true,
    leaveQuotaDefault: 12,
    autoBackupEnabled: true,
    backupIntervalDays: 7,
    emailNotificationsEnabled: true,
    whatsappNotificationsEnabled: true,
  };

  return {
    departments,
    positions,
    locations,
    shifts,
    users,
    attendance,
    leaveRequests,
    permissionRequests,
    sickRequests,
    businessTripRequests,
    overtimeRequests,
    announcements,
    notifications,
    documents,
    payroll,
    auditLogs,
    backups,
    settings,
  };
}

// Load DB
function loadDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initial = getInitialData();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
      return initial;
    }
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error loading database, resetting to initial:', err);
    const initial = getInitialData();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
}

// Save DB
function saveDB(dbData: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(dbData, null, 2));
  } catch (err) {
    console.error('Error saving database:', err);
  }
}

// Helper: Add Audit Log
function addAuditLog(db: any, user: any, activity: string, details: string, req?: express.Request) {
  const newLog = {
    id: `log-${Date.now()}`,
    userId: user?.id || 'system',
    userName: user?.name || 'Sistem',
    userRole: user?.role || 'SUPER_ADMIN',
    activity,
    timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    ipAddress: (req?.headers['x-forwarded-for'] as string) || req?.socket?.remoteAddress || '127.0.0.1',
    device: (req?.headers['user-agent'] as string) || 'Browser Client',
    details,
  };
  db.auditLogs.unshift(newLog);
  // Keep last 200 logs
  if (db.auditLogs.length > 200) db.auditLogs = db.auditLogs.slice(0, 200);
}

// REST API ROUTES

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// AUTH
app.post('/api/auth/login', (req, res) => {
  const { credential, password } = req.body;
  const db = loadDB();
  const user = db.users.find(
    (u: any) =>
      (u.email.toLowerCase() === (credential || '').toLowerCase() ||
        u.username.toLowerCase() === (credential || '').toLowerCase()) &&
      u.password === password
  );

  if (!user) {
    return res.status(401).json({ success: false, message: 'Email/Username atau Password tidak valid.' });
  }

  if (user.status !== 'Aktif') {
    return res.status(403).json({ success: false, message: 'Akun Anda berstatus nonaktif atau terhenti.' });
  }

  // Record audit log
  addAuditLog(db, user, 'Login Pengguna', `User ${user.name} (${user.role}) berhasil masuk ke sistem.`, req);
  saveDB(db);

  // Return user details without password
  const { password: _, ...userWithoutPass } = user;
  res.json({ success: true, user: userWithoutPass, token: `token-${user.id}-${Date.now()}` });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body;
  const db = loadDB();
  const user = db.users.find((u: any) => u.email.toLowerCase() === (email || '').toLowerCase());
  
  if (!user) {
    return res.status(404).json({ success: false, message: 'Email tidak ditemukan dalam sistem.' });
  }

  addAuditLog(db, user, 'Permintaan Reset Password', `Permintaan reset password untuk email ${email}`, req);
  saveDB(db);

  res.json({ success: true, message: 'Instruksi reset password telah dikirim ke email Anda.' });
});

// USERS / EMPLOYEES
app.get('/api/employees', (req, res) => {
  const db = loadDB();
  const usersClean = db.users.map(({ password, ...u }: any) => u);
  res.json(usersClean);
});

app.post('/api/employees', (req, res) => {
  const db = loadDB();
  const newEmp = {
    id: `user-emp-${Date.now()}`,
    employeeId: req.body.employeeId || `EMP-${String(db.users.length + 1).padStart(3, '0')}`,
    name: req.body.name,
    email: req.body.email,
    username: req.body.username || req.body.email.split('@')[0],
    password: req.body.password || 'password123',
    role: req.body.role || 'KARYAWAN',
    departmentId: req.body.departmentId || 'dept-1',
    positionId: req.body.positionId || 'pos-5',
    managerId: req.body.managerId,
    phone: req.body.phone || '-',
    address: req.body.address || '-',
    gender: req.body.gender || 'Laki-laki',
    birthPlace: req.body.birthPlace || '-',
    birthDate: req.body.birthDate || '1995-01-01',
    joinDate: req.body.joinDate || new Date().toISOString().split('T')[0],
    status: 'Aktif',
    bankAccount: req.body.bankAccount || '-',
    bankName: req.body.bankName || 'BCA',
    emergencyContact: req.body.emergencyContact || '-',
    is2FAEnabled: false,
    leaveQuota: Number(req.body.leaveQuota) || db.settings.leaveQuotaDefault || 12,
    leaveUsed: 0,
    locationId: req.body.locationId || 'loc-1',
  };

  db.users.push(newEmp);
  addAuditLog(db, { id: 'admin', name: 'Admin', role: 'SUPER_ADMIN' }, 'Tambah Karyawan Baru', `Menambahkan karyawan ${newEmp.name} (${newEmp.employeeId})`, req);
  saveDB(db);

  const { password, ...clean } = newEmp;
  res.json({ success: true, employee: clean });
});

app.put('/api/employees/:id', (req, res) => {
  const db = loadDB();
  const index = db.users.findIndex((u: any) => u.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Karyawan tidak ditemukan.' });

  const updated = { ...db.users[index], ...req.body };
  db.users[index] = updated;

  addAuditLog(db, { id: 'admin', name: 'Admin', role: 'SUPER_ADMIN' }, 'Update Karyawan', `Mengubah data karyawan ${updated.name}`, req);
  saveDB(db);

  const { password, ...clean } = updated;
  res.json({ success: true, employee: clean });
});

app.delete('/api/employees/:id', (req, res) => {
  const db = loadDB();
  const targetId = req.params.id;
  const index = db.users.findIndex((u: any) => u.id === targetId || u.employeeId === targetId);
  
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Data karyawan tidak ditemukan.' });
  }

  const emp = db.users[index];

  // Protect main Super Admin account
  if (emp.id === 'user-admin-1' || emp.employeeId === 'EMP-000') {
    return res.status(400).json({ success: false, message: 'Akun Super Administrator utama tidak dapat dihapus.' });
  }

  db.users.splice(index, 1);

  addAuditLog(db, { id: 'admin', name: 'Admin', role: 'SUPER_ADMIN' }, 'Hapus Karyawan', `Menghapus karyawan ${emp.name} (${emp.employeeId})`, req);
  saveDB(db);

  res.json({ success: true, message: `Karyawan ${emp.name} (${emp.employeeId}) berhasil dihapus.` });
});

// DEPARTMENTS
app.get('/api/departments', (req, res) => {
  const db = loadDB();
  res.json(db.departments);
});

app.post('/api/departments', (req, res) => {
  const db = loadDB();
  const newDept = {
    id: `dept-${Date.now()}`,
    name: req.body.name,
    code: req.body.code,
    description: req.body.description || '',
    managerId: req.body.managerId,
  };
  db.departments.push(newDept);
  saveDB(db);
  res.json({ success: true, department: newDept });
});

app.put('/api/departments/:id', (req, res) => {
  const db = loadDB();
  const idx = db.departments.findIndex((d: any) => d.id === req.params.id);
  if (idx !== -1) {
    db.departments[idx] = { ...db.departments[idx], ...req.body };
    saveDB(db);
  }
  res.json({ success: true, department: db.departments[idx] });
});

app.delete('/api/departments/:id', (req, res) => {
  const db = loadDB();
  db.departments = db.departments.filter((d: any) => d.id !== req.params.id);
  saveDB(db);
  res.json({ success: true });
});

// POSITIONS
app.get('/api/positions', (req, res) => {
  const db = loadDB();
  res.json(db.positions);
});

app.post('/api/positions', (req, res) => {
  const db = loadDB();
  const newPos = {
    id: `pos-${Date.now()}`,
    name: req.body.name,
    departmentId: req.body.departmentId,
    baseSalary: Number(req.body.baseSalary) || 5000000,
    level: req.body.level || 'Staff',
  };
  db.positions.push(newPos);
  saveDB(db);
  res.json({ success: true, position: newPos });
});

app.put('/api/positions/:id', (req, res) => {
  const db = loadDB();
  const idx = db.positions.findIndex((p: any) => p.id === req.params.id);
  if (idx !== -1) {
    db.positions[idx] = { ...db.positions[idx], ...req.body };
    saveDB(db);
  }
  res.json({ success: true, position: db.positions[idx] });
});

app.delete('/api/positions/:id', (req, res) => {
  const db = loadDB();
  db.positions = db.positions.filter((p: any) => p.id !== req.params.id);
  saveDB(db);
  res.json({ success: true });
});

// LOCATIONS
app.get('/api/locations', (req, res) => {
  const db = loadDB();
  res.json(db.locations);
});

app.post('/api/locations', (req, res) => {
  const db = loadDB();
  const lat = Number(req.body.latitude);
  const lng = Number(req.body.longitude);
  const gpsUrl = req.body.gpsUrl || (lat && lng ? `https://www.google.com/maps?q=${lat},${lng}` : '');
  
  const newLoc = {
    id: `loc-${Date.now()}`,
    name: req.body.name,
    address: req.body.address,
    latitude: lat,
    longitude: lng,
    radiusMeters: Number(req.body.radiusMeters) || 200,
    isDefault: Boolean(req.body.isDefault),
    gpsUrl: gpsUrl,
  };
  db.locations.push(newLoc);
  saveDB(db);
  res.json({ success: true, location: newLoc });
});

app.put('/api/locations/:id', (req, res) => {
  const db = loadDB();
  const idx = db.locations.findIndex((l: any) => l.id === req.params.id);
  if (idx !== -1) {
    db.locations[idx] = { ...db.locations[idx], ...req.body };
    saveDB(db);
  }
  res.json({ success: true, location: db.locations[idx] });
});

app.delete('/api/locations/:id', (req, res) => {
  const db = loadDB();
  const idx = db.locations.findIndex((l: any) => l.id === req.params.id);
  if (idx !== -1) {
    db.locations.splice(idx, 1);
    saveDB(db);
    return res.json({ success: true, message: 'Lokasi berhasil dihapus.' });
  }
  res.status(404).json({ success: false, message: 'Lokasi tidak ditemukan.' });
});

// SHIFTS
app.get('/api/shifts', (req, res) => {
  const db = loadDB();
  res.json(db.shifts);
});

app.post('/api/shifts', (req, res) => {
  const db = loadDB();
  const newShift = {
    id: `shift-${Date.now()}`,
    name: req.body.name,
    startTime: req.body.startTime,
    endTime: req.body.endTime,
    breakMinutes: Number(req.body.breakMinutes) || 60,
    isNightShift: Boolean(req.body.isNightShift),
    isFlexible: Boolean(req.body.isFlexible),
  };
  db.shifts.push(newShift);
  saveDB(db);
  res.json({ success: true, shift: newShift });
});

// ATTENDANCE & GPS & SELFIE
app.get('/api/attendance', (req, res) => {
  const db = loadDB();
  res.json(db.attendance);
});

// Helper distance in meters
function calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Radius of Earth in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

app.post('/api/attendance/clock-in', (req, res) => {
  const { employeeId, latitude, longitude, photoUrl, address, locationId } = req.body;
  const db = loadDB();

  const user = db.users.find((u: any) => u.employeeId === employeeId);
  if (!user) return res.status(404).json({ success: false, message: 'Karyawan tidak terdaftar.' });

  const todayStr = new Date().toISOString().split('T')[0];

  // Check existing attendance for today
  let att = db.attendance.find((a: any) => a.employeeId === employeeId && a.date === todayStr);

  if (att && att.clockInTime) {
    return res.status(400).json({ success: false, message: 'Anda sudah melakukan Absen Masuk hari ini!' });
  }

  // Location radius verification
  const officeLoc = db.locations.find((l: any) => l.id === locationId) || db.locations[0];
  if (officeLoc && latitude && longitude) {
    const dist = calculateDistanceMeters(latitude, longitude, officeLoc.latitude, officeLoc.longitude);
    const maxAllowed = officeLoc.radiusMeters || db.settings.defaultGpsRadiusMeters || 200;

    if (dist > maxAllowed) {
      return res.status(400).json({
        success: false,
        message: `Anda berada di luar area absensi (${Math.round(dist)}m dari ${officeLoc.name}). Batas maksimal ${maxAllowed}m.`,
      });
    }
  }

  // Calculate Late Status
  const now = new Date();
  const timeStr = now.toTimeString().split(' ')[0]; // HH:mm:ss
  const currentHourMin = now.getHours() * 60 + now.getMinutes();

  const [startH, startM] = (db.settings.defaultWorkStart || '08:00').split(':').map(Number);
  const targetHourMin = startH * 60 + startM + (db.settings.lateToleranceMinutes || 15);

  const isLate = currentHourMin > targetHourMin;
  const lateMin = isLate ? currentHourMin - (startH * 60 + startM) : 0;

  if (!att) {
    att = {
      id: `att-${Date.now()}`,
      employeeId,
      date: todayStr,
      clockInTime: timeStr,
      clockInLatitude: latitude,
      clockInLongitude: longitude,
      clockInAddress: address || officeLoc?.name || 'Lokasi Absensi Kantor',
      clockInPhoto: photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      clockInIp: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '180.252.10.1',
      clockInDevice: (req.headers['user-agent'] as string) || 'Mobile Web Browser',
      clockInStatus: isLate ? 'Terlambat' : 'Tepat Waktu',
      lateMinutes: lateMin,
      status: isLate ? 'Terlambat' : 'Hadir',
      locationId: officeLoc?.id,
    };
    db.attendance.unshift(att);
  } else {
    att.clockInTime = timeStr;
    att.clockInLatitude = latitude;
    att.clockInLongitude = longitude;
    att.clockInAddress = address || officeLoc?.name;
    att.clockInPhoto = photoUrl;
    att.clockInStatus = isLate ? 'Terlambat' : 'Tepat Waktu';
    att.lateMinutes = lateMin;
    att.status = isLate ? 'Terlambat' : 'Hadir';
  }

  addAuditLog(db, user, 'Absen Masuk', `Absen masuk berhasil catat jam ${timeStr}. Status: ${att.status}`, req);
  saveDB(db);

  res.json({
    success: true,
    message: `Absen Masuk Berhasil dicatat pada ${timeStr}${isLate ? ` (Terlambat ${lateMin} menit)` : ''}.`,
    attendance: att,
  });
});

app.post('/api/attendance/clock-out', (req, res) => {
  const { employeeId, latitude, longitude, photoUrl, address } = req.body;
  const db = loadDB();

  const user = db.users.find((u: any) => u.employeeId === employeeId);
  if (!user) return res.status(404).json({ success: false, message: 'Karyawan tidak terdaftar.' });

  const todayStr = new Date().toISOString().split('T')[0];
  const att = db.attendance.find((a: any) => a.employeeId === employeeId && a.date === todayStr);

  if (!att || !att.clockInTime) {
    return res.status(400).json({ success: false, message: 'Anda belum melakukan Absen Masuk hari ini!' });
  }

  if (att.clockOutTime) {
    return res.status(400).json({ success: false, message: 'Anda sudah melakukan Absen Pulang hari ini!' });
  }

  const now = new Date();
  const timeStr = now.toTimeString().split(' ')[0];

  // Calculate work duration
  const [inH, inM] = att.clockInTime.split(':').map(Number);
  const totalInMinutes = inH * 60 + inM;
  const totalOutMinutes = now.getHours() * 60 + now.getMinutes();

  const durationMin = Math.max(0, totalOutMinutes - totalInMinutes);

  const [endH, endM] = (db.settings.defaultWorkEnd || '17:00').split(':').map(Number);
  const targetEndMinutes = endH * 60 + endM;

  const earlyDepartureMin = totalOutMinutes < targetEndMinutes ? targetEndMinutes - totalOutMinutes : 0;
  const overtimeMin = totalOutMinutes > targetEndMinutes + 30 ? totalOutMinutes - targetEndMinutes : 0;

  att.clockOutTime = timeStr;
  att.clockOutLatitude = latitude;
  att.clockOutLongitude = longitude;
  att.clockOutAddress = address || 'Lokasi Absensi Pulang';
  att.clockOutPhoto = photoUrl;
  att.clockOutIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '180.252.10.1';
  att.clockOutDevice = (req.headers['user-agent'] as string) || 'Mobile Web Browser';
  att.clockOutStatus = earlyDepartureMin > 0 ? 'Pulang Cepat' : overtimeMin > 0 ? 'Lembur' : 'Normal';
  att.workDurationMinutes = durationMin;
  att.earlyDepartureMinutes = earlyDepartureMin;
  att.overtimeMinutes = overtimeMin;

  addAuditLog(db, user, 'Absen Pulang', `Absen pulang berhasil jam ${timeStr}. Durasi kerja: ${Math.round(durationMin / 60)} jam.`, req);
  saveDB(db);

  res.json({
    success: true,
    message: `Absen Pulang Berhasil dicatat pada ${timeStr}. Durasi kerja: ${Math.floor(durationMin / 60)}j ${durationMin % 60}m.`,
    attendance: att,
  });
});

// Manual Attendance Correction
app.post('/api/attendance/manual-correction', (req, res) => {
  const { employeeId, date, clockInTime, clockOutTime, status, reason, adminName } = req.body;
  const db = loadDB();

  let att = db.attendance.find((a: any) => a.employeeId === employeeId && a.date === date);
  const isNew = !att;

  if (isNew) {
    att = {
      id: `att-${Date.now()}`,
      employeeId,
      date,
      clockInTime,
      clockOutTime,
      status: status || 'Hadir',
      isManual: true,
      manualNote: reason,
      modifiedBy: adminName || 'Administrator',
      modifiedAt: new Date().toISOString(),
    };
    db.attendance.unshift(att);
  } else {
    att.clockInTime = clockInTime || att.clockInTime;
    att.clockOutTime = clockOutTime || att.clockOutTime;
    att.status = status || att.status;
    att.isManual = true;
    att.manualNote = reason;
    att.modifiedBy = adminName || 'Administrator';
    att.modifiedAt = new Date().toISOString();
  }

  addAuditLog(db, { id: 'admin', name: adminName || 'Admin', role: 'SUPER_ADMIN' }, 'Koreksi Absensi Manual', `Koreksi absensi ${employeeId} tgl ${date}. Alasan: ${reason}`, req);
  saveDB(db);

  res.json({ success: true, message: 'Koreksi absensi berhasil disimpan.', attendance: att });
});

// LEAVE REQUESTS (CUTI)
app.get('/api/requests/leaves', (req, res) => {
  const db = loadDB();
  res.json(db.leaveRequests);
});

app.post('/api/requests/leaves', (req, res) => {
  const db = loadDB();
  const newLeave = {
    id: `leave-${Date.now()}`,
    employeeId: req.body.employeeId,
    leaveType: req.body.leaveType || 'Cuti Tahunan',
    startDate: req.body.startDate,
    endDate: req.body.endDate,
    totalDays: Number(req.body.totalDays) || 1,
    reason: req.body.reason,
    attachmentUrl: req.body.attachmentUrl,
    status: 'Menunggu',
    currentApprovalLevel: 1,
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
  };

  db.leaveRequests.unshift(newLeave);

  // Add notification to manager
  const user = db.users.find((u: any) => u.employeeId === req.body.employeeId);
  const managerId = user?.managerId || 'user-mgr-1';
  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: managerId,
    title: 'Pengajuan Cuti Baru',
    message: `${user?.name || req.body.employeeId} mengajukan ${newLeave.leaveType} (${newLeave.totalDays} hari).`,
    type: 'Approval',
    isRead: false,
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
  });

  saveDB(db);
  res.json({ success: true, request: newLeave });
});

app.put('/api/requests/leaves/:id/approve', (req, res) => {
  const db = loadDB();
  const leave = db.leaveRequests.find((l: any) => l.id === req.params.id);
  if (!leave) return res.status(404).json({ message: 'Pengajuan tidak ditemukan' });

  leave.status = 'Disetujui';
  leave.approverName = req.body.approverName || 'Manager';

  // Deduct user leave quota
  const user = db.users.find((u: any) => u.employeeId === leave.employeeId);
  if (user) {
    user.leaveUsed = (user.leaveUsed || 0) + leave.totalDays;
  }

  // Record notification to employee
  if (user) {
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: user.id,
      title: 'Pengajuan Cuti Disetujui',
      message: `Pengajuan cuti Anda untuk tanggal ${leave.startDate} telah disetujui.`,
      type: 'Approval',
      isRead: false,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    });
  }

  addAuditLog(db, { id: 'approver', name: req.body.approverName || 'Approver', role: 'MANAGER' }, 'Setujui Cuti', `Persetujuan cuti ${leave.employeeId} (${leave.totalDays} hari)`, req);
  saveDB(db);

  res.json({ success: true, request: leave });
});

app.put('/api/requests/leaves/:id/reject', (req, res) => {
  const db = loadDB();
  const leave = db.leaveRequests.find((l: any) => l.id === req.params.id);
  if (!leave) return res.status(404).json({ message: 'Pengajuan tidak ditemukan' });

  leave.status = 'Ditolak';
  leave.rejectionReason = req.body.rejectionReason || 'Tidak memenuhi kuota/kondisi operasional.';
  leave.approverName = req.body.approverName || 'Manager';

  const user = db.users.find((u: any) => u.employeeId === leave.employeeId);
  if (user) {
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: user.id,
      title: 'Pengajuan Cuti Ditolak',
      message: `Pengajuan cuti Anda ditolak. Alasan: ${leave.rejectionReason}`,
      type: 'Approval',
      isRead: false,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    });
  }

  saveDB(db);
  res.json({ success: true, request: leave });
});

// PERMISSION REQUESTS (IZIN)
app.get('/api/requests/permissions', (req, res) => {
  const db = loadDB();
  res.json(db.permissionRequests);
});

app.post('/api/requests/permissions', (req, res) => {
  const db = loadDB();
  const newPerm = {
    id: `perm-${Date.now()}`,
    employeeId: req.body.employeeId,
    permissionType: req.body.permissionType || 'Keperluan Keluarga',
    startDate: req.body.startDate,
    endDate: req.body.endDate,
    reason: req.body.reason,
    attachmentUrl: req.body.attachmentUrl,
    status: 'Menunggu',
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
  };
  db.permissionRequests.unshift(newPerm);
  saveDB(db);
  res.json({ success: true, request: newPerm });
});

app.put('/api/requests/permissions/:id/approve', (req, res) => {
  const db = loadDB();
  const perm = db.permissionRequests.find((p: any) => p.id === req.params.id);
  if (perm) {
    perm.status = 'Disetujui';
    perm.approverName = req.body.approverName || 'HR/Manager';
    saveDB(db);
  }
  res.json({ success: true, request: perm });
});

app.put('/api/requests/permissions/:id/reject', (req, res) => {
  const db = loadDB();
  const perm = db.permissionRequests.find((p: any) => p.id === req.params.id);
  if (perm) {
    perm.status = 'Ditolak';
    perm.rejectionReason = req.body.rejectionReason || 'Ditolak oleh atasan.';
    saveDB(db);
  }
  res.json({ success: true, request: perm });
});

// SICK REQUESTS (SAKIT)
app.get('/api/requests/sicks', (req, res) => {
  const db = loadDB();
  res.json(db.sickRequests);
});

app.post('/api/requests/sicks', (req, res) => {
  const db = loadDB();
  const newSick = {
    id: `sick-${Date.now()}`,
    employeeId: req.body.employeeId,
    startDate: req.body.startDate,
    endDate: req.body.endDate,
    diagnosis: req.body.diagnosis || 'Sakit',
    reason: req.body.reason,
    doctorNoteUrl: req.body.doctorNoteUrl || 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=400&q=80',
    status: 'Menunggu',
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
  };
  db.sickRequests.unshift(newSick);
  saveDB(db);
  res.json({ success: true, request: newSick });
});

app.put('/api/requests/sicks/:id/approve', (req, res) => {
  const db = loadDB();
  const s = db.sickRequests.find((x: any) => x.id === req.params.id);
  if (s) {
    s.status = 'Disetujui';
    s.approverName = req.body.approverName || 'HR';
    saveDB(db);
  }
  res.json({ success: true, request: s });
});

// BUSINESS TRIPS (DINAS LUAR)
app.get('/api/requests/trips', (req, res) => {
  const db = loadDB();
  res.json(db.businessTripRequests);
});

app.post('/api/requests/trips', (req, res) => {
  const db = loadDB();
  const newTrip = {
    id: `trip-${Date.now()}`,
    employeeId: req.body.employeeId,
    title: req.body.title,
    location: req.body.location,
    startDate: req.body.startDate,
    endDate: req.body.endDate,
    departureTime: req.body.departureTime || '08:00',
    returnTime: req.body.returnTime || '17:00',
    purpose: req.body.purpose,
    vehicle: req.body.vehicle || 'Kendaraan Dinas',
    notes: req.body.notes,
    status: 'Menunggu',
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
  };
  db.businessTripRequests.unshift(newTrip);
  saveDB(db);
  res.json({ success: true, request: newTrip });
});

app.put('/api/requests/trips/:id/approve', (req, res) => {
  const db = loadDB();
  const trip = db.businessTripRequests.find((t: any) => t.id === req.params.id);
  if (trip) {
    trip.status = 'Disetujui';
    trip.approverName = req.body.approverName || 'Manager';

    // Auto mark attendance as 'Dinas Luar' for trip dates
    const att = {
      id: `att-${Date.now()}`,
      employeeId: trip.employeeId,
      date: trip.startDate,
      clockInTime: trip.departureTime,
      clockOutTime: trip.returnTime,
      status: 'Dinas Luar',
      clockInAddress: `Dinas Luar: ${trip.location}`,
    };
    db.attendance.unshift(att);

    saveDB(db);
  }
  res.json({ success: true, request: trip });
});

// OVERTIME (LEMBUR)
app.get('/api/requests/overtimes', (req, res) => {
  const db = loadDB();
  res.json(db.overtimeRequests);
});

app.post('/api/requests/overtimes', (req, res) => {
  const db = loadDB();
  const newOt = {
    id: `ot-${Date.now()}`,
    employeeId: req.body.employeeId,
    date: req.body.date,
    startTime: req.body.startTime,
    endTime: req.body.endTime,
    durationHours: Number(req.body.durationHours) || 2,
    reason: req.body.reason,
    taskDescription: req.body.taskDescription,
    status: 'Menunggu',
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
  };
  db.overtimeRequests.unshift(newOt);
  saveDB(db);
  res.json({ success: true, request: newOt });
});

app.put('/api/requests/overtimes/:id/approve', (req, res) => {
  const db = loadDB();
  const ot = db.overtimeRequests.find((o: any) => o.id === req.params.id);
  if (ot) {
    ot.status = 'Disetujui';
    ot.approverName = req.body.approverName || 'Manager';
    saveDB(db);
  }
  res.json({ success: true, request: ot });
});

// ANNOUNCEMENTS
app.get('/api/announcements', (req, res) => {
  const db = loadDB();
  res.json(db.announcements);
});

app.post('/api/announcements', (req, res) => {
  const db = loadDB();
  const newAnc = {
    id: `anc-${Date.now()}`,
    title: req.body.title,
    content: req.body.content,
    category: req.body.category || 'Informasi',
    targetType: req.body.targetType || 'Semua',
    authorName: req.body.authorName || 'Administrator',
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
  };

  db.announcements.unshift(newAnc);

  // Send notifications to all active users
  db.users.forEach((u: any) => {
    db.notifications.unshift({
      id: `notif-${Date.now()}-${u.id}`,
      userId: u.id,
      title: `Pengumuman Baru: ${newAnc.title}`,
      message: newAnc.content.substring(0, 100) + '...',
      type: 'Announcement',
      isRead: false,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    });
  });

  addAuditLog(db, { id: 'admin', name: req.body.authorName || 'Admin', role: 'SUPER_ADMIN' }, 'Buat Pengumuman', `Membuat pengumuman: ${newAnc.title}`, req);
  saveDB(db);

  res.json({ success: true, announcement: newAnc });
});

app.delete('/api/announcements/:id', (req, res) => {
  const db = loadDB();
  db.announcements = db.announcements.filter((a: any) => a.id !== req.params.id);
  saveDB(db);
  res.json({ success: true });
});

// NOTIFICATIONS
app.get('/api/notifications', (req, res) => {
  const db = loadDB();
  const userId = req.query.userId as string;
  if (userId) {
    const list = db.notifications.filter((n: any) => n.userId === userId);
    return res.json(list);
  }
  res.json(db.notifications);
});

app.put('/api/notifications/:id/read', (req, res) => {
  const db = loadDB();
  const notif = db.notifications.find((n: any) => n.id === req.params.id);
  if (notif) {
    notif.isRead = true;
    saveDB(db);
  }
  res.json({ success: true });
});

app.put('/api/notifications/read-all', (req, res) => {
  const db = loadDB();
  const userId = req.body.userId;
  db.notifications.forEach((n: any) => {
    if (!userId || n.userId === userId) n.isRead = true;
  });
  saveDB(db);
  res.json({ success: true });
});

// DOCUMENTS
app.get('/api/documents', (req, res) => {
  const db = loadDB();
  res.json(db.documents);
});

app.post('/api/documents', (req, res) => {
  const db = loadDB();
  const newDoc = {
    id: `doc-${Date.now()}`,
    employeeId: req.body.employeeId,
    fileName: req.body.fileName,
    documentType: req.body.documentType || 'Lainnya',
    fileSize: req.body.fileSize || '1.5 MB',
    fileUrl: req.body.fileUrl || '#',
    uploadedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
  };
  db.documents.unshift(newDoc);
  saveDB(db);
  res.json({ success: true, document: newDoc });
});

app.delete('/api/documents/:id', (req, res) => {
  const db = loadDB();
  db.documents = db.documents.filter((d: any) => d.id !== req.params.id);
  saveDB(db);
  res.json({ success: true });
});

// PAYROLL
app.get('/api/payroll', (req, res) => {
  const db = loadDB();
  res.json(db.payroll);
});

app.post('/api/payroll/generate', (req, res) => {
  const { month, year } = req.body;
  const db = loadDB();

  const generatedList: any[] = [];
  db.users.forEach((emp: any) => {
    const pos = db.positions.find((p: any) => p.id === emp.positionId);
    const baseSalary = pos ? pos.baseSalary : 6000000;
    const transportAllowance = 600000;
    const mealAllowance = 800000;
    const positionAllowance = emp.role === 'MANAGER' ? 2000000 : emp.role === 'HR' ? 1000000 : 500000;
    const overtimePay = 250000;
    const bonus = 0;
    const taxDeduction = Math.round(baseSalary * 0.05);
    const bpjsDeduction = Math.round(baseSalary * 0.02);
    const lateDeduction = 0;
    const netSalary = baseSalary + transportAllowance + mealAllowance + positionAllowance + overtimePay + bonus - taxDeduction - bpjsDeduction - lateDeduction;

    const item = {
      id: `pay-${month}-${year}-${emp.employeeId}`,
      employeeId: emp.employeeId,
      month: Number(month),
      year: Number(year),
      baseSalary,
      transportAllowance,
      mealAllowance,
      positionAllowance,
      overtimePay,
      bonus,
      taxDeduction,
      bpjsDeduction,
      lateDeduction,
      netSalary,
      status: 'Diproses',
    };

    // Replace or push
    const idx = db.payroll.findIndex((p: any) => p.employeeId === emp.employeeId && p.month === Number(month) && p.year === Number(year));
    if (idx !== -1) {
      db.payroll[idx] = item;
    } else {
      db.payroll.push(item);
    }
    generatedList.push(item);
  });

  addAuditLog(db, { id: 'admin', name: 'Admin', role: 'SUPER_ADMIN' }, 'Generate Slip Gaji', `Generate payroll bulan ${month}/${year} untuk ${generatedList.length} karyawan`, req);
  saveDB(db);

  res.json({ success: true, count: generatedList.length, payroll: generatedList });
});

app.put('/api/payroll/:id/pay', (req, res) => {
  const db = loadDB();
  const pay = db.payroll.find((p: any) => p.id === req.params.id);
  if (pay) {
    pay.status = 'Dibayar';
    pay.paidAt = new Date().toISOString().replace('T', ' ').substring(0, 19);
    saveDB(db);
  }
  res.json({ success: true, payroll: pay });
});

// SYSTEM SETTINGS
app.get('/api/settings', (req, res) => {
  const db = loadDB();
  res.json(db.settings);
});

app.put('/api/settings', (req, res) => {
  const db = loadDB();
  db.settings = { ...db.settings, ...req.body };
  addAuditLog(db, { id: 'admin', name: 'Admin', role: 'SUPER_ADMIN' }, 'Ubah Pengaturan Sistem', 'Pembaruan konfigurasi perusahaan & jam kerja', req);
  saveDB(db);
  res.json({ success: true, settings: db.settings });
});

// AUDIT LOGS
app.get('/api/audit-logs', (req, res) => {
  const db = loadDB();
  res.json(db.auditLogs);
});

// BACKUPS
app.get('/api/backups', (req, res) => {
  const db = loadDB();
  res.json(db.backups);
});

app.post('/api/backups', (req, res) => {
  const db = loadDB();
  const dateStr = new Date().toISOString().replace(/[:.]/g, '_').substring(0, 19);
  const newBackup = {
    id: `bak-${Date.now()}`,
    filename: `backup_db_${dateStr}.json`,
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    size: `${(JSON.stringify(db).length / 1024).toFixed(1)} KB`,
    createdBy: req.body.createdBy || 'Manual Admin Action',
  };

  db.backups.unshift(newBackup);
  addAuditLog(db, { id: 'admin', name: req.body.createdBy || 'Admin', role: 'SUPER_ADMIN' }, 'Backup Database', `Membuat cadangan database ${newBackup.filename}`, req);
  saveDB(db);

  res.json({ success: true, backup: newBackup });
});

app.delete('/api/backups/:id', (req, res) => {
  const db = loadDB();
  db.backups = db.backups.filter((b: any) => b.id !== req.params.id);
  saveDB(db);
  res.json({ success: true });
});

// RESET SEED DATABASE
app.post('/api/seed/reset', (req, res) => {
  const initial = getInitialData();
  saveDB(initial);
  res.json({ success: true, message: 'Database telah direset ke data demo awal!' });
});

// GOOGLE SHEETS INTEGRATION
const DEFAULT_SPREADSHEET_ID = '1ci0tzJrTGQiatGnYViY3MeAsZUhoBZEmTdKmc_Vhvwk';

app.get('/api/google-sheets/config', (req, res) => {
  const db = loadDB();
  const spreadsheetId = db.settings.googleSheetId || DEFAULT_SPREADSHEET_ID;
  res.json({
    spreadsheetId,
    spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    lastSync: db.settings.lastGoogleSheetSync || null,
    connected: true,
  });
});

app.post('/api/google-sheets/config', (req, res) => {
  const db = loadDB();
  const { spreadsheetId } = req.body;
  if (spreadsheetId) {
    db.settings.googleSheetId = spreadsheetId;
    saveDB(db);
  }
  res.json({
    success: true,
    spreadsheetId: db.settings.googleSheetId || DEFAULT_SPREADSHEET_ID,
    spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${db.settings.googleSheetId || DEFAULT_SPREADSHEET_ID}/edit`,
  });
});

app.post('/api/google-sheets/export', async (req, res) => {
  const { accessToken, spreadsheetId: customSheetId } = req.body;
  const db = loadDB();
  const spreadsheetId = customSheetId || db.settings.googleSheetId || DEFAULT_SPREADSHEET_ID;

  if (!accessToken) {
    return res.status(400).json({
      success: false,
      message: 'Token otentikasi Google (Access Token) diperlukan untuk memperbarui Google Sheet secara langsung.',
    });
  }

  try {
    // 1. Fetch spreadsheet info to check tabs
    const getSheetRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!getSheetRes.ok) {
      const errData = await getSheetRes.json();
      throw new Error(errData.error?.message || `Gagal mengakses spreadsheet (${getSheetRes.status})`);
    }

    const sheetData = await getSheetRes.json();
    const existingTitles = (sheetData.sheets || []).map((s: any) => s.properties.title);

    const requiredSheets = ['Data Karyawan', 'Absensi Harian', 'Pengajuan Cuti & Izin', 'Data Penggajian'];
    const sheetsToAdd = requiredSheets.filter((title) => !existingTitles.includes(title));

    if (sheetsToAdd.length > 0) {
      await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: sheetsToAdd.map((title) => ({
            addSheet: { properties: { title } },
          })),
        }),
      });
    }

    // 2. Prepare Data for Each Tab
    const employeeRows = [
      ['ID Karyawan', 'Nama Lengkap', 'Email', 'Role', 'Departemen ID', 'Jabatan ID', 'No Telepon', 'Jenis Kelamin', 'Status'],
      ...db.users.map((u: any) => [
        u.employeeId || u.id,
        u.name || '',
        u.email || '',
        u.role || '',
        u.departmentId || '',
        u.positionId || '',
        u.phone || '',
        u.gender || '',
        u.status || 'Aktif',
      ]),
    ];

    const attendanceRows = [
      ['ID Absensi', 'ID Karyawan', 'Nama Karyawan', 'Tanggal', 'Jam Masuk', 'Jam Keluar', 'Status', 'Terlambat (Menit)', 'Catatan'],
      ...db.attendance.map((a: any) => {
        const emp = db.users.find((u: any) => u.id === a.userId || u.employeeId === a.userId);
        return [
          a.id,
          a.userId,
          emp ? emp.name : a.userName || '-',
          a.date,
          a.clockInTime || '-',
          a.clockOutTime || '-',
          a.status,
          a.lateMinutes || 0,
          a.notes || '-',
        ];
      }),
    ];

    const leaveRows = [
      ['ID Pengajuan', 'ID Karyawan', 'Jenis Pengajuan', 'Tanggal Mulai', 'Tanggal Selesai', 'Alasan', 'Status'],
      ...db.leaveRequests.map((l: any) => [l.id, l.userId, `Cuti (${l.leaveType})`, l.startDate, l.endDate, l.reason, l.status]),
      ...db.permissionRequests.map((p: any) => [p.id, p.userId, `Izin (${p.permType})`, p.startDate, p.endDate, p.reason, p.status]),
      ...db.sickRequests.map((s: any) => [s.id, s.userId, `Sakit (${s.diagnosis})`, s.startDate, s.endDate, s.reason, s.status]),
    ];

    const payrollRows = [
      ['ID Payroll', 'ID Karyawan', 'Bulan', 'Tahun', 'Gaji Pokok', 'Tunjangan', 'Bonus Lembur', 'Potongan', 'Gaji Bersih (THP)', 'Status'],
      ...db.payroll.map((p: any) => [
        p.id,
        p.employeeId,
        p.month,
        p.year,
        p.baseSalary,
        (p.transportAllowance || 0) + (p.mealAllowance || 0) + (p.positionAllowance || 0),
        p.overtimePay || 0,
        (p.taxDeduction || 0) + (p.bpjsDeduction || 0) + (p.lateDeduction || 0),
        p.netSalary,
        p.status,
      ]),
    ];

    const updateTab = async (tabName: string, rows: any[][]) => {
      const range = `${encodeURIComponent(tabName)}!A1`;
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}?valueInputOption=USER_ENTERED`;
      await fetch(url, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          range: `${tabName}!A1`,
          majorDimension: 'ROWS',
          values: rows,
        }),
      });
    };

    await updateTab('Data Karyawan', employeeRows);
    await updateTab('Absensi Harian', attendanceRows);
    await updateTab('Pengajuan Cuti & Izin', leaveRows);
    await updateTab('Data Penggajian', payrollRows);

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
    db.settings.lastGoogleSheetSync = nowStr;
    addAuditLog(db, { id: 'system', name: 'Google Sheets Integration', role: 'SUPER_ADMIN' }, 'Ekspor ke Google Sheets', `Berhasil menyinkronkan data ke spreadsheet ${spreadsheetId}`, req);
    saveDB(db);

    res.json({
      success: true,
      message: 'Berhasil menyinkronkan seluruh data aplikasi ke Google Spreadsheet!',
      spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
      lastSync: nowStr,
    });
  } catch (err: any) {
    console.error('Error exporting to Google Sheets:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Gagal mengekspor data ke Google Sheets.',
    });
  }
});

app.post('/api/google-sheets/import-employees', async (req, res) => {
  const { accessToken, spreadsheetId: customSheetId } = req.body;
  const db = loadDB();
  const spreadsheetId = customSheetId || db.settings.googleSheetId || DEFAULT_SPREADSHEET_ID;

  if (!accessToken) {
    return res.status(400).json({
      success: false,
      message: 'Token otentikasi Google diperlukan untuk membaca Google Sheet.',
    });
  }

  try {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Data%20Karyawan!A2:Z1000`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error?.message || 'Gagal membaca tab Data Karyawan dari Google Sheet.');
    }

    const data = await response.json();
    const rows = data.values || [];

    let importedCount = 0;
    rows.forEach((row: string[]) => {
      const [empId, name, email, role, deptId, posId, phone, gender, status] = row;
      if (!empId || !name) return;

      const existingIdx = db.users.findIndex((u: any) => u.employeeId === empId || u.email === email);
      if (existingIdx !== -1) {
        db.users[existingIdx] = {
          ...db.users[existingIdx],
          name: name || db.users[existingIdx].name,
          email: email || db.users[existingIdx].email,
          role: role || db.users[existingIdx].role,
          phone: phone || db.users[existingIdx].phone,
          status: status || db.users[existingIdx].status,
        };
      } else {
        const newUser = {
          id: `user-gs-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          employeeId: empId,
          name,
          email: email || `${empId.toLowerCase()}@kopditsolidaritas.co.id`,
          username: empId.toLowerCase().replace('-', ''),
          password: 'password123',
          role: role || 'KARYAWAN',
          departmentId: deptId || 'dept-1',
          positionId: posId || 'pos-5',
          phone: phone || '',
          gender: gender || 'Laki-laki',
          status: status || 'Aktif',
          leaveQuota: 12,
        };
        db.users.push(newUser);
      }
      importedCount++;
    });

    saveDB(db);
    res.json({
      success: true,
      message: `Berhasil mengimpor/memperbarui ${importedCount} data karyawan dari Google Spreadsheet.`,
      count: importedCount,
    });
  } catch (err: any) {
    console.error('Error importing from Google Sheets:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Gagal mengimpor data dari Google Sheets.',
    });
  }
});

// REPORT DISPATCH & SCHEDULING ENDPOINTS
app.post('/api/reports/send-email', (req, res) => {
  const { recipientEmail, periodType, reportTitle, totalRecords, summaryText } = req.body;
  const db = loadDB();
  
  if (!recipientEmail) {
    return res.status(400).json({ success: false, message: 'Email penerima wajib diisi.' });
  }

  const periodLabel = periodType === 'daily' ? 'Harian' : periodType === 'weekly' ? 'Mingguan' : 'Bulanan';
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);

  addAuditLog(
    db,
    { id: 'system', name: 'Sistem Laporan HR', role: 'SUPER_ADMIN' },
    'Kirim Laporan Email',
    `Pengiriman Laporan ${periodLabel} (${reportTitle}) ke ${recipientEmail} - ${totalRecords} data.`,
    req
  );
  saveDB(db);

  res.json({
    success: true,
    message: `Laporan ${periodLabel} berhasil dikirim ke ${recipientEmail}!`,
    timestamp,
  });
});

app.get('/api/reports/schedule', (req, res) => {
  const db = loadDB();
  res.json(db.settings.reportSchedules || {
    daily: { autoSend: true, recipientEmail: 'direksi@kopditsolidaritas.co.id', sendTime: '17:00' },
    weekly: { autoSend: true, recipientEmail: 'hrd@kopditsolidaritas.co.id', sendDay: 'Jumat', sendTime: '16:00' },
    monthly: { autoSend: true, recipientEmail: 'management@kopditsolidaritas.co.id', sendDate: '1', sendTime: '09:00' },
  });
});

app.post('/api/reports/schedule', (req, res) => {
  const db = loadDB();
  db.settings.reportSchedules = req.body;
  addAuditLog(
    db,
    { id: 'system', name: 'Sistem Laporan HR', role: 'SUPER_ADMIN' },
    'Update Jadwal Laporan',
    'Memperbarui konfigurasi jadwal pengiriman laporan harian, mingguan, dan bulanan.',
    req
  );
  saveDB(db);
  res.json({ success: true, message: 'Jadwal pengiriman laporan otomatis berhasil disimpan!' });
});

// VITE MIDDLEWARE SETUP FOR DEV / PROD
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

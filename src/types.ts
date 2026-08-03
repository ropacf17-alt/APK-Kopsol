export type UserRole = 'SUPER_ADMIN' | 'HR' | 'MANAGER' | 'KARYAWAN';

export type EmployeeStatus = 'Aktif' | 'Cuti' | 'Nonaktif' | 'Resign';

export interface User {
  id: string;
  employeeId: string; // e.g. EMP-001
  name: string;
  email: string;
  username: string;
  role: UserRole;
  departmentId: string;
  positionId: string;
  managerId?: string;
  avatar?: string;
  phone: string;
  address: string;
  gender: 'Laki-laki' | 'Perempuan';
  birthPlace: string;
  birthDate: string;
  joinDate: string;
  status: EmployeeStatus;
  bankAccount: string;
  bankName: string;
  emergencyContact: string;
  is2FAEnabled: boolean;
  leaveQuota: number;
  leaveUsed: number;
  locationId?: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description: string;
  managerId?: string;
}

export interface Position {
  id: string;
  name: string;
  departmentId: string;
  baseSalary: number;
  level: string;
}

export interface OfficeLocation {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  isDefault: boolean;
  gpsUrl?: string;
}

export interface Shift {
  id: string;
  name: string;
  startTime: string; // "08:00"
  endTime: string;   // "17:00"
  breakMinutes: number;
  isNightShift?: boolean;
  isFlexible?: boolean;
}

export interface Schedule {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  shiftId: string;
  isOffDay: boolean;
}

export type ClockInStatus = 'Tepat Waktu' | 'Terlambat';
export type ClockOutStatus = 'Normal' | 'Pulang Cepat' | 'Lembur';
export type AttendanceOverallStatus = 'Hadir' | 'Terlambat' | 'Izin' | 'Sakit' | 'Cuti' | 'Dinas Luar' | 'Belum Absen' | 'Libur';

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  clockInTime?: string; // HH:mm:ss
  clockInLatitude?: number;
  clockInLongitude?: number;
  clockInAddress?: string;
  clockInPhoto?: string;
  clockInIp?: string;
  clockInDevice?: string;
  clockInStatus?: ClockInStatus;
  
  clockOutTime?: string;
  clockOutLatitude?: number;
  clockOutLongitude?: number;
  clockOutAddress?: string;
  clockOutPhoto?: string;
  clockOutIp?: string;
  clockOutDevice?: string;
  clockOutStatus?: ClockOutStatus;

  workDurationMinutes?: number;
  lateMinutes?: number;
  earlyDepartureMinutes?: number;
  overtimeMinutes?: number;

  status: AttendanceOverallStatus;
  locationId?: string;

  isManual?: boolean;
  manualNote?: string;
  modifiedBy?: string;
  modifiedAt?: string;
}

export type RequestStatus = 'Menunggu' | 'Disetujui' | 'Ditolak' | 'Dibatalkan';

export interface LeaveRequest {
  id: string;
  employeeId: string;
  leaveType: 'Cuti Tahunan' | 'Cuti Melahirkan' | 'Cuti Menikah' | 'Cuti Alasan Penting';
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  attachmentUrl?: string;
  status: RequestStatus;
  currentApprovalLevel?: number;
  approverId?: string;
  approverName?: string;
  rejectionReason?: string;
  createdAt: string;
}

export interface PermissionRequest {
  id: string;
  employeeId: string;
  permissionType: 'Keperluan Keluarga' | 'Urusan Pribadi' | 'Izin Terlambat' | 'Izin Pulang Cepat' | 'Urusan Kantor' | 'Lainnya';
  startDate: string;
  endDate: string;
  reason: string;
  attachmentUrl?: string;
  status: RequestStatus;
  approverId?: string;
  approverName?: string;
  rejectionReason?: string;
  createdAt: string;
}

export interface SickRequest {
  id: string;
  employeeId: string;
  startDate: string;
  endDate: string;
  diagnosis?: string;
  reason: string;
  doctorNoteUrl?: string;
  status: RequestStatus;
  approverId?: string;
  approverName?: string;
  rejectionReason?: string;
  createdAt: string;
}

export interface BusinessTripRequest {
  id: string;
  employeeId: string;
  title: string;
  location: string;
  startDate: string;
  endDate: string;
  departureTime?: string;
  returnTime?: string;
  purpose: string;
  vehicle?: string;
  notes?: string;
  attachmentUrl?: string;
  status: RequestStatus;
  approverId?: string;
  approverName?: string;
  rejectionReason?: string;
  createdAt: string;
}

export interface OvertimeRequest {
  id: string;
  employeeId: string;
  date: string;
  startTime: string;
  endTime: string;
  durationHours: number;
  reason: string;
  taskDescription: string;
  status: RequestStatus;
  approverId?: string;
  approverName?: string;
  rejectionReason?: string;
  createdAt: string;
}

export interface ProfileUpdateRequest {
  id: string;
  employeeId: string;
  phone?: string;
  email?: string;
  address?: string;
  bankAccount?: string;
  bankName?: string;
  emergencyContact?: string;
  status: RequestStatus;
  requestedAt: string;
  processedAt?: string;
}

export type DocumentType = 'KTP' | 'KK' | 'NPWP' | 'Ijazah' | 'Sertifikat' | 'Kontrak Kerja' | 'Surat Keterangan' | 'Surat Dokter' | 'SK Jabatan' | 'Lainnya';

export interface EmployeeDocument {
  id: string;
  employeeId: string;
  documentName: string;
  fileName?: string;
  category: DocumentType;
  documentType?: DocumentType;
  fileSize?: string;
  fileUrl: string;
  uploadDate: string;
  status: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: string;
  targetType?: string;
  targetValue?: string;
  authorName: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'Approval' | 'Announcement' | 'Attendance' | 'System';
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export interface PayrollRecord {
  id: string;
  employeeId: string;
  period: string;
  month?: number;
  year?: number;
  baseSalary: number;
  allowances: number;
  overtimePay: number;
  deductions: number;
  netSalary: number;
  status: 'Draft' | 'Diproses' | 'Dibayar';
  paymentDate: string;
}

export type PayrollItem = PayrollRecord;

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  activity: string;
  timestamp: string;
  ipAddress: string;
  device: string;
  details: string;
}

export interface DatabaseBackup {
  id: string;
  filename: string;
  createdAt: string;
  size: string;
  createdBy: string;
}

export interface CompanySettings {
  companyName: string;
  companyLogo?: string;
  email: string;
  phone: string;
  address: string;
  lateToleranceMinutes: number;
  lateDeductionPerMinute: number;
}

export type SystemSettings = CompanySettings;

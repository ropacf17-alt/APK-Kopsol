import {
  User,
  Department,
  Position,
  OfficeLocation,
  Shift,
  AttendanceRecord,
  LeaveRequest,
  PermissionRequest,
  SickRequest,
  BusinessTripRequest,
  OvertimeRequest,
  Announcement,
  AppNotification,
  EmployeeDocument,
  PayrollRecord,
  PayrollItem,
  AuditLog,
  DatabaseBackup,
  SystemSettings,
  CompanySettings,
} from '../types';

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Terjadi kesalahan pada server.');
  }
  return data;
}

export const api = {
  // Auth
  login: (credential: string, password: string) =>
    fetchJSON<{ success: boolean; user: User; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ credential, password }),
    }),

  forgotPassword: (email: string) =>
    fetchJSON<{ success: boolean; message: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  // Employees
  getEmployees: () => fetchJSON<User[]>('/api/employees'),
  createEmployee: (data: Partial<User>) =>
    fetchJSON<{ success: boolean; employee: User }>('/api/employees', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateEmployee: (id: string, data: Partial<User>) =>
    fetchJSON<{ success: boolean; employee: User }>(`/api/employees/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteEmployee: (id: string) =>
    fetchJSON<{ success: boolean; message?: string }>(`/api/employees/${id}`, { method: 'DELETE' }),

  // Departments
  getDepartments: () => fetchJSON<Department[]>('/api/departments'),
  createDepartment: (data: Partial<Department>) =>
    fetchJSON<{ success: boolean; department: Department }>('/api/departments', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateDepartment: (id: string, data: Partial<Department>) =>
    fetchJSON<{ success: boolean; department: Department }>(`/api/departments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteDepartment: (id: string) =>
    fetchJSON<{ success: boolean }>(`/api/departments/${id}`, { method: 'DELETE' }),

  // Positions
  getPositions: () => fetchJSON<Position[]>('/api/positions'),
  createPosition: (data: Partial<Position>) =>
    fetchJSON<{ success: boolean; position: Position }>('/api/positions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updatePosition: (id: string, data: Partial<Position>) =>
    fetchJSON<{ success: boolean; position: Position }>(`/api/positions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  // Locations & Shifts
  getLocations: () => fetchJSON<OfficeLocation[]>('/api/locations'),
  createLocation: (data: Partial<OfficeLocation>) =>
    fetchJSON<{ success: boolean; location: OfficeLocation }>('/api/locations', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateLocation: (id: string, data: Partial<OfficeLocation>) =>
    fetchJSON<{ success: boolean; location: OfficeLocation }>(`/api/locations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteLocation: (id: string) =>
    fetchJSON<{ success: boolean; message?: string }>(`/api/locations/${id}`, {
      method: 'DELETE',
    }),
  getShifts: () => fetchJSON<Shift[]>('/api/shifts'),
  createShift: (data: Partial<Shift>) =>
    fetchJSON<{ success: boolean; shift: Shift }>('/api/shifts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Attendance & GPS
  getAttendance: () => fetchJSON<AttendanceRecord[]>('/api/attendance'),
  clockIn: (data: { employeeId: string; latitude: number; longitude: number; photoUrl: string; address?: string; locationId?: string }) =>
    fetchJSON<{ success: boolean; message: string; attendance: AttendanceRecord }>('/api/attendance/clock-in', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  clockOut: (data: { employeeId: string; latitude: number; longitude: number; photoUrl: string; address?: string }) =>
    fetchJSON<{ success: boolean; message: string; attendance: AttendanceRecord }>('/api/attendance/clock-out', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  manualCorrection: (data: { employeeId: string; date: string; clockInTime?: string; clockOutTime?: string; status?: string; reason: string; adminName: string }) =>
    fetchJSON<{ success: boolean; message: string; attendance: AttendanceRecord }>('/api/attendance/manual-correction', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Requests
  getLeaves: () => fetchJSON<LeaveRequest[]>('/api/requests/leaves'),
  createLeave: (data: Partial<LeaveRequest>) =>
    fetchJSON<{ success: boolean; request: LeaveRequest }>('/api/requests/leaves', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  approveLeave: (id: string, approverName: string) =>
    fetchJSON<{ success: boolean; request: LeaveRequest }>(`/api/requests/leaves/${id}/approve`, {
      method: 'PUT',
      body: JSON.stringify({ approverName }),
    }),
  rejectLeave: (id: string, rejectionReason: string, approverName: string) =>
    fetchJSON<{ success: boolean; request: LeaveRequest }>(`/api/requests/leaves/${id}/reject`, {
      method: 'PUT',
      body: JSON.stringify({ rejectionReason, approverName }),
    }),

  getPermissions: () => fetchJSON<PermissionRequest[]>('/api/requests/permissions'),
  createPermission: (data: Partial<PermissionRequest>) =>
    fetchJSON<{ success: boolean; request: PermissionRequest }>('/api/requests/permissions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  approvePermission: (id: string, approverName: string) =>
    fetchJSON<{ success: boolean; request: PermissionRequest }>(`/api/requests/permissions/${id}/approve`, {
      method: 'PUT',
      body: JSON.stringify({ approverName }),
    }),

  getSicks: () => fetchJSON<SickRequest[]>('/api/requests/sicks'),
  createSick: (data: Partial<SickRequest>) =>
    fetchJSON<{ success: boolean; request: SickRequest }>('/api/requests/sicks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  approveSick: (id: string, approverName: string) =>
    fetchJSON<{ success: boolean; request: SickRequest }>(`/api/requests/sicks/${id}/approve`, {
      method: 'PUT',
      body: JSON.stringify({ approverName }),
    }),

  getTrips: () => fetchJSON<BusinessTripRequest[]>('/api/requests/trips'),
  createTrip: (data: Partial<BusinessTripRequest>) =>
    fetchJSON<{ success: boolean; request: BusinessTripRequest }>('/api/requests/trips', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  approveTrip: (id: string, approverName: string) =>
    fetchJSON<{ success: boolean; request: BusinessTripRequest }>(`/api/requests/trips/${id}/approve`, {
      method: 'PUT',
      body: JSON.stringify({ approverName }),
    }),

  getOvertimes: () => fetchJSON<OvertimeRequest[]>('/api/requests/overtimes'),
  createOvertime: (data: Partial<OvertimeRequest>) =>
    fetchJSON<{ success: boolean; request: OvertimeRequest }>('/api/requests/overtimes', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  approveOvertime: (id: string, approverName: string) =>
    fetchJSON<{ success: boolean; request: OvertimeRequest }>(`/api/requests/overtimes/${id}/approve`, {
      method: 'PUT',
      body: JSON.stringify({ approverName }),
    }),

  // Announcements & Notifications
  getAnnouncements: () => fetchJSON<Announcement[]>('/api/announcements'),
  createAnnouncement: (data: Partial<Announcement>) =>
    fetchJSON<{ success: boolean; announcement: Announcement }>('/api/announcements', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  deleteAnnouncement: (id: string) =>
    fetchJSON<{ success: boolean }>(`/api/announcements/${id}`, { method: 'DELETE' }),

  getNotifications: (userId?: string) =>
    fetchJSON<AppNotification[]>(`/api/notifications${userId ? `?userId=${userId}` : ''}`),
  markNotificationRead: (id: string) =>
    fetchJSON<{ success: boolean }>(`/api/notifications/${id}/read`, { method: 'PUT' }),
  markAllNotificationsRead: (userId?: string) =>
    fetchJSON<{ success: boolean }>('/api/notifications/read-all', {
      method: 'PUT',
      body: JSON.stringify({ userId }),
    }),

  // Documents
  getDocuments: () => fetchJSON<EmployeeDocument[]>('/api/documents'),
  createDocument: (data: Partial<EmployeeDocument>) =>
    fetchJSON<{ success: boolean; document: EmployeeDocument }>('/api/documents', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  deleteDocument: (id: string) =>
    fetchJSON<{ success: boolean }>(`/api/documents/${id}`, { method: 'DELETE' }),

  // Payroll
  getPayroll: () => fetchJSON<PayrollRecord[]>('/api/payroll'),
  getPayrolls: () => fetchJSON<PayrollRecord[]>('/api/payroll'),
  generatePayroll: (month: number, year: number) =>
    fetchJSON<{ success: boolean; count: number; payroll: PayrollRecord[] }>('/api/payroll/generate', {
      method: 'POST',
      body: JSON.stringify({ month, year }),
    }),
  payPayroll: (id: string) =>
    fetchJSON<{ success: boolean; payroll: PayrollRecord }>(`/api/payroll/${id}/pay`, { method: 'PUT' }),

  // System Settings, Audit Logs, Backups
  getSettings: () => fetchJSON<CompanySettings>('/api/settings'),
  updateSettings: (data: Partial<CompanySettings>) =>
    fetchJSON<{ success: boolean; settings: CompanySettings }>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  getAuditLogs: () => fetchJSON<AuditLog[]>('/api/audit-logs'),

  getBackups: () => fetchJSON<DatabaseBackup[]>('/api/backups'),
  createBackup: (createdBy?: string) =>
    fetchJSON<{ success: boolean; backup: DatabaseBackup }>('/api/backups', {
      method: 'POST',
      body: JSON.stringify({ createdBy }),
    }),

  resetDatabase: () =>
    fetchJSON<{ success: boolean; message: string }>('/api/seed/reset', { method: 'POST' }),

  // Google Sheets Integration
  getGoogleSheetConfig: () =>
    fetchJSON<{ spreadsheetId: string; spreadsheetUrl: string; lastSync: string | null; connected: boolean }>('/api/google-sheets/config'),

  updateGoogleSheetConfig: (spreadsheetId: string) =>
    fetchJSON<{ success: boolean; spreadsheetId: string; spreadsheetUrl: string }>('/api/google-sheets/config', {
      method: 'POST',
      body: JSON.stringify({ spreadsheetId }),
    }),

  exportToGoogleSheets: (accessToken: string, spreadsheetId?: string) =>
    fetchJSON<{ success: boolean; message: string; spreadsheetUrl: string; lastSync: string }>('/api/google-sheets/export', {
      method: 'POST',
      body: JSON.stringify({ accessToken, spreadsheetId }),
    }),

  importFromGoogleSheets: (accessToken: string, spreadsheetId?: string) =>
    fetchJSON<{ success: boolean; message: string; count: number }>('/api/google-sheets/import-employees', {
      method: 'POST',
      body: JSON.stringify({ accessToken, spreadsheetId }),
    }),

  // Report Dispatch & Scheduling
  sendReportEmail: (data: { recipientEmail: string; periodType: string; reportTitle: string; totalRecords: number; summaryText: string }) =>
    fetchJSON<{ success: boolean; message: string; timestamp: string }>('/api/reports/send-email', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getReportSchedules: () =>
    fetchJSON<any>('/api/reports/schedule'),

  updateReportSchedules: (schedules: any) =>
    fetchJSON<{ success: boolean; message: string }>('/api/reports/schedule', {
      method: 'POST',
      body: JSON.stringify(schedules),
    }),
};

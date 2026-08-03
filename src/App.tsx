import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { MobileNav } from './components/MobileNav';

// Pages
import { EmployeeDashboard } from './pages/EmployeeDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AttendancePage } from './pages/AttendancePage';
import { AttendanceHistoryPage } from './pages/AttendanceHistoryPage';
import { AttendanceMonitoringPage } from './pages/AttendanceMonitoringPage';
import { SubmissionsPage } from './pages/SubmissionsPage';
import { ApprovalsPage } from './pages/ApprovalsPage';
import { EmployeeManagementPage } from './pages/EmployeeManagementPage';
import { DepartmentPositionPage } from './pages/DepartmentPositionPage';
import { LocationShiftPage } from './pages/LocationShiftPage';
import { SchedulePage } from './pages/SchedulePage';
import { PayrollPage } from './pages/PayrollPage';
import { ReportsPage } from './pages/ReportsPage';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { SettingsPage } from './pages/SettingsPage';
import { GoogleSheetsPage } from './pages/GoogleSheetsPage';

export function App() {
  const { user, isAuthenticated, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 font-bold text-xs">
        Memuat Sistem Presensi Absensi HRIS...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return user?.role === 'KARYAWAN' ? (
          <EmployeeDashboard onNavigate={(tab) => setActiveTab(tab)} />
        ) : (
          <AdminDashboard onNavigate={(tab) => setActiveTab(tab)} />
        );
      case 'attendance':
        return <AttendancePage />;
      case 'history':
        return <AttendanceHistoryPage />;
      case 'monitoring':
        return <AttendanceMonitoringPage />;
      case 'requests':
        return <SubmissionsPage />;
      case 'approvals':
        return <ApprovalsPage />;
      case 'employees':
        return <EmployeeManagementPage />;
      case 'departments':
        return <DepartmentPositionPage />;
      case 'locations':
        return <LocationShiftPage />;
      case 'schedule':
        return <SchedulePage />;
      case 'payroll':
        return <PayrollPage />;
      case 'reports':
        return <ReportsPage />;
      case 'announcements':
        return <AnnouncementsPage />;
      case 'documents':
        return <DocumentsPage />;
      case 'settings':
        return <SettingsPage />;
      case 'google-sheets':
        return <GoogleSheetsPage />;
      default:
        return user?.role === 'KARYAWAN' ? (
          <EmployeeDashboard onNavigate={(tab) => setActiveTab(tab)} />
        ) : (
          <AdminDashboard onNavigate={(tab) => setActiveTab(tab)} />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Top Bar Header */}
      <Header />

      <div className="flex-1 flex overflow-hidden">
        {/* Left Responsive Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Main Workspace Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {renderContent()}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

export default App;

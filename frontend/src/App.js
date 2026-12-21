import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import CheckInPage from './pages/CheckInPage';
import EmailDashboard from './pages/EmailDashboard';
import EmailPage from './pages/EmailPage';
import EnhancedTenderPage from './pages/EnhancedTenderPage';
import InvoicePage from './pages/InvoicePage';
import WhatsAppPage from './pages/WhatsAppPage';
import PerformancePage from './pages/PerformancePage';
import SettingsPage from './pages/SettingsPage';
import UserManagementPage from './pages/UserManagementPage';
import SyncMonitorPage from './pages/SyncMonitorPage';
import BookkeepingPage from './pages/BookkeepingPage';
import DocumentCompliancePage from './pages/DocumentCompliancePage';
import LocationTrackingPage from './pages/LocationTrackingPage';
import CommandCentre from './components/CommandCentre';
import InboxPage from './pages/InboxPage';
import MyDayPage from './pages/MyDayPage';
import CalendarPage from './pages/CalendarPage';
import ScoreboardPage from './pages/ScoreboardPage';
import ProjectsPage from './pages/ProjectsPage';
import ClientsPage from './pages/ClientsPage';
import TendersPage from './pages/TendersPage';
import FinancePage from './pages/FinancePage';
import PeoplePage from './pages/PeoplePage';
import DocumentsPage from './pages/DocumentsPage';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

function AppContent() {
  const [activeTab, setActiveTab] = useState('admin');
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  return (
    <div className="app">
      {!isLoginPage && <Header />}
      <div className={`app-container ${isLoginPage ? 'login-layout' : ''}`}>
        {!isLoginPage && <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />}
        <main className={`main-content ${isLoginPage ? 'login-main' : ''}`}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/"
              element={

                  <CommandCentre />

              }
            />
            <Route
              path="/command-centre"
              element={

                  <CommandCentre />

              }
            />
            <Route
              path="/admin"
              element={

                  <AdminDashboard />

              }
            />
            <Route
              path="/dashboard"
              element={

                  <EmployeeDashboard />

              }
            />
            <Route
              path="/check-in"
              element={

                  <CheckInPage />

              }
            />
            <Route
              path="/inbox"
              element={

                  <InboxPage />

              }
            />
            <Route
              path="/my-day"
              element={

                  <MyDayPage />

              }
            />
            <Route
              path="/calendar"
              element={

                  <CalendarPage />

              }
            />
            <Route
              path="/scoreboard"
              element={

                  <ScoreboardPage />

              }
            />
            <Route
              path="/email"
              element={
                
                  <EmailPage />
                
              }
            />
            <Route
              path="/tenders"
              element={<EnhancedTenderPage />}
            />
            <Route
              path="/invoices"
              element={
                
                  <InvoicePage />
                
              }
            />
            <Route
              path="/whatsapp"
              element={
                
                  <WhatsAppPage />
                
              }
            />
            <Route
              path="/performance"
              element={
                
                  <PerformancePage />
                
              }
            />
            <Route
              path="/settings"
              element={
                
                  <SettingsPage />
                
              }
            />
            <Route
              path="/users"
              element={
                
                  <UserManagementPage />
                
              }
            />
            <Route
              path="/sync-monitor"
              element={
                
                  <SyncMonitorPage />
                
              }
            />
            <Route
              path="/bookkeeping"
              element={
                
                  <BookkeepingPage />
                
              }
            />
            <Route
              path="/compliance"
              element={

                  <DocumentCompliancePage />

              }
            />
            <Route
              path="/location-tracking"
              element={

                  <LocationTrackingPage />

              }
            />
            <Route
              path="/projects"
              element={

                  <ProjectsPage />

              }
            />
            <Route
              path="/clients"
              element={

                  <ClientsPage />

              }
            />
            <Route
              path="/bids"
              element={

                  <TendersPage />

              }
            />
            <Route
              path="/finance"
              element={

                  <FinancePage />

              }
            />
            <Route
              path="/people"
              element={

                  <PeoplePage />

              }
            />
            <Route
              path="/documents"
              element={

                  <DocumentsPage />

              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;

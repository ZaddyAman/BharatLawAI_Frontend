import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { AdminProtectedRoute } from '../components/AdminProtectedRoute';
import { LoadingFallback } from '../components/LoadingFallback';

// Lazy load all pages for better performance
const HomePage = lazy(() => import('../pages/HomePage'));
const SectionExplorerPage = lazy(() => import('../pages/SectionExplorerPage'));
const AboutPage = lazy(() => import('../pages/AboutPage'));
const LandingPage = lazy(() => import('../pages/LandingPage'));
const LegalLibraryPage = lazy(() => import('../pages/LegalLibraryPage'));
const RegisterPage = lazy(() => import('../pages/RegisterPage'));
const LoginPage = lazy(() => import('../pages/LoginPage'));
const ChatPage = lazy(() => import('../pages/ChatPage'));
const ProfilePage = lazy(() => import('../pages/ProfilePage'));
const GuidesPage = lazy(() => import('../pages/GuidesPage'));
const HowToFileFIRPage = lazy(() => import('../pages/HowToFileFIRPage'));
const HowToRegisterPropertyPage = lazy(() => import('../pages/HowToRegisterPropertyPage'));
const HowToFileConsumerComplaintPage = lazy(() => import('../pages/HowToFileConsumerComplaintPage'));
const AuthCallbackPage = lazy(() => import('../pages/AuthCallbackPage'));
const ForgotPasswordPage = lazy(() => import('../pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('../pages/ResetPasswordPage'));
const AdminDashboardPage = lazy(() => import('../pages/AdminDashboardPage'));

const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/explorer" element={<SectionExplorerPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/library" element={
          <ProtectedRoute>
            <LegalLibraryPage />
          </ProtectedRoute>
        } />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/guides" element={<GuidesPage />} />
        <Route path="/guides/how-to-file-fir" element={<HowToFileFIRPage />} />
        <Route path="/guides/how-to-register-property" element={<HowToRegisterPropertyPage />} />
        <Route path="/guides/how-to-file-consumer-complaint" element={<HowToFileConsumerComplaintPage />} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/admin" element={
          <AdminProtectedRoute>
            <AdminDashboardPage />
          </AdminProtectedRoute>
        } />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
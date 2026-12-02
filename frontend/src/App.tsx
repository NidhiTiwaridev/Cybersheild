import React from 'react';
import { Footer } from './components/Footer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { RouterProvider, useRouter } from './context/RouterContext.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { AdvisoryDetailPage } from './pages/AdvisoryDetailPage.tsx';
import { AnalystDashboardPage } from './pages/AnalystDashboardPage.tsx';
import { AnalyzerPage } from './pages/AnalyzerPage.tsx';
import { AuthPage } from './pages/AuthPage.tsx';
import { AwarenessPage } from './pages/AwarenessPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { LearningCentrePage } from './pages/LearningCentrePage.tsx';
import { ProtectionDetailPage } from './pages/ProtectionDetailPage.tsx';
import { ScamAlertsPage } from './pages/ScamAlertsPage.tsx';
import { UserDashboardPage } from './pages/UserDashboardPage.tsx';

function RouteView() {
  const { path } = useRouter();

  if (path === '/' || path === '') {
    return <HomePage />;
  }
  if (path === '/about') {
    return <AboutPage />;
  }
  if (path === '/analyzer') {
    return <AnalyzerPage />;
  }
  if (path === '/learning') {
    return <LearningCentrePage />;
  }
  if (path.startsWith('/protection/')) {
    const slug = path.replace('/protection/', '').split('/')[0];
    return <ProtectionDetailPage slug={slug} />;
  }
  if (path === '/scam-alerts') {
    return <ScamAlertsPage />;
  }
  if (path === '/awareness') {
    return <AwarenessPage />;
  }
  if (path.startsWith('/awareness/')) {
    const slug = path.replace('/awareness/', '').split('/')[0];
    return <AdvisoryDetailPage slug={slug} />;
  }
  if (path === '/contact') {
    return <ContactPage />;
  }
  if (path === '/login') {
    return <AuthPage initialMode="login" />;
  }
  if (path === '/register') {
    return <AuthPage initialMode="register" />;
  }
  if (path === '/dashboard') {
    return <UserDashboardPage />;
  }
  if (path === '/analyst') {
    return <AnalystDashboardPage />;
  }
  if (path === '/admin') {
    return <AdminDashboardPage />;
  }

  return <HomePage />;
}

export default function App() {
  return (
    <RouterProvider>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-white text-[#0D2438]">
          <Navbar />
          <div className="flex-1">
            <RouteView />
          </div>
          <Footer />
        </div>
      </AuthProvider>
    </RouterProvider>
  );
}

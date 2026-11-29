import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import AppLayout from './layouts/AppLayout.jsx';

import LandingPage from './pages/LandingPage.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import UploadWorkspace from './pages/UploadWorkspace.jsx';
import ProcessingStudio from './pages/ProcessingStudio.jsx';
import ImageHistory from './pages/ImageHistory.jsx';
import Settings from './pages/Settings.jsx';
import ArchitecturePage from './pages/ArchitecturePage.jsx';
import { Layers } from 'lucide-react';

const ArchitectureRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mb-4" />
      </div>
    );
  }

  if (user) {
    return (
      <AppLayout>
        <ArchitecturePage />
      </AppLayout>
    );
  }

  return (
    <div className="min-h-screen bg-background text-charcoal flex flex-col">
      <header className="border-b border-surface-border bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-accent text-white flex items-center justify-center font-bold shadow-sm">
              <Layers className="w-4 h-4 stroke-[2.5]" />
            </div>
            <span className="font-bold text-xl tracking-tight text-charcoal">PixelForge</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="text-sm font-semibold text-charcoal hover:text-accent transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 bg-accent hover:bg-accent-hover text-white text-sm font-semibold rounded-lg shadow-sm transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        <ArchitecturePage />
      </main>

      <footer className="mt-auto py-8 bg-white border-t border-surface-border text-xs text-muted text-center">
        <p>&copy; {new Date().getFullYear()} PixelForge Cloud Computing Platform. All rights reserved.</p>
      </footer>
    </div>
  );
};

export const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/architecture" element={<ArchitectureRoute />} />

          {/* Authenticated Workspace Routes */}
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/upload" element={<UploadWorkspace />} />
            <Route path="/studio" element={<ProcessingStudio />} />
            <Route path="/history" element={<ImageHistory />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;

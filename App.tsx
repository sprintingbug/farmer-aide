
import React from 'react';
import { HashRouter, Routes, Route, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { AuthPage } from './pages/Auth';
import { FarmerHome } from './pages/farmer/FarmerHome';
import { ScanLeaf } from './pages/farmer/ScanLeaf';
import { History } from './pages/farmer/History';
import { WeatherPage } from './pages/farmer/WeatherPage';
import { DiaryPage } from './pages/farmer/DiaryPage';
import { ProfilePage } from './pages/farmer/ProfilePage';
import { KnowledgeBase } from './pages/farmer/KnowledgeBase';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { FarmerNav } from './components/FarmerNav';

// Layouts
const FarmerLayout = () => (
  <div className="min-h-screen bg-gray-50">
    <Outlet />
    <FarmerNav />
  </div>
);

const AdminLayout = () => (
  <div className="min-h-screen bg-gray-50">
    <Outlet />
  </div>
);

const App: React.FC = () => {
  return (
    <AuthProvider>
      <LanguageProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={<AuthPage />} />
            
            {/* Farmer Routes */}
            <Route path="/farmer" element={<FarmerLayout />}>
              <Route index element={<FarmerHome />} />
              <Route path="scan" element={<ScanLeaf />} />
              <Route path="history" element={<History />} />
              <Route path="weather" element={<WeatherPage />} />
              <Route path="diary" element={<DiaryPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="knowledge" element={<KnowledgeBase />} />
            </Route>

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
            </Route>
          </Routes>
        </HashRouter>
      </LanguageProvider>
    </AuthProvider>
  );
};

export default App;

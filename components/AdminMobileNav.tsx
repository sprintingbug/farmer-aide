import React from 'react';
import { LayoutDashboard, CheckSquare, Bell, LogOut } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const AdminMobileNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { label: 'Dash', path: '/admin', icon: LayoutDashboard },
    { label: 'Validate', path: '/admin/validate', icon: CheckSquare },
    { label: 'Advisories', path: '/admin/advisories', icon: Bell },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe z-50 h-16 md:hidden flex justify-between items-center px-6">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center justify-center space-y-1 ${
              isActive(item.path) ? 'text-[#139E1C]' : 'text-gray-400'
            }`}
          >
            <Icon size={24} strokeWidth={isActive(item.path) ? 2.5 : 2} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        );
      })}
      
      <button
        onClick={handleLogout}
        className="flex flex-col items-center justify-center space-y-1 text-red-500"
      >
        <LogOut size={24} />
        <span className="text-[10px] font-medium">Logout</span>
      </button>
    </div>
  );
};
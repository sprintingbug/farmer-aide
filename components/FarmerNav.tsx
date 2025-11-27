
import React from 'react';
import { Home, ClipboardList, Camera, BookOpen, User } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export const FarmerNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { label: t('home'), path: '/farmer', icon: Home },
    { label: t('diary'), path: '/farmer/diary', icon: BookOpen },
    { label: t('scan'), path: '/farmer/scan', icon: Camera, isFab: true },
    { label: t('history'), path: '/farmer/history', icon: ClipboardList },
    { label: t('profile'), path: '/farmer/profile', icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe z-50 h-16 sm:hidden">
      <div className="flex justify-around items-center h-full px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          if (item.isFab) {
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className="relative -top-5 bg-[#139E1C] text-white p-4 rounded-full shadow-lg border-4 border-gray-50 hover:bg-[#0F8216] transition-transform active:scale-95"
              >
                <Icon size={28} />
              </button>
            );
          }
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
                isActive(item.path) ? 'text-[#139E1C]' : 'text-gray-400'
              }`}
            >
              <Icon size={22} strokeWidth={isActive(item.path) ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

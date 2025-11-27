
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage, languages } from '../../context/LanguageContext';
import { Language } from '../../types';
import { useNavigate } from 'react-router-dom';
import { LogOut, User, MapPin, Phone, Shield, HelpCircle, ChevronRight, Sprout, ClipboardList, Globe } from 'lucide-react';
import { getScans } from '../../services/mockService';
import { UserRole } from '../../types';

export const ProfilePage: React.FC = () => {
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [showLangOptions, setShowLangOptions] = useState(false);
  
  // Get quick stats
  const myScans = getScans(UserRole.FARMER, user?.id);
  const totalScans = myScans.length;
  const validatedScans = myScans.filter(s => s.status === 'validated').length;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Profile Header */}
      <div className="bg-white pb-6 pt-10 px-6 border-b border-gray-100 sticky top-0 z-30">
        <div className="flex items-center space-x-4">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-[#139E1C] border-4 border-white shadow-lg">
             <User size={40} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{user?.name}</h1>
            <div className="flex items-center text-sm text-gray-500 mt-1">
               <MapPin size={14} className="mr-1" />
               {user?.barangay}, {user?.municipality}
            </div>
            <div className="flex items-center text-sm text-gray-500 mt-0.5">
               <Phone size={14} className="mr-1" />
               {user?.mobileNumber}
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        
        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-4">
           <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm text-center">
              <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center text-[#139E1C] mx-auto mb-2">
                 <Sprout size={20} />
              </div>
              <h3 className="text-2xl font-bold text-gray-800">{totalScans}</h3>
              <p className="text-xs text-gray-500">{t('totalScans')}</p>
           </div>
           <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm text-center">
              <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 mx-auto mb-2">
                 <ClipboardList size={20} />
              </div>
              <h3 className="text-2xl font-bold text-gray-800">{validatedScans}</h3>
              <p className="text-xs text-gray-500">{t('validatedByLgu')}</p>
           </div>
        </div>

        {/* Menu Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
           
           {/* Language Selector */}
           <div className="border-b border-gray-50">
             <button 
               onClick={() => setShowLangOptions(!showLangOptions)}
               className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors text-left"
             >
                <div className="flex items-center text-gray-700">
                   <Globe size={20} className="mr-3 text-gray-400" />
                   <span className="font-medium">{t('language')}</span>
                </div>
                <div className="flex items-center">
                   <span className="text-sm text-[#139E1C] mr-2 font-medium">{languages[language]}</span>
                   <ChevronRight size={16} className={`text-gray-300 transition-transform ${showLangOptions ? 'rotate-90' : ''}`} />
                </div>
             </button>
             
             {showLangOptions && (
               <div className="bg-gray-50 px-4 py-2 space-y-1">
                 {(Object.keys(languages) as Language[]).map((langKey) => (
                   <button
                     key={langKey}
                     onClick={() => { setLanguage(langKey); setShowLangOptions(false); }}
                     className={`w-full text-left px-4 py-2 rounded-lg text-sm flex items-center justify-between ${
                       language === langKey ? 'bg-green-100 text-[#139E1C] font-bold' : 'text-gray-600 hover:bg-gray-100'
                     }`}
                   >
                     {languages[langKey]}
                     {language === langKey && <div className="w-2 h-2 rounded-full bg-[#139E1C]"></div>}
                   </button>
                 ))}
               </div>
             )}
           </div>

           <button className="w-full flex items-center justify-between p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors text-left">
              <div className="flex items-center text-gray-700">
                 <Shield size={20} className="mr-3 text-gray-400" />
                 <span className="font-medium">{t('accountSecurity')}</span>
              </div>
              <ChevronRight size={16} className="text-gray-300" />
           </button>
           <button className="w-full flex items-center justify-between p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors text-left">
              <div className="flex items-center text-gray-700">
                 <HelpCircle size={20} className="mr-3 text-gray-400" />
                 <span className="font-medium">{t('helpSupport')}</span>
              </div>
              <ChevronRight size={16} className="text-gray-300" />
           </button>
           <div className="p-4">
              <button 
                onClick={handleLogout}
                className="w-full py-3 bg-red-50 text-red-600 font-semibold rounded-lg hover:bg-red-100 transition-colors flex items-center justify-center"
              >
                <LogOut size={18} className="mr-2" /> {t('logOut')}
              </button>
           </div>
        </div>

        <div className="text-center">
           <p className="text-xs text-gray-400">{t('version')}</p>
        </div>
      </div>
    </div>
  );
};
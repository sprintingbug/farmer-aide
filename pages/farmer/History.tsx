import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { getScans } from '../../services/mockService';
import { UserRole } from '../../types';
import { format } from 'date-fns';
import { Clock, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const History: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const scans = getScans(UserRole.FARMER, user?.id);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white p-4 shadow-sm sticky top-0 z-30">
        <h1 className="font-bold text-lg text-gray-800">Scan History</h1>
      </div>

      <div className="p-4 space-y-4">
        {scans.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p>No scans yet.</p>
          </div>
        ) : (
          scans.map((scan) => (
            <div key={scan.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex space-x-4">
              <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden shrink-0">
                <img src={scan.imageUrl} alt="Scan" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                   <h3 className="font-bold text-gray-800">{scan.validatedDiagnosis || scan.aiDiagnosis}</h3>
                   <span className={`text-[10px] px-2 py-1 rounded-full border ${
                     scan.status === 'validated' 
                       ? 'bg-green-100 text-green-700 border-green-200' 
                       : 'bg-yellow-100 text-yellow-700 border-yellow-200'
                   }`}>
                     {scan.status === 'validated' ? 'VALIDATED' : 'PENDING'}
                   </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">{format(new Date(scan.date), 'MMM d, yyyy • h:mm a')}</p>
                
                {scan.status === 'validated' && (
                  <div className="mt-2 flex items-center text-xs text-green-700">
                    <CheckCircle2 size={12} className="mr-1" />
                    Validated by LGU
                  </div>
                )}
                
                {scan.status === 'pending' && (
                  <div className="mt-2 flex items-center text-xs text-yellow-700">
                    <Clock size={12} className="mr-1" />
                    Waiting for review
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
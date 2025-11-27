
import React, { useState } from 'react';
import { ArrowLeft, Search, Book, AlertTriangle, Hammer, Sprout, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getDiseases } from '../../services/mockService';
import { DiseaseInfo } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

export const KnowledgeBase: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const diseases = getDiseases(language);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDisease, setSelectedDisease] = useState<DiseaseInfo | null>(null);

  const filteredDiseases = diseases.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (d.localName && d.localName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white p-4 flex items-center shadow-sm sticky top-0 z-30">
        {selectedDisease ? (
          <button onClick={() => setSelectedDisease(null)} className="p-2 mr-2">
            <ArrowLeft size={24} className="text-gray-700" />
          </button>
        ) : (
          <button onClick={() => navigate(-1)} className="p-2 mr-2">
            <ArrowLeft size={24} className="text-gray-700" />
          </button>
        )}
        <h1 className="font-bold text-lg text-gray-800">
          {selectedDisease ? selectedDisease.name : 'Knowledge Base'}
        </h1>
      </div>

      {selectedDisease ? (
        // DETAIL VIEW
        <div className="animate-fade-in-up">
          <div className="h-64 w-full bg-gray-200 relative">
             <img 
               src={selectedDisease.imageUrl} 
               alt={selectedDisease.name} 
               className="w-full h-full object-cover"
             />
             <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                <h2 className="text-2xl font-bold text-white">{selectedDisease.name}</h2>
                {selectedDisease.localName && (
                  <p className="text-white/90 text-sm">Local Name: {selectedDisease.localName}</p>
                )}
             </div>
          </div>

          <div className="p-5 space-y-5">
             <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-800 flex items-center mb-3">
                  <AlertTriangle size={20} className="text-orange-500 mr-2" /> Symptoms
                </h3>
                <p className="text-gray-600 leading-relaxed text-sm whitespace-pre-line">
                  {selectedDisease.symptoms}
                </p>
             </div>

             <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-800 flex items-center mb-3">
                  <Sprout size={20} className="text-blue-500 mr-2" /> Causes
                </h3>
                <p className="text-gray-600 leading-relaxed text-sm whitespace-pre-line">
                  {selectedDisease.causes}
                </p>
             </div>

             <div className="bg-green-50 p-5 rounded-xl shadow-sm border border-green-100">
                <h3 className="font-bold text-green-800 flex items-center mb-3">
                  <Hammer size={20} className="text-green-600 mr-2" /> Control & Management
                </h3>
                <div className="text-green-900 leading-relaxed text-sm whitespace-pre-line">
                  {selectedDisease.control}
                </div>
             </div>
          </div>
        </div>
      ) : (
        // LIST VIEW
        <div className="p-5 space-y-4 animate-fade-in-up">
          <div className="relative">
            <Search size={20} className="absolute left-3 top-3.5 text-gray-400" />
            <input 
              type="text"
              placeholder="Search diseases..."
              className="w-full pl-10 p-3 rounded-xl border border-gray-200 focus:ring-[#139E1C] focus:border-[#139E1C] shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            {filteredDiseases.length === 0 ? (
               <div className="text-center py-12 text-gray-400">
                 <Book size={48} className="mx-auto mb-2 opacity-20" />
                 <p>No diseases found.</p>
               </div>
            ) : (
              filteredDiseases.map((disease) => (
                <div 
                  key={disease.id}
                  onClick={() => setSelectedDisease(disease)}
                  className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4 active:scale-95 transition-transform cursor-pointer"
                >
                  <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden shrink-0">
                    <img src={disease.imageUrl} alt={disease.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-800 truncate">{disease.name}</h3>
                    {disease.localName && (
                      <p className="text-xs text-[#139E1C] font-medium mb-1">{disease.localName}</p>
                    )}
                    <p className="text-xs text-gray-500 line-clamp-2">{disease.symptoms}</p>
                  </div>
                  <ChevronRight size={18} className="text-gray-300" />
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
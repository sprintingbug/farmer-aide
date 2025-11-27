import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  CloudSun,
  BookOpen,
  AlertTriangle,
  ChevronRight,
  CloudRain,
  FlaskConical,
  X,
  PlayCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getAdvisories, getDiseases } from '../../services/mockService';
import hiwoRain from './assets/hiworain.jpg';


function toEmbedUrl(url: string): string | null {
  try {
    const y = new URL(url);

    // normal watch link → convert
    if (y.hostname.includes("youtube.com") && y.searchParams.get("v")) {
      const id = y.searchParams.get("v");
      return `https://www.youtube.com/embed/${id}`;
    }

    // youtu.be short link → convert
    if (y.hostname.includes("youtu.be")) {
      const id = y.pathname.replace("/", "");
      return `https://www.youtube.com/embed/${id}`;
    }

    // already embed
    if (y.pathname.includes("/embed/")) return url;

    return null;
  } catch {
    return null;
  }
}




type Chemical = {
  id: string;
  name: string;
  type: 'Fungicide' | 'Insecticide' | 'Herbicide' | 'Fertilizer';
  activeIngredient: string;
  purpose: string;
  application: string;
  caution: string;
  useModerately: boolean;
  imageUrl: string;
  videoUrl?: string; // YouTube embed URL
};

export const FarmerHome: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const advisories = getAdvisories();
  const urgentAdvisory = advisories.find((a) => a.isUrgent);
  const diseases = getDiseases().slice(0, 3); // Get first 3 for preview

  // 🧪 Farming chemicals – sample data (replace URLs with your own later)
  const chemicals: Chemical[] = [
    {
      id: 'chem-1',
      name: 'Mancozeb',
      type: 'Fungicide',
      activeIngredient: 'Manganese ethylenebisdithiocarbamate',
      purpose:
        'Helps protect rice leaves from fungal diseases such as leaf blast and leaf spot.',
      application:
        'Apply as a protective spray before heavy rains or when disease pressure is expected. Follow label rate per hectare.',
      caution:
        'Avoid continuous repeated use on the same field. Rotate with other fungicides to prevent resistance and reduce residues.',
      useModerately: true,
      imageUrl:
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS2dXXEaRv-cctDsQeL_nr3Pe6NQBxshM-1UYIzW2tMh65oYY1Cab-J2mo8fI9A1hwVeui04hw6aTPCFCUbfg-L8iSiqwOolkWfwmhExjs&s=10',
      videoUrl: 'https://youtu.be/ZiY9Iu4Iiq4?si=roQBmrlMCzoeE_4L',
    },
    {
      id: 'chem-2',
      name: 'Lambda-cyhalothrin',
      type: 'Insecticide',
      activeIngredient: 'Pyrethroid insecticide',
      purpose:
        'Controls stem borers, leaf folders and other chewing insects that damage rice plants.',
      application:
        'Apply only when economic threshold level is reached (visible pest population or damage). Do not spray on windy days.',
      caution:
        'Highly toxic to aquatic organisms and beneficial insects. Use only when necessary and avoid spraying near fish ponds or waterways.',
      useModerately: true,
      imageUrl:
        'https://www.pomais.com/wp-content/uploads/2024/12/Lambda-cyhalothrin10EC-.webp',
      videoUrl: 'https://youtu.be/3AvVGm7DcDo?si=_2X9N5qKARYcT2Yc',
    },
    {
      id: 'chem-3',
      name: 'Urea (46-0-0)',
      type: 'Fertilizer',
      activeIngredient: 'Nitrogen (N)',
      purpose:
        'Provides nitrogen to support vigorous growth and greening of rice plants, especially during early tillering.',
      application:
        'Broadcast or incorporate in split applications based on recommended nutrient management for your area and soil test results.',
      caution:
        'Over-application can cause lodging, excessive leaf growth, and increase disease and pest pressure.',
      useModerately: true,
      imageUrl:
        'https://m.media-amazon.com/images/I/71pEh2ufcvL._SL1500_.jpg',
      videoUrl: 'https://youtu.be/i3dYLbIwdxw?si=kfjBYheK23w8t8QA',
    },
    {
      id: 'chem-4',
      name: 'Glyphosate',
      type: 'Herbicide',
      activeIngredient: 'Glyphosate isopropylamine salt',
      purpose: 'Used to control weeds before land preparation and planting.',
      application:
        'Apply as directed spray on actively growing weeds before transplanting or direct seeding. Avoid contact with rice plants.',
      caution:
        'Do not spray on standing crops. Follow buffer zones and label directions carefully. Avoid overuse to prevent weed resistance.',
      useModerately: true,
      imageUrl:
        'https://www.pomais.com/wp-content/uploads/2024/08/6-1.jpg',
      videoUrl: 'https://youtu.be/oMnrObGsZZE?si=lyepVTiDsrXYTHgM',
    },
    {
      id: 'chem-5',
      name: 'Zinc Sulfate',
      type: 'Fertilizer',
      activeIngredient: 'ZnSO₄·7H₂O',
      purpose:
        'Corrects zinc deficiency which shows as yellowing and stunting in young rice seedlings.',
      application:
        'Broadcast on soil or apply as basal during land preparation at recommended rates from your local agri office.',
      caution:
        'Use only when deficiency symptoms are observed or soil test recommends it. Excess zinc can affect other nutrients.',
      useModerately: false,
      imageUrl:
        'https://images.pexels.com/photos/1170986/pexels-photo-1170986.jpeg?auto=compress&cs=tinysrgb&w=400',
      videoUrl: 'https://www.youtube.com/embed/i4xYeBu3hr0',
    },
    {
      id: 'chem-6',
      name: 'Bacillus thuringiensis (Bt)',
      type: 'Insecticide',
      activeIngredient: 'Bacillus thuringiensis spores and toxins',
      purpose:
        'Biological control for caterpillars and leaf-feeding larvae while being safer for beneficial insects.',
      application:
        'Spray on foliage when young larvae are actively feeding. Works best when applied early in infestation.',
      caution:
        'Store properly and avoid mixing with strong chemical pesticides that may inactivate the bacteria.',
      useModerately: false,
      imageUrl:
        'https://images.pexels.com/photos/8834666/pexels-photo-8834666.jpeg?auto=compress&cs=tinysrgb&w=400',
      videoUrl: 'https://www.youtube.com/embed/yk8zR0Q2aoQ',
    },
    {
      id: 'chem-7',
      name: 'Copper Oxychloride',
      type: 'Fungicide',
      activeIngredient: 'Copper oxychloride',
      purpose:
        'Broad-spectrum fungicide used to protect rice and other crops against bacterial and fungal leaf diseases.',
      application:
        'Apply as protective spray at early signs of disease or when conditions favor disease development.',
      caution:
        'Excessive copper use can build up in soil. Avoid over-application and follow label limits.',
      useModerately: true,
      imageUrl:
        'https://images.pexels.com/photos/5411577/pexels-photo-5411577.jpeg?auto=compress&cs=tinysrgb&w=400',
      videoUrl: 'https://www.youtube.com/embed/2Lj_fZPO9vI',
    },
    {
      id: 'chem-8',
      name: 'NPK 14-14-14',
      type: 'Fertilizer',
      activeIngredient: 'Balanced N-P-K blend',
      purpose:
        'Provides a balanced supply of nitrogen, phosphorus, and potassium to support overall plant growth.',
      application:
        'Apply as basal or early side-dress based on soil test and local fertilizer recommendations.',
      caution:
        'Do not over-apply. Too much NPK can cause nutrient imbalance, salt stress, and environmental runoff.',
      useModerately: true,
      imageUrl:
        'https://images.pexels.com/photos/1198507/pexels-photo-1198507.jpeg?auto=compress&cs=tinysrgb&w=400',
      videoUrl: 'https://www.youtube.com/embed/UmEytZX1T_g',
    },
  ];

  // 📄 Pagination + Modal state for chemicals
  const [chemPage, setChemPage] = useState(0);
  const pageSize = 3;
  const totalChemPages = Math.max(1, Math.ceil(chemicals.length / pageSize));
  const paginatedChemicals = chemicals.slice(
    chemPage * pageSize,
    chemPage * pageSize + pageSize
  );

  const [selectedChemical, setSelectedChemical] = useState<Chemical | null>(null);

  const openChemicalModal = (chem: Chemical) => {
    setSelectedChemical(chem);
  };

  const closeChemicalModal = () => {
    setSelectedChemical(null);
  };

  return (
    <div className="pb-20 relative">
      {/* Header */}
      <div className="bg-[#139E1C] text-white p-6 pb-12 rounded-b-[2.5rem] shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-xl"></div>
        <div className="relative z-10 flex justify-between items-start">
          <div>
            <p className="opacity-90 text-sm">{t('greeting')},</p>
            <h1 className="text-2xl font-bold">{user?.name}</h1>
            <p className="text-sm opacity-80 flex items-center mt-1">
              <span className="mr-2">
                📍 {user?.barangay}, {user?.municipality}
              </span>
            </p>
          </div>
          {/* Mascot Image */}
          <div className="w-24 h-24 -mt-2 -mr-2 relative">
            <img
              src={hiwoRain}
              alt="Farmer Mascot"
              className="w-full h-full object-cover rounded-full border-4 border-white/20 shadow-lg"
            />
          </div>
        </div>

        {/* Weather Card Stub */}
        <div
          onClick={() => navigate('/farmer/weather')}
          className="mt-6 bg-white/20 backdrop-blur-md rounded-xl p-4 flex items-center justify-between cursor-pointer active:scale-95 transition-transform"
        >
          <div className="flex items-center">
            <CloudSun size={40} className="mr-4" />
            <div>
              <p className="font-bold text-2xl">31°C</p>
              <p className="text-sm opacity-90">Partly Cloudy</p>
            </div>
          </div>
          <div className="text-right text-xs opacity-90">
            <p>Precipitation: 10%</p>
            <p>Humidity: 65%</p>
          </div>
        </div>
      </div>

      <div className="px-5 -mt-6 relative z-20 space-y-6">
        {/* Urgent Advisory */}
        {urgentAdvisory && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 shadow-sm flex items-start space-x-3">
            <AlertTriangle className="text-red-500 shrink-0 mt-1" />
            <div>
              <h3 className="font-bold text-red-700 text-sm mb-1">
                {urgentAdvisory.title}
              </h3>
              <p className="text-xs text-red-600 line-clamp-2">
                {urgentAdvisory.content}
              </p>
            </div>
          </div>
        )}

        {/* Main Actions */}
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/farmer/weather')}
            className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center hover:shadow-md transition-shadow active:bg-gray-50"
          >
            <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 mb-3">
              <CloudRain size={28} />
            </div>
            <span className="font-bold text-gray-800">{t('weather')}</span>
            <span className="text-xs text-gray-500 mt-1">{t('weatherDesc')}</span>
          </button>

          <button
            onClick={() => navigate('/farmer/diary')}
            className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center hover:shadow-md transition-shadow active:bg-gray-50"
          >
            <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mb-3">
              <BookOpen size={28} />
            </div>
            <span className="font-bold text-gray-800">{t('farmDiary')}</span>
            <span className="text-xs text-gray-500 mt-1">
              {t('trackActivities')}
            </span>
          </button>
        </div>

        {/* Recent Updates (Knowledge Base) */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-gray-800">{t('knowledgeBase')}</h3>
            <button
              onClick={() => navigate('/farmer/knowledge')}
              className="text-xs text-[#139E1C] font-semibold flex items-center"
            >
              {t('viewAll')} <ChevronRight size={14} />
            </button>
          </div>
          <div className="space-y-3">
            {diseases.map((disease) => (
              <div
                key={disease.id}
                onClick={() => navigate('/farmer/knowledge')}
                className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer"
              >
                <div className="w-10 h-10 bg-gray-200 rounded-lg shrink-0 overflow-hidden">
                  <img
                    src={disease.imageUrl}
                    alt={disease.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    {disease.name}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {disease.localName || 'Common Rice Disease'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 🧪 Farming Chemicals */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-gray-800 flex items-center">
              <FlaskConical size={18} className="text-[#139E1C] mr-2" />
              Farming Chemicals
            </h3>
            <span className="text-[11px] text-gray-500">
              Page {chemPage + 1} of {totalChemPages}
            </span>
          </div>

          <p className="text-[11px] text-gray-500 mb-3">
            Browse common farm chemicals, their purpose, and safety reminders.
            Tap an item to view detailed usage and warnings.
          </p>

          <div className="space-y-2">
            {paginatedChemicals.map((chem) => (
              <button
                key={chem.id}
                type="button"
                onClick={() => openChemicalModal(chem)}
                className="w-full text-left p-3 rounded-lg border border-gray-100 hover:bg-gray-50 flex items-start gap-3"
              >
                <div className="w-11 h-11 rounded-md overflow-hidden bg-gray-100 shrink-0">
                  <img
                    src={chem.imageUrl}
                    alt={chem.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900">
                    {chem.name}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {chem.type} • {chem.activeIngredient}
                  </p>
                  <p className="text-[11px] text-gray-500 line-clamp-2 mt-1">
                    {chem.purpose}
                  </p>
                </div>
                {chem.useModerately && (
                  <span className="ml-2 text-[10px] font-semibold text-orange-600 bg-orange-50 px-2 py-1 rounded-full">
                    Use Moderately
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Pagination controls */}
          <div className="flex justify-between items-center mt-4">
            <button
              type="button"
              onClick={() => setChemPage((p) => Math.max(0, p - 1))}
              disabled={chemPage === 0}
              className="text-xs px-3 py-1 rounded-lg border border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() =>
                setChemPage((p) => Math.min(totalChemPages - 1, p + 1))
              }
              disabled={chemPage >= totalChemPages - 1}
              className="text-xs px-3 py-1 rounded-lg border border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Next
            </button>
          </div>

          <p className="mt-3 text-[10px] text-orange-700 bg-orange-50 border border-orange-100 rounded-lg px-3 py-2">
            ⚠️ Always read and follow the product label. Use chemicals only when
            needed, wear protective gear, and consult your local agriculture
            office for advice specific to your area.
          </p>
        </div>
      </div>

      {/* 🔍 Chemical Detail Modal */}
      {selectedChemical && (
        <div className="fixed inset-0 z-40 bg-black/40 flex items-end justify-center sm:items-center">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full max-w-md max-h-[85vh] overflow-y-auto p-5 relative">
            <button
              onClick={closeChemicalModal}
              className="absolute top-3 right-3 p-1 rounded-full hover:bg-gray-100"
            >
              <X size={18} className="text-gray-500" />
            </button>

            {/* Image */}
            <div className="mb-3 rounded-xl overflow-hidden h-36 w-full bg-gray-100">
              <img
                src={selectedChemical.imageUrl}
                alt={selectedChemical.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center mb-3 pr-8">
              <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center mr-2">
                <FlaskConical size={18} className="text-[#139E1C]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {selectedChemical.name}
                </h3>
                <p className="text-[11px] text-gray-500">
                  {selectedChemical.type} • {selectedChemical.activeIngredient}
                </p>
              </div>
            </div>

            {/* Video (if available) */}
                        {/* Video (if available) */}
            {selectedChemical.videoUrl && toEmbedUrl(selectedChemical.videoUrl || '') && (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-semibold text-gray-800 flex items-center">
                    <PlayCircle size={14} className="mr-1 text-red-500" />
                    Video Tutorial
                  </p>
                  <span className="text-[10px] text-gray-400">Source: YouTube</span>
                </div>

                <div className="rounded-xl overflow-hidden bg-black w-full h-48 sm:h-56 md:h-64">
                  <iframe
                    src={toEmbedUrl(selectedChemical.videoUrl)!}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>
            )}


            <div className="space-y-3 text-sm text-gray-700">
              <div>
                <h4 className="font-semibold text-gray-800 text-xs uppercase mb-1">
                  Purpose
                </h4>
                <p className="text-[13px] leading-relaxed">
                  {selectedChemical.purpose}
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-gray-800 text-xs uppercase mb-1">
                  Application Guide
                </h4>
                <p className="text-[13px] leading-relaxed">
                  {selectedChemical.application}
                </p>
              </div>

              <div className="bg-yellow-50 border border-yellow-100 rounded-lg p-3">
                <h4 className="font-semibold text-yellow-800 text-xs uppercase mb-1 flex items-center">
                  ⚠️ Safety & Caution
                </h4>
                <p className="text-[13px] text-yellow-900 leading-relaxed">
                  {selectedChemical.caution}
                </p>
                {selectedChemical.useModerately && (
                  <p className="mt-2 text-[11px] font-semibold text-orange-700">
                    Reminder: This chemical should be used <b>moderately</b> and
                    only when needed to avoid harm to the environment, animals,
                    and people.
                  </p>
                )}
              </div>

              <p className="text-[11px] text-gray-500 mt-2">
                Note: The information here is for general guidance only. Always
                follow the product label and consult your municipal agriculture
                office or licensed agriculturist for final recommendations.
              </p>
            </div>

            <div className="mt-4">
              <button
                onClick={closeChemicalModal}
                className="w-full text-sm font-semibold bg-[#139E1C] text-white py-2.5 rounded-xl hover:bg-green-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

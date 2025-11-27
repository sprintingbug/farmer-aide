import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Wind,
  Droplets,
  MapPin,
  Newspaper,
  Thermometer,
  ShieldAlert,
  Umbrella,
  ExternalLink,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getWeatherData, getWeatherNews } from '../../services/mockService';
import { useAuth } from '../../context/AuthContext';

export const WeatherPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [weather, setWeather] = useState<any>(null);
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // 🔍 Search-related state
  const [searchInput, setSearchInput] = useState('');
  const [activeLocation, setActiveLocation] = useState<string | undefined>(undefined);

  // 🔐 Official fallback news (no 404s)
  const fallbackNews: any[] = [
    {
      id: 'pagasa-main',
      source: 'PAGASA',
      title: 'Official PAGASA weather forecasts and advisories',
      summary:
        'View the latest weather forecasts, warnings, and advisories from DOST-PAGASA.',
      date: 'Live',
      url: 'https://www.pagasa.dost.gov.ph/',
    },
    {
      id: 'gma-weather-tracking',
      source: 'GMA Weather',
      title: 'GMA Integrated News Weather Center',
      summary:
        'Track the latest weather updates and tropical cyclone bulletins, sourced from PAGASA.',
      date: 'Live',
      url: 'https://www.gmanetwork.com/news/tracking/weather/',
    },
    {
      id: 'da-main',
      source: 'Philippine Agriculture',
      title: 'Department of Agriculture – official updates',
      summary:
        'Announcements and policy updates from the Department of Agriculture that affect farmers nationwide.',
      date: 'Live',
      url: 'https://www.da.gov.ph/',
    },
    {
      id: 'philrice-main',
      source: 'Philippine Agriculture',
      title: 'DA-PhilRice – rice research & technologies',
      summary:
        'Research, technologies, and advisories from DA-PhilRice to help rice farmers improve yield and resilience.',
      date: 'Live',
      url: 'https://www.philrice.gov.ph/',
    },
  ];

  const allowedDomains = [
    'pagasa.dost.gov.ph',
    'gmanetwork.com',
    'da.gov.ph',
    'philrice.gov.ph',
  ];

  // Helper: derive default location from user profile
  const getDefaultLocationFromUser = (): string | undefined => {
    if (user?.barangay && user?.municipality) {
      return `${user.barangay}, ${user.municipality}`;
    } else if (user?.municipality) {
      return user.municipality;
    }
    return undefined;
  };

  // 🔁 Shared loader for initial load + refresh + search
  const loadData = async (isRefresh = false, overrideLocation?: string) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      // Decide which location to use:
      // 1) explicit override (search)
      // 2) last active location
      // 3) user profile (barangay/municipality)
      let locationQuery: string | undefined =
        overrideLocation?.trim() ||
        activeLocation ||
        getDefaultLocationFromUser();

      const weatherData = await getWeatherData(locationQuery);
      let newsData: any[] = await getWeatherNews();

      const cleanNews = (Array.isArray(newsData) ? newsData : []).filter(
        (item) => {
          if (!item?.url || !item?.source) return false;
          try {
            const u = new URL(item.url);
            return allowedDomains.some((domain) => u.hostname.includes(domain));
          } catch {
            return false;
          }
        }
      );

      // If API/mock gives nothing valid, use our verified fallback list
      newsData = cleanNews.length ? cleanNews : fallbackNews;

      setWeather(weatherData);
      setNews(newsData);

      // Update activeLocation: use the query we used, or fall back to API-reported name
      if (locationQuery) {
        setActiveLocation(locationQuery);
      } else if (weatherData?.name) {
        setActiveLocation(weatherData.name);
      }
    } catch (err) {
      console.error('Failed to load weather/news:', err);
      // Safety net
      setNews([fallbackNews[0]]);
    } finally {
      if (isRefresh) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  };

  // ▶️ Initial load
  useEffect(() => {
    // Reset activeLocation when user profile changes
    setActiveLocation(undefined);
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const getPestRisks = (weather: any) => {
    if (!weather) return [];
    const risks = [];
    if (weather.main.humidity > 80 && weather.main.temp > 27) {
      risks.push({
        name: 'Rice Blast',
        level: 'High',
        color: 'text-red-600',
        bg: 'bg-red-100',
      });
      risks.push({
        name: 'Sheath Blight',
        level: 'Medium',
        color: 'text-orange-600',
        bg: 'bg-orange-100',
      });
    } else {
      risks.push({
        name: 'Stem Borer',
        level: 'Low',
        color: 'text-green-600',
        bg: 'bg-green-100',
      });
    }
    return risks;
  };

  // ✅ Manual refresh handler (uses last activeLocation or profile)
  const handleRefresh = () => {
    if (!refreshing) {
      loadData(true);
    }
  };

  // 🔍 Handle search submit
  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = searchInput.trim();
    if (!value) return;
    loadData(false, value);
  };

  if (loading || !weather) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#139E1C]"></div>
      </div>
    );
  }

  const pestRisks = getPestRisks(weather);

  // Build dynamic Windy URL using coordinates if available
  const windySrc =
    weather?.coord?.lat && weather?.coord?.lon
      ? `https://embed.windy.com/embed2.html?${weather.coord.lat},${weather.coord.lon},8`
      : 'https://embed.windy.com/embed2.html?14.6,121.0,6';

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white p-4 flex items-center justify-between shadow-sm sticky top-0 z-30">
        <div className="flex items-center">
          <button onClick={() => navigate(-1)} className="p-2 mr-2">
            <ArrowLeft size={24} className="text-gray-700" />
          </button>
          <h1 className="font-bold text-lg text-gray-800">Weather & Advisory</h1>
        </div>

        {/* 🔁 Refresh button */}
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="p-2 rounded-full hover:bg-gray-100 disabled:opacity-60 disabled:cursor-not-allowed"
          aria-label="Refresh weather and news"
        >
          {refreshing ? (
            <div className="h-4 w-4 border-2 border-[#139E1C] border-t-transparent rounded-full animate-spin" />
          ) : (
            <RotateCcw size={18} className="text-gray-700" />
          )}
        </button>
      </div>

      <div className="p-5 space-y-6">
        {/* 🔍 Search bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-2"
        >
          <div className="flex items-center flex-1 bg-gray-50 rounded-lg px-2">
            <Search size={16} className="text-gray-400 mr-1" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search location (e.g., Bay, Laguna)"
              className="w-full bg-transparent text-sm outline-none py-2"
            />
          </div>
          <button
            type="submit"
            className="text-xs font-semibold bg-[#139E1C] text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            Search
          </button>
        </form>
        <p className="text-[11px] text-gray-500 ml-1 -mt-2">
          Showing weather for <span className="font-semibold">{weather.name}</span>
          {activeLocation && activeLocation !== weather.name
            ? ` (${activeLocation})`
            : ''}
        </p>

        {/* Main Weather Card */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl p-6 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/20 rounded-full -mr-10 -mt-10 blur-xl"></div>

          <div className="flex justify-between items-start relative z-10">
            <div>
              <div className="flex items-center text-blue-100 text-sm mb-1">
                <MapPin size={14} className="mr-1" />
                {weather.name}
              </div>
              <h2 className="text-4xl font-bold">{weather.main.temp}°C</h2>
              <p className="text-lg font-medium">
                {weather.weather[0].description}
              </p>
            </div>
            <img
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt="weather icon"
              className="w-20 h-20 bg-white/20 rounded-full shadow-sm backdrop-blur-sm"
            />
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6 relative z-10">
            <div className="bg-white/20 backdrop-blur-md rounded-lg p-3 text-center">
              <Droplets size={20} className="mx-auto mb-1 text-blue-100" />
              <span className="text-xs block opacity-80">Humidity</span>
              <span className="font-bold text-sm">
                {weather.main.humidity}%
              </span>
            </div>
            <div className="bg-white/20 backdrop-blur-md rounded-lg p-3 text-center">
              <Wind size={20} className="mx-auto mb-1 text-blue-100" />
              <span className="text-xs block opacity-80">Wind</span>
              <span className="font-bold text-sm">{weather.wind.speed} m/s</span>
            </div>
            <div className="bg-white/20 backdrop-blur-md rounded-lg p-3 text-center">
              <Thermometer size={20} className="mx-auto mb-1 text-blue-100" />
              <span className="text-xs block opacity-80">Feels Like</span>
              <span className="font-bold text-sm">
                {weather.main.feels_like}°C
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Weather Map (Windy embed) */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-3 flex items-center">
            <MapPin size={18} className="mr-2 text-[#139E1C]" /> Weather Map
          </h3>

          <div className="w-full h-64 rounded-lg overflow-hidden border border-gray-200">
            <iframe
              title="Interactive Weather Map"
              src={windySrc}
              className="w-full h-full"
              style={{ border: '0' }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <p className="text-[10px] text-gray-400 mt-1 text-right">
            Data & map by windy.com
          </p>

          <p className="text-xs text-gray-500 mt-2 text-center">
            Zoom and drag the map to see rainfall, wind and other weather layers
            over your area.
          </p>
        </div>

        {/* Pest Risk Analysis */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center">
            <ShieldAlert size={18} className="mr-2 text-orange-500" /> Potential
            Pest Risks
          </h3>
          <p className="text-xs text-gray-500 mb-4">
            Based on current humidity ({weather.main.humidity}%) and
            temperature.
          </p>

          <div className="space-y-3">
            {pestRisks.map((pest: any, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-100"
              >
                <span className="font-medium text-gray-700">{pest.name}</span>
                <span
                  className={`text-xs font-bold px-2 py-1 rounded-full ${pest.bg} ${pest.color}`}
                >
                  {pest.level} Risk
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Typhoon Preparation */}
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-5">
          <div className="flex items-center mb-3">
            <Umbrella size={20} className="text-blue-600 mr-2" />
            <h3 className="font-bold text-blue-800">Typhoon Preparedness</h3>
          </div>

          <div className="space-y-2">
            <div className="flex items-start">
              <input
                type="checkbox"
                className="mt-1 mr-3 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-blue-800">
                Clear drainage canals (imburnal/kanal) to prevent flooding.
              </span>
            </div>
            <div className="flex items-start">
              <input
                type="checkbox"
                className="mt-1 mr-3 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-blue-800">
                Secure farm equipment and store harvested crops in dry areas.
              </span>
            </div>
            <div className="flex items-start">
              <input
                type="checkbox"
                className="mt-1 mr-3 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-blue-800">
                Monitor local radio/news for PAGASA updates.
              </span>
            </div>
          </div>
        </div>

        {/* Latest News */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center">
            <Newspaper size={18} className="mr-2 text-[#139E1C]" /> Latest News
          </h3>
          <div className="space-y-4">
            {news.map((item: any) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block border-b border-gray-50 last:border-0 pb-3 last:pb-0 hover:bg-gray-50 transition-colors rounded-lg p-2 -mx-2"
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="text-xs font-bold text-[#139E1C] bg-green-50 px-2 py-0.5 rounded">
                    {item.source}
                  </span>
                  <span className="text-[10px] text-gray-400 flex items-center">
                    {item.date}
                    <ExternalLink size={10} className="ml-1" />
                  </span>
                </div>
                <h4 className="font-bold text-gray-800 text-sm mb-1 leading-tight">
                  {item.title}
                </h4>
                <p className="text-xs text-gray-500 line-clamp-2">
                  {item.summary}
                </p>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

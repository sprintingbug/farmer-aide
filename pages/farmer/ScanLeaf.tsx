
import React, { useState, useRef } from 'react';
import { Camera, Upload, ArrowLeft, MapPin, Loader2, CheckCircle, ServerOff, Wifi, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { createScan } from '../../services/mockService';
import { analyzeLeafImage } from '../../services/mlIntegration';
import { ScanResult } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const ScanLeaf: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { language } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<'capture' | 'details' | 'analyzing' | 'result'>('capture');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  
  const [metadata, setMetadata] = useState({
    cropVariety: '',
    notes: '',
  });
  
  // Extend result type to include the isMock and backendSource flags
  const [result, setResult] = useState<(Partial<ScanResult> & { isMock?: boolean; backendSource?: 'tensorflow' | 'simulation' }) | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file); // Store the raw file for API upload
      
      // Create preview for UI
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImagePreview(ev.target?.result as string);
        setStep('details');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!imageFile) return;
    
    setStep('analyzing');
    try {
      // Use the integration layer (Real API or Mock)
      const mlResult = await analyzeLeafImage(imageFile, metadata, language);
      setResult(mlResult);

      // Save to local mock DB for history view
      const newScan: ScanResult = {
        id: Math.random().toString(36).substr(2, 9),
        userId: user!.id,
        imageUrl: imagePreview!, // Store the base64 preview for local display
        date: new Date().toISOString(),
        cropVariety: metadata.cropVariety,
        farmerNotes: metadata.notes,
        status: 'pending',
        aiDiagnosis: mlResult.aiDiagnosis || 'Unknown',
        aiConfidence: mlResult.aiConfidence || 0,
        aiRecommendation: mlResult.aiRecommendation || 'No recommendation',
      };
      createScan(newScan);
      
      setStep('result');
    } catch (e) {
      console.error(e);
      alert("Error analyzing image");
      setStep('details');
    }
  };

  // Helper to determine badge status
  const getStatusBadge = () => {
    if (!result) return null;

    if (result.isMock) {
      return (
        <div className="flex items-center justify-center p-2 rounded-lg text-xs font-bold uppercase tracking-wider bg-yellow-100 text-yellow-800 border border-yellow-200">
           <ServerOff size={14} className="mr-2" /> Browser Simulation (Offline)
        </div>
      );
    }

    if (result.backendSource === 'tensorflow') {
      return (
        <div className="flex items-center justify-center p-2 rounded-lg text-xs font-bold uppercase tracking-wider bg-green-100 text-green-800 border border-green-200">
           <Wifi size={14} className="mr-2" /> Live AI Model (TensorFlow)
        </div>
      );
    }

    return (
      <div className="flex items-center justify-center p-2 rounded-lg text-xs font-bold uppercase tracking-wider bg-orange-100 text-orange-800 border border-orange-200">
         <AlertTriangle size={14} className="mr-2" /> EfficientNetB0 Logic
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white p-4 flex items-center shadow-sm sticky top-0 z-30">
        <button onClick={() => navigate(-1)} className="p-2 mr-2">
          <ArrowLeft size={24} className="text-gray-700" />
        </button>
        <h1 className="font-bold text-lg">Scan Leaf</h1>
      </div>

      <div className="p-5 max-w-lg mx-auto">
        {step === 'capture' && (
          <div className="flex flex-col items-center justify-center space-y-6 mt-10">
            <div className="w-64 h-64 border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center bg-gray-100">
              <Camera size={48} className="text-gray-400" />
            </div>
            <p className="text-center text-gray-500 text-sm">
              Take a clear photo of the affected leaf.<br/>Avoid shadows and blurry images.
            </p>
            
            <div className="w-full space-y-3">
              <Button fullWidth onClick={() => fileInputRef.current?.click()}>
                <Camera className="mr-2" size={20} /> Take Photo / Upload
              </Button>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileSelect} 
              />
            </div>
          </div>
        )}

        {step === 'details' && imagePreview && (
          <div className="space-y-6">
            <div className="relative h-48 w-full rounded-xl overflow-hidden shadow-md">
              <img src={imagePreview} alt="Selected" className="w-full h-full object-cover" />
              <button 
                onClick={() => setStep('capture')}
                className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full"
              >
                <ArrowLeft size={16} />
              </button>
            </div>

            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 space-y-4">
              <h3 className="font-bold text-gray-800">Additional Information</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Crop Variety</label>
                <input
                  type="text"
                  placeholder="e.g., NSIC Rc 222"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-[#139E1C] focus:border-[#139E1C]"
                  value={metadata.cropVariety}
                  onChange={e => setMetadata({...metadata, cropVariety: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  placeholder="Describe what you see..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-[#139E1C] focus:border-[#139E1C]"
                  rows={3}
                  value={metadata.notes}
                  onChange={e => setMetadata({...metadata, notes: e.target.value})}
                />
              </div>

              <div className="flex items-center text-xs text-gray-500">
                <MapPin size={14} className="mr-1" />
                Location will be tagged automatically
              </div>
            </div>

            <Button fullWidth onClick={handleSubmit}>
              Analyze Leaf
            </Button>
          </div>
        )}

        {step === 'analyzing' && (
          <div className="flex flex-col items-center justify-center mt-20 space-y-4">
            <Loader2 size={48} className="text-[#139E1C] animate-spin" />
            <p className="font-medium text-gray-600">Analyzing leaf patterns...</p>
            <p className="text-xs text-gray-400">Connecting to {user?.role} Keras Model...</p>
          </div>
        )}

        {step === 'result' && result && (
          <div className="space-y-5 animate-fade-in-up">
            
            {/* Status Badge */}
            {getStatusBadge()}

            <div className="bg-white p-6 rounded-2xl shadow-md border-t-4 border-[#139E1C]">
              <div className="flex items-center space-x-3 mb-4">
                 <div className="bg-green-100 p-2 rounded-full">
                    <CheckCircle className="text-[#139E1C]" size={24} />
                 </div>
                 <div>
                   <p className="text-xs text-gray-500 uppercase tracking-wide">Diagnosis Result</p>
                   <h2 className="text-xl font-bold text-gray-900">{result.aiDiagnosis}</h2>
                 </div>
              </div>
              
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span>Confidence Level</span>
                  <span className="font-bold">{(result.aiConfidence! * 100).toFixed(0)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div className="bg-[#139E1C] h-2.5 rounded-full" style={{ width: `${result.aiConfidence! * 100}%` }}></div>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                <h3 className="font-semibold text-blue-800 text-sm mb-2">Recommendation:</h3>
                <p className="text-sm text-blue-700">{result.aiRecommendation}</p>
              </div>

              <p className="text-xs text-gray-400 mt-4 text-center">
                This result is pending LGU Admin validation.
              </p>
            </div>

            <Button fullWidth variant="secondary" onClick={() => navigate('/farmer/history')}>
              View in History
            </Button>
            <Button fullWidth variant="outline" onClick={() => setStep('capture')}>
              Scan Another
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

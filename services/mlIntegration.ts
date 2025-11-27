import { mockMLAnalysis } from './mockService';
import { ScanResult, Language } from '../types';

// CONFIGURATION
// Set this to true when your FastAPI backend is ready
const USE_REAL_BACKEND = true; 
const API_URL = 'http://127.0.0.1:8000/scans/analyze'; // Your FastAPI Endpoint

export interface AnalysisResult extends Partial<ScanResult> {
  isMock?: boolean;
  backendSource?: 'tensorflow' | 'simulation';
}

export const analyzeLeafImage = async (
  imageFile: File, 
  metadata: any, 
  lang: Language = 'en'
): Promise<AnalysisResult> => {
  
  if (USE_REAL_BACKEND) {
    try {
      const formData = new FormData();
      formData.append('file', imageFile);
      formData.append('cropVariety', metadata.cropVariety || '');
      formData.append('notes', metadata.notes || '');
      formData.append('language', lang);

      // Create a timeout controller to prevent hanging if backend is offline
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 second timeout

      console.log("Attempting to connect to Python Backend...");
      
      const response = await fetch(API_URL, {
        method: 'POST',
        body: formData,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`ML API Error: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("✅ Python Backend Success:", data);
      
      return {
        aiDiagnosis: data.diagnosis,
        aiConfidence: data.confidence,
        aiRecommendation: data.recommendation,
        isMock: false, // Real backend used
        backendSource: data.backend_source as 'tensorflow' | 'simulation'
      };
    } catch (error) {
      console.warn("⚠️ Connection to Python Backend failed (using Mock fallback):", error);
    }
  }

  // Fallback to Mock Service if backend is off or fails
  console.log("Using Mock/Simulation Mode");
  const mockResult = await mockMLAnalysis(imageFile, metadata, lang);
  return {
    ...mockResult,
    isMock: true // Fallback used
  };
};
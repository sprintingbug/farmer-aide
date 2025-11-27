
export enum UserRole {
  FARMER = 'farmer',
  ADMIN = 'lgu_admin'
}

export type Language = 'en' | 'tl' | 'ceb' | 'ilo';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  mobileNumber?: string; // Farmer
  email?: string; // Admin
  municipality?: string;
  barangay?: string;
  
  // Security for Recovery
  securityQuestion1?: string;
  securityAnswer1?: string;
  securityQuestion2?: string;
  securityAnswer2?: string;
}

export interface ScanResult {
  id: string;
  userId: string;
  imageUrl: string;
  date: string; // ISO string
  location?: string;
  cropVariety?: string;
  farmerNotes?: string;
  status: 'pending' | 'validated';
  
  // Machine Learning Output (Stub)
  aiDiagnosis: string;
  aiConfidence: number;
  aiRecommendation: string;

  // LGU Validation
  validatedDiagnosis?: string;
  adminNotes?: string;
  validatedAt?: string;
  validatedBy?: string;
}

export interface DiaryEntry {
  id: string;
  userId: string;
  date: string;
  title: string;
  notes: string;
  tags: string[];
}

export interface Advisory {
  id: string;
  title: string;
  content: string;
  date: string;
  isUrgent: boolean;
  targetBarangay?: string; // Optional target
}

export interface DiseaseInfo {
  id: string;
  name: string;
  localName?: string; // e.g., "Tungro"
  imageUrl: string;
  symptoms: string;
  causes: string;
  control: string;
}
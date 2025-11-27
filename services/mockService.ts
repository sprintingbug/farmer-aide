import { Advisory, DiaryEntry, ScanResult, User, UserRole, DiseaseInfo, Language } from '../types';
import { supabase } from '../lib/supabase';

// Images
import leafBlastImg from '../pages/farmer/assets/leaf_blast.jpg';
import leafBlightImg from '../pages/farmer/assets/leaf_blight.JPG';
import tungroImg from '../pages/farmer/assets/tungro_virus.jpg';

// --- CONSTANTS ---
const STORAGE_KEYS = {
  SCANS: 'farmer_scans',
  DIARY: 'farmer_diary',
  ADVISORIES: 'farmer_advisories',
  USERS: 'farmer_users' // Simulating a user DB locally
};

// Backend ML API base URL (set VITE_ML_API_URL in your .env for production)
const ML_API_BASE_URL = import.meta.env.VITE_ML_API_URL || 'http://localhost:8000';

// --- IN-MEMORY CACHE ---
let localScans: ScanResult[] = [];
let localDiary: DiaryEntry[] = [];
let localAdvisories: Advisory[] = [];
let localFarmers: User[] = [];

// --- HELPER: Mobile to Email ---
const getEmail = (mobile: string) => `${mobile}@farmeraide.app`;

// --- SYNC FUNCTION (Hybrid: Supabase -> LocalStorage -> Default) ---
export const syncData = async () => {
  console.log("🔄 Syncing data...");

  // 1. Try Loading from LocalStorage first (Fastest)
  const storedScans = localStorage.getItem(STORAGE_KEYS.SCANS);
  if (storedScans) localScans = JSON.parse(storedScans);

  const storedDiary = localStorage.getItem(STORAGE_KEYS.DIARY);
  if (storedDiary) localDiary = JSON.parse(storedDiary);

  const storedUsers = localStorage.getItem(STORAGE_KEYS.USERS);
  if (storedUsers) localFarmers = JSON.parse(storedUsers);
  
  // Initialize with at least one demo user if empty
  if (localFarmers.length === 0) {
    const demoUser: User = {
      id: 'demo-farmer-id',
      name: 'Juan Dela Cruz (Demo)',
      role: UserRole.FARMER,
      mobileNumber: '09171234567',
      municipality: 'Muñoz',
      barangay: 'Maligaya',
      securityQuestion1: 'Demo', securityAnswer1: 'Demo',
      securityQuestion2: 'Demo', securityAnswer2: 'Demo'
    };
    localFarmers.push(demoUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(localFarmers));
  }

  // 2. Try Syncing with Supabase (Background)
  try {
    const { data: s, error: sErr } = await supabase
      .from('scans')
      .select('*')
      .order('date', { ascending: false });

    if (!sErr && s && s.length > 0) {
      localScans = s.map(mapScanFromDB);
      localStorage.setItem(STORAGE_KEYS.SCANS, JSON.stringify(localScans));
    }

    const { data: f, error: fErr } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'farmer');

    if (!fErr && f && f.length > 0) {
      // Merge supabase users with local users if desired
      // For prototype simplicity, we still rely mostly on local
    }
  } catch (e) {
    console.warn("⚠️ Supabase sync failed (likely unconfigured). Using Local Storage.");
  }
};

// Initial Sync
syncData();

// --- AUTHENTICATION ---

export const mockAuth = async (
  identifier: string,
  password: string,
  type: 'mobile' | 'email'
): Promise<User> => {
  // 1. Check Local "Database" First (Fastest for Prototype)
  const localUser = localFarmers.find(u =>
    (type === 'mobile' && u.mobileNumber === identifier) ||
    (type === 'email' && u.email === identifier)
  );

  // Simple password check simulation (In real app, hash check)
  // For demo '09171234567', pass is '1234'
  if (localUser) {
    if (identifier === '09171234567' && password !== '1234') {
      throw new Error('Invalid credentials');
    }
    return localUser;
  }

  // 2. If not found locally, Try Supabase
  const email = type === 'mobile' ? getEmail(identifier) : identifier;
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (!authError && authData.user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single();
    if (profile) return mapUserFromDB(profile);
  }

  // 3. Admin Fallback
  if (identifier === 'admin@lgu.gov.ph' && password === 'admin') {
    return {
      id: 'admin',
      name: 'Admin User',
      role: UserRole.ADMIN,
      email: identifier
    };
  }

  throw new Error('User not found. Please Sign Up.');
};

export const mockSignup = async (userData: any): Promise<User> => {
  const role = userData.role || UserRole.FARMER;
  const newId = crypto.randomUUID();

  const newUser: User = {
    id: newId,
    name: userData.fullName,
    role: role,
    mobileNumber: userData.mobileNumber,
    municipality: userData.municipality,
    barangay: userData.barangay,
    securityQuestion1: userData.securityQ1,
    securityAnswer1: userData.securityA1,
    securityQuestion2: userData.securityQ2,
    securityAnswer2: userData.securityA2
  };

  // 1. Save Locally
  localFarmers.push(newUser);
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(localFarmers));

  // 2. Try Save to Supabase (Fire and Forget)
  const email = userData.email || getEmail(userData.mobileNumber);
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: userData.password
    });
    if (!error && data.user) {
      await supabase.from('profiles').insert([{
        id: data.user.id,
        role: role,
        name: userData.fullName,
        mobile_number: userData.mobileNumber,
        municipality: userData.municipality,
        barangay: userData.barangay
      }]);
    }
  } catch (e) {
    console.warn("Supabase signup skipped (Unconfigured)");
  }

  return newUser;
};

// --- DATA ACCESSORS ---

// Mappers
const mapScanFromDB = (s: any): ScanResult => ({
  id: s.id,
  userId: s.user_id,
  imageUrl: s.image_url,
  date: s.date,
  cropVariety: s.crop_variety,
  farmerNotes: s.farmer_notes,
  status: s.status,
  aiDiagnosis: s.ai_diagnosis,
  aiConfidence: s.ai_confidence,
  aiRecommendation: s.ai_recommendation,
  validatedDiagnosis: s.validated_diagnosis,
  adminNotes: s.admin_notes,
  validatedBy: s.validated_by
});

const mapUserFromDB = (p: any): User => ({
  id: p.id,
  name: p.name,
  role: p.role as UserRole,
  mobileNumber: p.mobile_number,
  municipality: p.municipality,
  barangay: p.barangay
});

export const getScans = (role: UserRole, userId?: string) => {
  if (role === UserRole.FARMER) {
    return localScans.filter(s => s.userId === userId);
  }
  return localScans;
};

export const createScan = async (scan: ScanResult) => {
  // 1. Update Local
  localScans = [scan, ...localScans];
  localStorage.setItem(STORAGE_KEYS.SCANS, JSON.stringify(localScans));
  
  // 2. Update Supabase
  try {
    await supabase.from('scans').insert([{
      user_id: scan.userId,
      image_url: scan.imageUrl,
      date: scan.date,
      crop_variety: scan.cropVariety,
      farmer_notes: scan.farmerNotes,
      status: 'pending',
      ai_diagnosis: scan.aiDiagnosis,
      ai_confidence: scan.aiConfidence,
      ai_recommendation: scan.aiRecommendation
    }]);
  } catch (e) {
    console.warn("Supabase insert skipped");
  }
};

export const validateScan = async (scanId: string, diagnosis: string, notes: string) => {
  // 1. Update Local
  localScans = localScans.map(s =>
    s.id === scanId ? { ...s, status: 'validated', validatedDiagnosis: diagnosis } : s
  );
  localStorage.setItem(STORAGE_KEYS.SCANS, JSON.stringify(localScans));
  
  // 2. Update Supabase
  try {
    await supabase.from('scans').update({
      status: 'validated',
      validated_diagnosis: diagnosis,
      admin_notes: notes,
      validated_by: 'LGU Admin',
      validated_at: new Date().toISOString()
    }).eq('id', scanId);
  } catch (e) {
    console.warn("Supabase update skipped");
  }
};

export const getFarmers = () => localFarmers;

export const getDiaryEntries = (userId: string) =>
  localDiary.filter(d => d.userId === userId);

export const addDiaryEntry = async (entry: DiaryEntry) => {
  localDiary = [entry, ...localDiary];
  localStorage.setItem(STORAGE_KEYS.DIARY, JSON.stringify(localDiary));

  try {
    await supabase.from('diary_entries').insert([{
      user_id: entry.userId,
      title: entry.title,
      notes: entry.notes,
      date: entry.date,
      tags: entry.tags
    }]);
  } catch (e) {
    console.warn("Supabase insert skipped");
  }
};

export const getAdvisories = () => localAdvisories;

export const createAdvisory = async (advisory: Advisory) => {
  localAdvisories = [advisory, ...localAdvisories];
  // Persist locally if needed, usually admin only
};

export const getStats = () => {
  return {
    totalScans: localScans.length,
    pending: localScans.filter(s => s.status === 'pending').length,
    byDisease: {
      'Bacterial Leaf Blight': localScans.filter(s =>
        (s.validatedDiagnosis || s.aiDiagnosis || '').includes('Blight')
      ).length,
      'Tungro Virus': localScans.filter(s =>
        (s.validatedDiagnosis || s.aiDiagnosis || '').includes('Tungro')
      ).length,
    }
  };
};

// --- RECOVERY UTILS ---
export const findUserByMobile = async (mobile: string): Promise<User> => {
  const user = localFarmers.find(f => f.mobileNumber === mobile);
  if (user) return user;
  
  // Fallback to supabase query
  try {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('mobile_number', mobile)
      .single();
    if (data) return mapUserFromDB(data);
  } catch (e) {}

  throw new Error("User not found");
};

export const verifySecurityAnswers = async (
  userId: string,
  a1: string,
  a2: string
): Promise<boolean> => {
  const user = localFarmers.find(f => f.id === userId);
  if (user) {
    return (
      user.securityAnswer1?.toLowerCase() === a1.toLowerCase() &&
      user.securityAnswer2?.toLowerCase() === a2.toLowerCase()
    );
  }
  return false;
};

export const resetPassword = async (userId: string, newPass: string): Promise<boolean> => {
  // In a local-only prototype, we can't easily change the password since we don't store it securely
  // But we simulate success
  return true;
};

// --- STATIC DATA ---
const diseaseDatabase = [
  {
    id: 'd1',
    imageUrl: leafBlastImg,
    en: {
      name: 'Rice Blast',
      localName: 'Abab / Mata-mata',
      symptoms: 'Diamond-shaped or spindle-shaped lesions on leaves with gray or white centers and brown margins. Can cause neck rot leading to empty panicles.',
      causes: 'Caused by fungus Magnaporthe oryzae. Favored by high nitrogen levels, high humidity, and prolonged leaf wetness.',
      control: '1. Avoid excessive nitrogen fertilizer.\n2. Maintain proper water level.\n3. Use resistant varieties.\n4. Apply fungicides if necessary.'
    },
    tl: {
      name: 'Rice Blast',
      localName: 'Abab / Mata-mata',
      symptoms: 'Mga sugat na hugis diyamante sa dahon na may kulay abo o puti sa gitna at kayumanggi sa gilid. Maaaring magdulot ng pagkabulok ng leeg ng uhay.',
      causes: 'Dulot ng fungus na Magnaporthe oryzae. Mas lumalala kapag mataas ang nitroheno, halumigmig, at laging basa ang dahon.',
      control: '1. Iwasan ang sobrang pataba (Nitrogen).\n2. Panatilihin ang tamang antas ng tubig.\n3. Gumamit ng matibay na binhi.\n4. Mag-spray ng fungicide kung kinakailangan.'
    },
    ceb: {
      name: 'Rice Blast',
      localName: 'Abab / Mata-mata',
      symptoms: 'Mga samad nga porma og diamante sa dahon nga naay abuhon o puti sa tunga. Makaingon og pagkadunot sa liog sa uhay.',
      causes: 'Tungod sa fungus nga Magnaporthe oryzae. Ganahan ni sa daghang nitrogen ug kanunay basa nga dahon.',
      control: '1. Ayaw palabi sa abono (Nitrogen).\n2. Bantayi ang saktong tubig sa basakan.\n3. Gamit og lig-on nga klase sa binhi.\n4. Gamit og fungicide kung grabe na.'
    },
    ilo: {
      name: 'Rice Blast',
      localName: 'Abab / Mata-mata',
      symptoms: 'Addaan ti sugat a kasla diamante iti bulong nga adda kolorna a dapo wenno puraw iti tengnga. Mabalin a madadael ti tengnged ti dawa.',
      causes: 'Gapuanan ti fungus a Magnaporthe oryzae. Dumakkel no sobra ti nitrogen ken kanayon a basa ti bulong.',
      control: '1. Liklikan ti sobra a panag-abono (Nitrogen).\n2. Manteneren ti husto a lebel ti danum.\n3. Agusar ti nasayaat a klase ti bin-i.\n4. Agusar ti fungicide no kasapulan.'
    }
  },
  {
    id: 'd2',
    imageUrl: leafBlightImg,
    en: {
      name: 'Bacterial Leaf Blight',
      localName: 'Kuryente / Impeksyon',
      symptoms: 'Water-soaked stripes on leaf blades that turn yellow to white. Leaves look like they have been burned or dried out.',
      causes: 'Caused by Xanthomonas oryzae. Spread by wind, rain, and irrigation water. Common in high nitrogen fields during typhoon season.',
      control: '1. Ensure proper drainage.\n2. Keep fields clean and remove weeds.\n3. Avoid high nitrogen application during wet season.\n4. Plow under rice stubble.'
    },
    tl: {
      name: 'Bacterial Leaf Blight',
      localName: 'Kuryente / Impeksyon',
      symptoms: 'Parang basang guhit sa dahon na nagiging dilaw o puti. Mukhang nasunog o natuyo ang mga dahon.',
      causes: 'Dulot ng Xanthomonas oryzae. Kumakalat sa hangin, ulan, at tubig irigasyon. Madalas sa maulan na panahon.',
      control: '1. Siguraduhing maayos ang daluyan ng tubig.\n2. Panatilihing malinis ang bukid.\n3. Iwasan ang sobrang abono (Nitrogen) kapag tag-ulan.\n4. Araruhin ang mga pinag-anihan.'
    },
    ceb: {
      name: 'Bacterial Leaf Blight',
      localName: 'Kuryente / Impeksyon',
      symptoms: 'Morag basang linya sa dahon nga mahimong dalag o puti. Ang dahon morag nasunog o nauga.',
      causes: 'Tungod sa Xanthomonas oryzae. Mukatag pinaagi sa hangin ug ulan.',
      control: '1. Tarunga ang agianan sa tubig.\n2. Limpyohi ang basakan sa mga sagbot.\n3. Ayaw palabi og nitrogen kung ting-ulan.\n4. Daruha ang mga tuod sa humay.'
    },
    ilo: {
      name: 'Bacterial Leaf Blight',
      localName: 'Kuryente / Impeksyon',
      symptoms: 'Kasla basa a garit iti bulong nga agbalin a duyaw wenno puraw. Kasla nauram wenno namaga dagiti bulong.',
      causes: 'Gapuanan ti Xanthomonas oryzae. Maiwaras babaen ti angin ken tudo.',
      control: '1. Siguraduen ti nasayaat a panagpababa ti danum.\n2. Dalusan ti talon.\n3. Liklikan ti sobra a nitrogen no tiempo ti tudo.\n4. Aradoen dagiti nagapitan.'
    }
  },
  {
    id: 'd3',
    imageUrl: tungroImg,
    en: {
      name: 'Tungro Virus',
      localName: 'Tungro',
      symptoms: 'Plants are stunted with yellow or orange-red discoloration of leaves. Reduced tillering and delayed flowering.',
      causes: 'Transmitted by Green Leafhoppers (GLH). It is a viral disease complex.',
      control: '1. Practice synchronous planting.\n2. Plant resistant varieties.\n3. Monitor and control Green Leafhopper population.\n4. Remove infected plants immediately.'
    },
    tl: {
      name: 'Tungro Virus',
      localName: 'Tungro',
      symptoms: 'Bansot ang tanim at naninilaw o nagiging kahel ang mga dahon. Kaunti ang suwi at huli ang pamumulaklak.',
      causes: 'Dala ng Green Leafhoppers (GLH). Ito ay sakit na galing sa virus.',
      control: '1. Sabayang pagtatanim sa komunidad.\n2. Magtanim ng matibay na uri.\n3. Bantayan at sugpuin ang Green Leafhoppers.\n4. Bunutin agad ang mga may sakit na tanim.'
    },
    ceb: {
      name: 'Tungro Virus',
      localName: 'Tungro',
      symptoms: 'Mubo ang tanom ug dalag o orange ang dahon. Gamay ra ang saha ug dugay mamulak.',
      causes: 'Gikan sa Green Leafhoppers (GLH). Usa kini ka virus.',
      control: '1. Dungan nga pagtanom sa lugar.\n2. Tanom og lig-on nga klase.\n3. Kontrola ang Green Leafhoppers.\n4. Ibta dayon ang mga naay sakit.'
    },
    ilo: {
      name: 'Tungro Virus',
      localName: 'Tungro',
      symptoms: 'Pandek dagiti mula ken duyaw wenno orange dagiti bulong. Bassit ti saringit ken naladaw nga agbunga.',
      causes: 'Maikat babaen ti Green Leafhoppers (GLH). Maysa a virus daytoy.',
      control: '1. Agin-inurnos a panagtuon.\n2. Agmula ti matibay a klase.\n3. Bantayan dagiti Green Leafhoppers.\n4. Pargaen dagiti addaan sakit a mula.'
    }
  },
  {
    id: 'd4',
    imageUrl: 'https://pestsofbhutan.nppc.gov.bt/wp-content/uploads/2017/03/pink-stem-borer-larvae.jpg',
    en: {
      name: 'Rice Stem Borer',
      localName: 'Abal-abal / Uod',
      symptoms: 'Deadhearts (dried central shoot) during young stage. Whiteheads (white, empty panicles) during flowering.',
      causes: 'Larvae of moths that bore into the rice stem and feed on the inner tissues.',
      control: '1. Plant synchronously.\n2. Use pheromone traps.\n3. Conserve natural enemies (wasps).\n4. Cut straw close to ground during harvest.'
    },
    tl: {
      name: 'Rice Stem Borer',
      localName: 'Abal-abal / Uod sa Puno',
      symptoms: 'Deadhearts (natuyong usbong) habang bata pa ang palay. Whiteheads (puting uhay) kapag namumulaklak.',
      causes: 'Uod ng gamu-gamo na pumapasok sa puno ng palay at kumakain sa loob.',
      control: '1. Sabayang pagtatanim.\n2. Gumamit ng pheromone traps.\n3. Huwag patayin ang mga kaibigang insekto.\n4. Putulin nang sagad ang dayami pag-ani.'
    },
    ceb: {
      name: 'Rice Stem Borer',
      localName: 'Ulod sa Puno',
      symptoms: 'Deadhearts (nauga nga udlot) samtang gamay pa. Whiteheads (puti nga uhay) inig pamulak.',
      causes: 'Ulod sa anunugba nga mosulod sa puno sa humay.',
      control: '1. Dungan nga pagtanom.\n2. Gamit og pheromone traps.\n3. Ayaw patya ang mga higalang insekto.\n4. Putla ang uhot duol sa yuta inig ani.'
    },
    ilo: {
      name: 'Rice Stem Borer',
      localName: 'Arabas / Uleg',
      symptoms: 'Deadhearts (namaga nga udlot) no bassit pay. Whiteheads (puraw nga dawa) no agbunga.',
      causes: 'Uleg ti kulibangbang nga sumrek iti puon ti pagay.',
      control: '1. Agin-inurnos a panagmula.\n2. Agusar ti pheromone traps.\n3. Saan patayen dagiti nasayaat nga insekto.\n4. I-ababa ti panag-ani ti dayami.'
    }
  },
  {
    id: 'd5',
    imageUrl: 'https://primaagrotech.com/wp-content/uploads/brown-planthopper.jpg',
    en: {
      name: 'Brown Planthopper',
      localName: 'Hanip',
      symptoms: 'Hopperburn or yellowing and drying of plants in circular patches. Plants look scorched.',
      causes: 'Sucking insect pest that removes plant sap. Also transmits Grassy Stunt Virus.',
      control: '1. Use resistant varieties.\n2. Avoid excessive nitrogen.\n3. Drain water for 3-4 days.\n4. Spray specific insecticides if threshold reached.'
    },
    tl: {
      name: 'Brown Planthopper',
      localName: 'Hanip',
      symptoms: 'Hopperburn o paninilaw at pagkatuyo ng palay na pabilog ang ayos. Mukhang nasunog ang tanim.',
      causes: 'Insektong sumisipsip ng katas ng halaman. Nagdadala rin ng sakit na Grassy Stunt.',
      control: '1. Gumamit ng matibay na binhi.\n2. Iwasan ang sobrang nitroheno.\n3. Patuyuin ang bukid ng 3-4 na araw.\n4. Mag-spray lang kung sobrang dami na.'
    },
    ceb: {
      name: 'Brown Planthopper',
      localName: 'BPH / Hanip',
      symptoms: 'Hopperburn o pagkalaya ug pagkauga sa humay. Morag nasunog ang tanom.',
      causes: 'Insekto nga mosuyop sa duga sa tanom.',
      control: '1. Gamit og lig-on nga binhi.\n2. Likayi ang sobra nga abono.\n3. Pahubasa ang tubig sulod sa 3-4 ka adlaw.\n4. Spray lang kung daghan na kaayo.'
    },
    ilo: {
      name: 'Brown Planthopper',
      localName: 'Hanip',
      symptoms: 'Hopperburn wenno panagduyaw ken panagmagan ti mula. Kasla nauram.',
      causes: 'Insekto nga agsussop ti tubbog ti mula.',
      control: '1. Agusar ti matibay nga klase.\n2. Liklikan ti sobra nga nitrogen.\n3. Pababaen ti danum ti 3-4 nga aldaw.\n4. Ag-spray laeng no kaskenan.'
    }
  },
  {
    id: 'd6',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/15/RiceSheathArk.jpg',
    en: {
      name: 'Sheath Blight',
      localName: 'Hawar sa Poche',
      symptoms: 'Oval or irregular greenish-grey spots on leaf sheaths. Lesions enlarge and coalesce, causing leaves to dry up.',
      causes: 'Fungal infection (Rhizoctonia solani). Favored by high humidity and dense planting.',
      control: '1. Observe proper plant spacing.\n2. Balanced fertilization.\n3. Drain field to reduce humidity.\n4. Remove weeds.'
    },
    tl: {
      name: 'Sheath Blight',
      localName: 'Hawar sa Poche',
      symptoms: 'Pabilog o hindi pantay na berdeng-abo na mantsa sa puno ng dahon. Lumalaki at nagdudugtong na nagpapatuyo sa dahon.',
      causes: 'Impeksyon ng fungus (Rhizoctonia). Mas malala kung siksikan ang tanim at maumido.',
      control: '1. Tamang agwat ng pagtatanim.\n2. Balanseng pag-aabono.\n3. Patuyuin ang bukid para mabawasan ang halumigmig.\n4. Tanggalin ang mga damo.'
    },
    ceb: {
      name: 'Sheath Blight',
      localName: 'Blight sa Udlot',
      symptoms: 'Lingin o dili pantay nga abuhon nga mantsa sa punoan. Modako ug mopauga sa dahon.',
      causes: 'Fungus nga Rhizoctonia. Kusog kung dasok ang tanom ug umog.',
      control: '1. Saktong distansya sa pagtanom.\n2. Balanse nga abono.\n3. Pahubasa ang tubig.\n4. Kuhaa ang mga sagbot.'
    },
    ilo: {
      name: 'Sheath Blight',
      localName: 'Blight',
      symptoms: 'Nagtimbukel wenno saan a parehas nga mantsa iti puon ti bulong. Dumakkel ken mamagmagan ti bulong.',
      causes: 'Fungus nga Rhizoctonia. Napigsa no nasamek ti mula ken naangep.',
      control: '1. Husto nga distansya ti panagmula.\n2. Balanse nga panag-abono.\n3. Pababaen ti danum.\n4. Ikkaten dagiti ruot.'
    }
  }
];

export const getDiseases = (lang: Language = 'en'): DiseaseInfo[] => {
  return diseaseDatabase.map(d => {
    const info = (d as any)[lang] || d.en;
    return { id: d.id, imageUrl: d.imageUrl, ...info };
  });
};

/**
 * Real ML analysis: sends the image to your FastAPI (or other) model backend.
 * No more hardcoded diagnosis or offline simulation.
 */
export const mockMLAnalysis = async (
  image: File,
  metadata: any,
  lang: Language = 'en'
): Promise<Partial<ScanResult>> => {
  const formData = new FormData();
  formData.append('file', image);
  if (metadata) {
    Object.entries(metadata).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });
  }
  formData.append('lang', lang);

  try {
    const response = await fetch(`${ML_API_BASE_URL}/predict`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`ML API error: ${response.status}`);
    }

    const data = await response.json();

    // Adjust these keys to match your actual FastAPI response
    return {
      aiDiagnosis: data.diagnosis,
      aiConfidence: data.confidence,
      aiRecommendation: data.recommendation,
    };
  } catch (error) {
    console.error('ML analysis failed:', error);
    // No hardcoded results; just return empty if model/connection fails
    return {};
  }
};

// --- EXTERNAL APIs ---
const OPENWEATHER_API_KEY = '40fc0bed73940fc6e13c6722f5545c24'; 
const NEWS_API_KEY = 'd74644ea77f9485d8fccaf96ca79ead6'; 

export const getWeatherData = async (locationQuery?: string) => {
  const query = locationQuery && !locationQuery.includes("undefined")
    ? locationQuery
    : "Science City of Muñoz, PH";
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${query}&appid=${OPENWEATHER_API_KEY}&units=metric`
    );
    if (!response.ok) throw new Error('Weather data fetch failed');
    return await response.json();
  } catch (error) {
    console.warn("Weather API Error:", error);
    return {
      coord: { lon: 120.98, lat: 14.59 },
      weather: [{ id: 804, main: "Clouds", description: "overcast clouds", icon: "04d" }],
      main: { temp: 29.5, feels_like: 33.2, humidity: 85, pressure: 1010 },
      wind: { speed: 12.1, deg: 120 },
      name: query,
      sys: { country: "PH" }
    };
  }
};

export const getWeatherNews = async () => {
  try {
    const response = await fetch(
      `https://newsapi.org/v2/everything?q=(agriculture OR "rice farming" OR PAGASA OR typhoon) AND Philippines&sortBy=publishedAt&pageSize=5&apiKey=${NEWS_API_KEY}`
    );
    if (!response.ok) throw new Error('News fetch failed');
    const data = await response.json();
    return data.articles.map((article: any, index: number) => ({
      id: index,
      title: article.title,
      source: article.source.name || "News",
      date: new Date(article.publishedAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric'
      }),
      summary: article.description || "Click to read more details.",
      url: article.url
    }));
  } catch (error) {
    return [];
  }
};

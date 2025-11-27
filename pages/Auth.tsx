//src/pages/Auth.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { mockAuth, mockSignup, findUserByMobile, verifySecurityAnswers, resetPassword } from '../services/mockService';
import { Phone, Mail, Lock, User, MapPin, ShieldQuestion, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { UserRole, User as UserType } from '../types';
import { signUpWithProfile } from '../services/authService';

export const AuthPage: React.FC = () => {
  const [view, setView] = useState<'login' | 'signup' | 'forgot-password'>('login');
  const [roleTab, setRoleTab] = useState<'farmer' | 'admin'>('farmer');
  
  // Login State
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  
  // Signup State
  const [signupData, setSignupData] = useState({
    fullName: '',
    mobileNumber: '',
    municipality: '',
    barangay: '',
    password: '',
    confirmPassword: '',
    securityQ1: '',
    securityA1: '',
    securityQ2: '',
    securityA2: '',
  });

  // Recovery State
  const [recoveryStep, setRecoveryStep] = useState(1);
  const [recoveryMobile, setRecoveryMobile] = useState('');
  const [recoveryUser, setRecoveryUser] = useState<UserType | null>(null);
  const [recoveryAnswers, setRecoveryAnswers] = useState({ a1: '', a2: '' });
  const [newPassword, setNewPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const securityQuestions = [
    "What is your mother's maiden name?",
    "What is the name of your favorite pet?",
    "What elementary school did you attend?",
    "What is your favorite food?",
    "What is the name of your first carabao?"
  ];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const authType = roleTab === 'farmer' ? 'mobile' : 'email';
      const user = await mockAuth(identifier, password, authType);
      login(user);
      
      if (user.role === UserRole.ADMIN) {
        navigate('/admin');
      } else {
        navigate('/farmer');
      }
    } catch (err) {
      setError('Invalid credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');

  if (signupData.password !== signupData.confirmPassword) {
    setError('Passwords do not match');
    return;
  }
  if (!signupData.securityQ1 || !signupData.securityQ2) {
    setError('Please select security questions for password recovery');
    return;
  }

  setIsLoading(true);
  try {
    // 1) Create user + profile in Supabase
    await signUpWithProfile({
      fullName: signupData.fullName,
      mobileNumber: signupData.mobileNumber,
      municipality: signupData.municipality,
      barangay: signupData.barangay,
      password: signupData.password,
    });

    // 2) Keep existing behavior for now (local mock user + login)
    const newUser = await mockSignup(signupData);
    login(newUser);
    navigate('/farmer');
  } catch (err: any) {
    console.error(err);
    setError(err.message || 'Signup failed. Please try again.');
  } finally {
    setIsLoading(false);
  }
};


  const handleSignupChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setSignupData({
      ...signupData,
      [e.target.name]: e.target.value
    });
  };

  // Recovery Handlers
  const handleFindAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const user = await findUserByMobile(recoveryMobile);
      if (user) {
        setRecoveryUser(user);
        setRecoveryStep(2);
      } else {
        setError('Mobile number not found.');
      }
    } catch (err) {
      setError('Mobile number not found.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyAnswers = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    if (!recoveryUser) return;
    
    try {
      const isValid = await verifySecurityAnswers(recoveryUser.id, recoveryAnswers.a1, recoveryAnswers.a2);
      if (isValid) {
        setRecoveryStep(3);
      } else {
        setError('Incorrect answers. Please try again.');
      }
    } catch (err) {
      setError('Verification failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    if (!recoveryUser) return;

    try {
      await resetPassword(recoveryUser.id, newPassword);
      setRecoveryStep(4); // Success view
    } catch (err) {
      setError('Failed to reset password.');
    } finally {
      setIsLoading(false);
    }
  };

  // Pre-fill for demo purposes
  const fillDemo = (role: 'farmer' | 'admin') => {
    if (role === 'farmer') {
      setRoleTab('farmer');
      setIdentifier('09171234567');
      setPassword('1234');
    } else {
      setRoleTab('admin');
      setIdentifier('admin@lgu.gov.ph');
      setPassword('admin');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Background Gradient */}
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-[#05470a] via-[#139E1C] to-[#4ade80]">
        {/* Subtle texture overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/10 to-transparent opacity-30"></div>
      </div>

      {/* Splash / Brand Header */}
      <div className="text-white text-center mb-10 animate-fade-in-up flex flex-col items-center relative z-10">
        <div className="relative mb-6 group cursor-default">
          {/* Artsy Glow */}
          <div className="absolute inset-0 bg-white/20 blur-3xl rounded-full scale-125 group-hover:scale-150 transition-transform duration-1000"></div>
          
          {/* Artsy SVG Logo */}
          <svg width="140" height="140" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="relative drop-shadow-2xl">
            <path d="M100 170C100 170 30 130 30 70C30 30 60 10 100 50C140 10 170 30 170 70C170 130 100 170 100 170Z" fill="white" fillOpacity="0.15"/>
            <path d="M100 170C100 170 40 130 40 80C40 50 60 30 90 50" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M100 170C100 170 160 130 160 80C160 50 140 30 110 50" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M100 170V50" stroke="white" strokeWidth="3" strokeLinecap="round"/>
            <path d="M100 130L60 90" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            <path d="M100 110L140 70" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            <circle cx="100" cy="40" r="5" fill="white" />
          </svg>
        </div>
        <h1 className="text-5xl font-bold tracking-tighter mb-2 font-sans drop-shadow-lg">Farmer Aide</h1>
        <p className="text-green-50 text-sm font-light tracking-wide opacity-90 max-w-xs mx-auto leading-relaxed drop-shadow-md">
          A Digital Aid for Rice Disease Diagnosis and Advisory System
        </p>
      </div>

      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transition-all duration-300 relative z-20">
        
        {view === 'login' ? (
          <>
            {/* Login Role Tabs */}
            <div className="flex border-b border-gray-100">
              <button
                onClick={() => setRoleTab('farmer')}
                className={`flex-1 py-4 text-center font-medium transition-colors ${
                  roleTab === 'farmer' 
                    ? 'text-[#139E1C] border-b-2 border-[#139E1C] bg-green-50/50' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Farmer Login
              </button>
              <button
                onClick={() => setRoleTab('admin')}
                className={`flex-1 py-4 text-center font-medium transition-colors ${
                  roleTab === 'admin' 
                    ? 'text-[#139E1C] border-b-2 border-[#139E1C] bg-green-50/50' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                LGU Admin
              </button>
            </div>

            <div className="p-8">
              <form onSubmit={handleLogin} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {roleTab === 'farmer' ? 'Mobile Number' : 'Email Address'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      {roleTab === 'farmer' ? <Phone size={18} className="text-gray-400" /> : <Mail size={18} className="text-gray-400" />}
                    </div>
                    <input
                      type={roleTab === 'farmer' ? 'tel' : 'email'}
                      required
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-[#139E1C] focus:border-[#139E1C] sm:text-sm"
                      placeholder={roleTab === 'farmer' ? '0917 123 4567' : 'name@lgu.gov.ph'}
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock size={18} className="text-gray-400" />
                    </div>
                    <input
                      type="password"
                      required
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-[#139E1C] focus:border-[#139E1C] sm:text-sm"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  {roleTab === 'farmer' && (
                    <div className="mt-2 text-right">
                      <button 
                        type="button" 
                        onClick={() => { setView('forgot-password'); setRecoveryStep(1); setError(''); }}
                        className="text-sm text-[#139E1C] hover:underline"
                      >
                        Forgot Password?
                      </button>
                    </div>
                  )}
                </div>

                {error && (
                  <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center">
                    {error}
                  </div>
                )}

                <Button type="submit" fullWidth size="lg" disabled={isLoading}>
                  {isLoading ? 'Logging in...' : `Login as ${roleTab === 'farmer' ? 'Farmer' : 'Admin'}`}
                </Button>
              </form>

              {roleTab === 'farmer' && (
                <div className="mt-6 text-center">
                  <p className="text-sm text-gray-500">
                    Don't have an account?{' '}
                    <button 
                      onClick={() => setView('signup')}
                      className="font-semibold text-[#139E1C] hover:underline"
                    >
                      Sign Up Here
                    </button>
                  </p>
                </div>
              )}

              <div className="mt-8 pt-6 border-t border-gray-100">
                 <p className="text-xs text-center text-gray-400 mb-2">Demo Shortcuts:</p>
                 <div className="flex gap-2 justify-center">
                    <button onClick={() => fillDemo('farmer')} className="text-xs bg-gray-100 px-2 py-1 rounded hover:bg-gray-200">Fill Farmer</button>
                    <button onClick={() => fillDemo('admin')} className="text-xs bg-gray-100 px-2 py-1 rounded hover:bg-gray-200">Fill Admin</button>
                 </div>
              </div>
            </div>
          </>
        ) : view === 'forgot-password' ? (
          /* Forgot Password View */
          <div className="p-8">
            <div className="flex items-center mb-6">
              <button 
                onClick={() => setView('login')}
                className="p-2 -ml-2 text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-full"
              >
                <ArrowLeft size={20} />
              </button>
              <h2 className="text-xl font-bold text-gray-800 ml-2">Recover Password</h2>
            </div>

            {recoveryStep === 1 && (
              <form onSubmit={handleFindAccount} className="space-y-4">
                <p className="text-sm text-gray-600">Enter your registered mobile number to find your account.</p>
                <div className="relative">
                  <Phone size={18} className="absolute left-3 top-3 text-gray-400" />
                  <input
                    type="tel"
                    required
                    placeholder="Mobile Number"
                    className="block w-full pl-10 p-3 border border-gray-300 rounded-lg focus:ring-[#139E1C] focus:border-[#139E1C]"
                    value={recoveryMobile}
                    onChange={(e) => setRecoveryMobile(e.target.value)}
                  />
                </div>
                {error && <div className="text-red-500 text-sm">{error}</div>}
                <Button type="submit" fullWidth disabled={isLoading}>Find Account</Button>
              </form>
            )}

            {recoveryStep === 2 && recoveryUser && (
              <form onSubmit={handleVerifyAnswers} className="space-y-4 animate-fade-in-up">
                <div className="bg-green-50 p-3 rounded-lg mb-4">
                   <p className="text-sm font-bold text-green-800">Account Found: {recoveryUser.name}</p>
                   <p className="text-xs text-green-700">Please answer your security questions.</p>
                </div>

                <div className="space-y-3">
                   <div>
                     <label className="block text-xs font-medium text-gray-500 mb-1">{recoveryUser.securityQuestion1}</label>
                     <input 
                        type="text"
                        required
                        className="block w-full p-2 border border-gray-300 rounded focus:ring-[#139E1C] focus:border-[#139E1C]"
                        placeholder="Your Answer"
                        value={recoveryAnswers.a1}
                        onChange={(e) => setRecoveryAnswers({...recoveryAnswers, a1: e.target.value})}
                     />
                   </div>
                   <div>
                     <label className="block text-xs font-medium text-gray-500 mb-1">{recoveryUser.securityQuestion2}</label>
                     <input 
                        type="text"
                        required
                        className="block w-full p-2 border border-gray-300 rounded focus:ring-[#139E1C] focus:border-[#139E1C]"
                        placeholder="Your Answer"
                        value={recoveryAnswers.a2}
                        onChange={(e) => setRecoveryAnswers({...recoveryAnswers, a2: e.target.value})}
                     />
                   </div>
                </div>
                {error && <div className="text-red-500 text-sm">{error}</div>}
                <Button type="submit" fullWidth disabled={isLoading}>Verify Answers</Button>
              </form>
            )}

            {recoveryStep === 3 && (
              <form onSubmit={handleResetPassword} className="space-y-4 animate-fade-in-up">
                <p className="text-sm text-gray-600">Enter your new password.</p>
                <div className="relative">
                  <Lock size={18} className="absolute left-3 top-3 text-gray-400" />
                  <input
                    type="password"
                    required
                    placeholder="New Password"
                    className="block w-full pl-10 p-3 border border-gray-300 rounded-lg focus:ring-[#139E1C] focus:border-[#139E1C]"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <Button type="submit" fullWidth disabled={isLoading}>Reset Password</Button>
              </form>
            )}

            {recoveryStep === 4 && (
              <div className="text-center py-6 animate-fade-in-up">
                <CheckCircle2 size={60} className="text-[#139E1C] mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-800">Password Reset Successful!</h3>
                <p className="text-sm text-gray-500 mb-6">You can now login with your new password.</p>
                <Button fullWidth onClick={() => setView('login')}>Back to Login</Button>
              </div>
            )}
          </div>
        ) : (
          /* Signup View */
          <div className="p-8 max-h-[80vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center mb-6">
              <button 
                onClick={() => setView('login')}
                className="p-2 -ml-2 text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-full"
              >
                <ArrowLeft size={20} />
              </button>
              <h2 className="text-xl font-bold text-gray-800 ml-2">Farmer Registration</h2>
            </div>
            
            <form onSubmit={handleSignup} className="space-y-4">
              {/* Personal Info */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wide">Personal Information</label>
                <div className="space-y-3">
                  <div className="relative">
                    <User size={18} className="absolute left-3 top-3 text-gray-400" />
                    <input
                      name="fullName"
                      type="text"
                      required
                      placeholder="Full Name"
                      className="block w-full pl-10 p-2.5 border border-gray-300 rounded-lg focus:ring-[#139E1C] focus:border-[#139E1C]"
                      value={signupData.fullName}
                      onChange={handleSignupChange}
                    />
                  </div>
                  <div className="relative">
                    <Phone size={18} className="absolute left-3 top-3 text-gray-400" />
                    <input
                      name="mobileNumber"
                      type="tel"
                      required
                      placeholder="Mobile Number"
                      className="block w-full pl-10 p-2.5 border border-gray-300 rounded-lg focus:ring-[#139E1C] focus:border-[#139E1C]"
                      value={signupData.mobileNumber}
                      onChange={handleSignupChange}
                    />
                  </div>
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wide">Farm Location</label>
                <div className="grid grid-cols-2 gap-3">
                   <div className="relative">
                      <MapPin size={18} className="absolute left-3 top-3 text-gray-400" />
                      <input
                        name="municipality"
                        type="text"
                        required
                        placeholder="Municipality"
                        className="block w-full pl-10 p-2.5 border border-gray-300 rounded-lg focus:ring-[#139E1C] focus:border-[#139E1C]"
                        value={signupData.municipality}
                        onChange={handleSignupChange}
                      />
                   </div>
                   <div className="relative">
                      <MapPin size={18} className="absolute left-3 top-3 text-gray-400" />
                      <input
                        name="barangay"
                        type="text"
                        required
                        placeholder="Barangay"
                        className="block w-full pl-10 p-2.5 border border-gray-300 rounded-lg focus:ring-[#139E1C] focus:border-[#139E1C]"
                        value={signupData.barangay}
                        onChange={handleSignupChange}
                      />
                   </div>
                </div>
              </div>

              {/* Security */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wide">Account Security</label>
                <div className="space-y-3">
                  <div className="relative">
                    <Lock size={18} className="absolute left-3 top-3 text-gray-400" />
                    <input
                      name="password"
                      type="password"
                      required
                      placeholder="Create Password"
                      className="block w-full pl-10 p-2.5 border border-gray-300 rounded-lg focus:ring-[#139E1C] focus:border-[#139E1C]"
                      value={signupData.password}
                      onChange={handleSignupChange}
                    />
                  </div>
                  <div className="relative">
                    <Lock size={18} className="absolute left-3 top-3 text-gray-400" />
                    <input
                      name="confirmPassword"
                      type="password"
                      required
                      placeholder="Confirm Password"
                      className="block w-full pl-10 p-2.5 border border-gray-300 rounded-lg focus:ring-[#139E1C] focus:border-[#139E1C]"
                      value={signupData.confirmPassword}
                      onChange={handleSignupChange}
                    />
                  </div>
                </div>
              </div>

              {/* Recovery Questions */}
              <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100">
                <div className="flex items-center mb-2">
                   <ShieldQuestion size={16} className="text-yellow-600 mr-2" />
                   <p className="text-xs font-bold text-yellow-700">Password Recovery Questions</p>
                </div>
                <p className="text-[10px] text-gray-500 mb-3">You will need these if you forget your password.</p>
                
                <div className="space-y-3">
                  {/* Question 1 */}
                  <div className="space-y-1">
                    <select 
                      name="securityQ1"
                      className="w-full text-sm p-2 border border-gray-300 rounded bg-white"
                      required
                      value={signupData.securityQ1}
                      onChange={handleSignupChange}
                    >
                      <option value="">Select Question 1</option>
                      {securityQuestions.slice(0,3).map((q, i) => <option key={i} value={q}>{q}</option>)}
                    </select>
                    <input 
                      name="securityA1"
                      type="text"
                      placeholder="Answer"
                      required
                      className="w-full text-sm p-2 border border-gray-300 rounded"
                      value={signupData.securityA1}
                      onChange={handleSignupChange}
                    />
                  </div>

                  {/* Question 2 */}
                  <div className="space-y-1">
                    <select 
                      name="securityQ2"
                      className="w-full text-sm p-2 border border-gray-300 rounded bg-white"
                      required
                      value={signupData.securityQ2}
                      onChange={handleSignupChange}
                    >
                      <option value="">Select Question 2</option>
                      {securityQuestions.slice(3).map((q, i) => <option key={i} value={q}>{q}</option>)}
                    </select>
                    <input 
                      name="securityA2"
                      type="text"
                      placeholder="Answer"
                      required
                      className="w-full text-sm p-2 border border-gray-300 rounded"
                      value={signupData.securityA2}
                      onChange={handleSignupChange}
                    />
                  </div>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 p-2 rounded text-sm text-center">
                  {error}
                </div>
              )}

              <Button type="submit" fullWidth disabled={isLoading} className="mt-4">
                {isLoading ? 'Creating Account...' : 'Register'}
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

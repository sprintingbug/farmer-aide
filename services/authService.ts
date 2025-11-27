// src/services/authService.ts
import { supabase } from '../lib/supabase';

function generateInternalEmail(): string {
  const random = Math.random().toString(36).substring(2, 10);
  return `${random}@gmail.com`;
}

export type SignUpForm = {
  fullName: string;
  mobileNumber: string;
  password: string;
  barangay?: string;
  municipality?: string;
};

export async function signUpWithProfile(form: SignUpForm) {
  const email = generateInternalEmail(); // ← NEW

  // 1) Sign up in Supabase Auth
  const { data, error } = await supabase.auth.signUp({
    email,
    password: form.password,
  });

  if (error) throw error;
  const user = data.user;
  if (!user) throw new Error('Signup failed — no user returned.');

  // 2) Insert profile
  const { error: profileError } = await supabase.from('profiles').insert({
    id: user.id,
    full_name: form.fullName,
    mobile: form.mobileNumber,
    barangay: form.barangay ?? null,
    municipality: form.municipality ?? null,
    role: 'farmer',
  });

  if (profileError) throw profileError;

  return user;
}

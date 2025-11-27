import { createClient } from '@supabase/supabase-js';

// ⚠️ REPLACE THESE WITH YOUR ACTUAL SUPABASE CREDENTIALS
// Go to Supabase Dashboard -> Project Settings -> API
const SUPABASE_URL = 'https://cugqymolnnyddqzgfyja.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN1Z3F5bW9sbm55ZGRxemdmeWphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQwODUyMDcsImV4cCI6MjA3OTY2MTIwN30.E85DIFY2vFiyOuZMQcmlacg5NwC9nc0X2NN5Q-giXLI';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

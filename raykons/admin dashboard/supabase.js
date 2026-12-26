import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = "https://bmrerecdabaenicsrjiy.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJrZGl6d3lza2poaGN3cWpqcHduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1ODY4MjQsImV4cCI6MjA5MTE2MjgyNH0.MtsDA9VAG8gAS1gnMolkGwA19Jy4h5j64KeP79fSP2M";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
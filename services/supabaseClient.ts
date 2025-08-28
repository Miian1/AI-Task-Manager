
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://okiiwepwzchgmsrsalmu.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9raWl3ZXB3emNoZ21zcnNhbG11Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzNjM3MTgsImV4cCI6MjA3MTkzOTcxOH0.J_6L2hXb85dJuUmwO8fUOQnIUFNF7pDjUoiR4VOEDZY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

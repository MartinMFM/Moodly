import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://nuxvifpdzvfyeiusiqys.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im51eHZpZnBkenZmeWVpdXNpcXlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDE4Mjc4MjgsImV4cCI6MjA1NzQwMzgyOH0.lJkfOcT3Vy6lPFzl4HE8dpv-V_vZ0DWaQxz_nW5SaGw";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

import {createClient} from "@supabase/supabase-js";
const url=import.meta.env.VITE_SUPABASE_URL?.trim();
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
// Only a Supabase public URL and a publishable key may be placed in a frontend build.
export const cloudEnabled=Boolean(url&&/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url)&&key?.startsWith("sb_publishable_"));
export const cloud=cloudEnabled?createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:"voltline-auth-v1"}}):null;

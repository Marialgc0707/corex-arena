import {createClient} from '@supabase/supabase-js';
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_ANON_KEY;
export const sb=url&&key?createClient(url,key):null;
const timers:Record<string,any>={};
/** Storage de Zustand: localStorage + espejo en Supabase (tabla app_state). Sin credenciales funciona solo local. */
export const cloudStorage={
getItem:async(k:string)=>{if(!sb)return localStorage.getItem(k);const {data}=await sb.from('app_state').select('value').eq('key',k).maybeSingle();return data?JSON.stringify(data.value):localStorage.getItem(k)},
setItem:(k:string,v:string)=>{localStorage.setItem(k,v);if(!sb)return;clearTimeout(timers[k]);timers[k]=setTimeout(()=>{sb.from('app_state').upsert({key:k,value:JSON.parse(v),updated_at:new Date().toISOString()}).then(({error})=>error&&console.warn('Supabase:',error.message))},600)},
removeItem:(k:string)=>localStorage.removeItem(k)};

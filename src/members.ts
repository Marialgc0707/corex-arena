import {create} from 'zustand';import {persist} from 'zustand/middleware';import {useMemo} from 'react';
import {sb} from './cloud';import {M as SEED,PL as PL0} from './data';import {useShop,Sale} from './shop';import type {Socio} from './types';
export interface Rec{id:string;n:string;ph:string;plan:string;vence:string;trial:number;lastDate:string|null}
export interface Plan{id:string;n:string;type:string;price:number;dur:number;rule:string}
export const day=(n:number)=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA')};
const left=(v:string)=>Math.round((new Date(v+'T00:00:00').getTime()-new Date(day(0)+'T00:00:00').getTime())/864e5);
// --- mapeo a las tablas reales de Supabase (socios, planes)
const toRow=(s:Rec)=>({id:s.id,nombre:s.n,telefono:s.ph,plan:s.plan,vence:s.vence,es_prueba:!!s.trial,ultimo_checkin:s.lastDate});
const fromRow=(r:any):Rec=>({id:r.id,n:r.nombre,ph:r.telefono||'',plan:r.plan,vence:r.vence,trial:r.es_prueba?1:0,lastDate:r.ultimo_checkin?String(r.ultimo_checkin).slice(0,10):null});
const toRowP=(p:Plan)=>({id:p.id,nombre:p.n,tipo:p.type,precio_usd:p.price,duracion_dias:p.dur,regla:p.rule});
const fromRowP=(r:any):Plan=>({id:r.id,n:r.nombre,type:r.tipo,price:+r.precio_usd,dur:r.duracion_dias,rule:r.regla||'r2'});
const W=(t:string,r:any)=>{sb&&sb.from(t).upsert(r).then(({error})=>error&&console.warn('Supabase:',error.message))};
const D=(t:string,id:string)=>{sb&&sb.from(t).delete().eq('id',id).then(({error})=>error&&console.warn('Supabase:',error.message))};
interface S{visits:{m:string;t:string}[];socios:Rec[];plans:Plan[];load:()=>Promise<void>;add:(p:Partial<Rec>)=>void;upd:(r:Rec)=>void;del:(id:string)=>void;touch:(id:string)=>void;renew:(id:string,pay:string)=>{sale:Sale|null;m:Rec}|undefined;
setPlan:(p:Plan)=>void;addPlan:(n:string)=>void;delPlan:(id:string)=>void}
const seedVisits=()=>SEED.flatMap(m=>[...Array(14)].map((_,k)=>({m:m.id,t:day(-(m.last+k*2+(+m.id.slice(3))%2))+'T0'+(7+k%3)+':'+(10+k)})));
const stamp=(f:string)=>{const d=new Date(f);return d.toLocaleDateString('en-CA')+'T'+d.toTimeString().slice(0,5)};
export const useMembers=create<S>()(persist((set,get)=>({
visits:seedVisits(),
socios:SEED.map(m=>({id:m.id,n:m.n,ph:m.ph,plan:m.plan,vence:day(m.d),trial:m.trial,lastDate:day(-m.last)})),
plans:PL0.map(p=>({...p})),
load:async()=>{if(!sb)return;const [a,b,c]=await Promise.all([sb.from('socios').select('*'),sb.from('planes').select('*'),sb.from('checkins').select('socio_id,fecha').order('fecha',{ascending:false}).limit(1000)]);
if(c.data?.length)set({visits:c.data.map((r:any)=>({m:r.socio_id,t:stamp(r.fecha)}))});
if(a.data?.length)set({socios:a.data.map(fromRow)});else get().socios.forEach(s=>W('socios',toRow(s)));
if(b.data?.length)set({plans:b.data.map(fromRowP)});else get().plans.forEach(p=>W('planes',toRowP(p)))},
add:p=>{const s=get(),pl=s.plans.find(x=>x.n===p.plan)||s.plans[0],n=Math.max(100,...s.socios.map(x=>+x.id.replace(/\D/g,'')))+1;
const r:Rec={id:'CX-'+n,n:p.n||'',ph:p.ph||'',plan:pl.n,vence:day(pl.dur),trial:pl.type==='prueba'?1:0,lastDate:null};set({socios:[...s.socios,r]});W('socios',toRow(r))},
upd:r=>{set({socios:get().socios.map(x=>x.id===r.id?r:x)});W('socios',toRow(r))},
del:id=>{set({socios:get().socios.filter(x=>x.id!==id)});D('socios',id)},
touch:id=>{const s=get(),x=s.socios.find(a=>a.id===id);if(!x)return;const r={...x,lastDate:day(0)};set({socios:s.socios.map(a=>a.id===id?r:a),visits:[{m:id,t:day(0)+'T'+new Date().toTimeString().slice(0,5)},...s.visits]});W('socios',toRow(r));sb&&sb.from('checkins').insert({socio_id:id}).then(({error})=>error&&console.warn('Supabase:',error.message))},
renew:(id,pay)=>{const s=get(),x=s.socios.find(a=>a.id===id);if(!x)return;let p=s.plans.find(a=>a.n===x.plan);
if(x.trial||!p||p.type==='prueba')p=s.plans.find(a=>a.type==='mensual')||p; // conversión de prueba a socio
const r={...x,plan:p.n,trial:0,vence:day(Math.max(left(x.vence),0)+p.dur)};set({socios:s.socios.map(a=>a.id===id?r:a)});W('socios',toRow(r));
const sale=useShop.getState().sell([{id:'pl-'+p.id,n:p.n+' · '+x.n,price:p.price,q:1}],pay,x.n,x.id,r.vence);return {sale,m:r}},
setPlan:p=>{set({plans:get().plans.map(x=>x.id===p.id?p:x)});W('planes',toRowP(p))},
addPlan:n=>{const p:Plan={id:'pl'+Date.now(),n,type:'mensual',price:20,dur:30,rule:'r1'};set({plans:[...get().plans,p]});W('planes',toRowP(p))},
delPlan:id=>{set({plans:get().plans.filter(x=>x.id!==id)});D('planes',id)}}),{name:'corex-members'}));
/** Socios con los días restantes (d) y días sin asistir (last) calculados desde las fechas. */
export const useSocios=():Socio[]=>{const r=useMembers(s=>s.socios);return useMemo(()=>r.map(x=>({id:x.id,n:x.n,ph:x.ph,plan:x.plan,d:left(x.vence),trial:x.trial,last:x.lastDate?-left(x.lastDate):999})),[r])};

import {create} from 'zustand';import {persist,createJSONStorage} from 'zustand/middleware';import {cloudStorage} from './cloud';
export interface Mov{id:string;t:string;kind:'in'|'out';cat:string;desc:string;amt:number;items?:{n:string;q:number;a:number}[]}
export const OUT_CATS=['Pagos Local','Pagos Internet','Otros gastos'];
export const ld=(m:Mov)=>new Date(m.t).toLocaleDateString('en-CA');
export const since=(m:Mov,d:number)=>Date.now()-new Date(m.t).getTime()<=d*864e5;
export const sum=(l:Mov[],k:'in'|'out')=>l.filter(m=>m.kind===k).reduce((a,m)=>a+m.amt,0);
export const buckets=(days:number)=>{const size=days<=30?1:days<=90?7:30,n=Math.ceil(days/size),end=new Date();end.setHours(24,0,0,0);
return [...Array(n)].map((_,i)=>{const from=new Date(+end-(n-i)*size*864e5*1),to=new Date(+end-(n-i-1)*size*864e5);const f=new Date(+end-(n-i)*size*864e5);return{from:f,to,l:f.toLocaleDateString('es',size===30?{month:'short'}:{day:'numeric',month:'short'})}})};
const seed=():Mov[]=>{const a:Mov[]=[];let n=0;const at=(d:number,h:number)=>{const x=new Date();x.setDate(x.getDate()-d);x.setHours(h,15,0,0);return x.toISOString()};
const p=(d:number,h:number,m:Omit<Mov,'id'|'t'>)=>a.push({id:'s'+n++,t:at(d,h),...m});
for(let d=0;d<120;d++){
if(d%2===0)p(d,9,{kind:'in',cat:'Membresías',desc:'Renovación · Open Box',amt:35});
if(d%3===0)p(d,17,{kind:'in',cat:'Membresías',desc:'Renovación · Clases grupales',amt:25});
if(d%2===1)p(d,18,{kind:'in',cat:'Ventas',desc:'2× Agua 600ml',amt:2,items:[{n:'Agua 600ml',q:2,a:2}]});
if(d%5===1)p(d,19,{kind:'in',cat:'Ventas',desc:'1× Proteína whey 1kg',amt:28,items:[{n:'Proteína whey 1kg',q:1,a:28}]});
if(d%30===3)p(d,10,{kind:'out',cat:'Pagos Local',desc:'Alquiler del local',amt:300});
if(d%30===5)p(d,11,{kind:'out',cat:'Pagos Internet',desc:'Internet y servicios',amt:40});
if(d%11===4)p(d,12,{kind:'out',cat:'Otros gastos',desc:'Insumos de limpieza',amt:12})}
return a};
interface S{items:Mov[];add:(m:Omit<Mov,'id'|'t'>&{t?:string})=>void;upd:(m:Mov)=>void;del:(id:string)=>void}
export const useLedger=create<S>()(persist((set,get)=>({items:seed(),
add:m=>set({items:[{id:'m'+Date.now()+Math.random().toString(36).slice(2,5),t:new Date().toISOString(),...m},...get().items]}),
upd:m=>set({items:get().items.map(x=>x.id===m.id?m:x)}),del:id=>set({items:get().items.filter(x=>x.id!==id)})}),
{name:'corex-ledger',storage:createJSONStorage(()=>cloudStorage)}));

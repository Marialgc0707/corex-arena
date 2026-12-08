import {create} from 'zustand';import {persist,createJSONStorage} from 'zustand/middleware';import {cloudStorage} from './cloud';
import {CL} from './data';import type {Clase} from './types';
interface S{lang:'es'|'en';cur:'USD'|'Bs';f:string;q:string;scan:boolean;ci:number;att:number[];feed:[string,string,string][];cl:Clase[];
set:(p:Partial<S>)=>void;checkin:(n:string)=>void;book:(i:number,id:string)=>void;cancel:(i:number,id:string)=>void}
export const useApp=create<S>()(persist((set,get)=>({lang:'es',cur:'USD',f:'all',q:'',scan:false,ci:12,att:[31,38,35,41,29,22,12],
feed:[['Valentina Rojas','in','8:02'],['Venta: Proteína 1kg','$28','7:48'],['Andrés Pérez','in','7:05']],
cl:CL.map(c=>({h:c[0],coach:c[1],res:c[2],cap:c[3],wl:c[4],rs:[],ws:[]})),
set:p=>set(p),
checkin:n=>{const s=get();const a=[...s.att];a[6]++;set({ci:s.ci+1,att:a,feed:[[n,'in',new Date().toTimeString().slice(0,5)],...s.feed]})},
book:(i,id)=>{const cl=get().cl.map((c,j)=>{if(j!==i)return c;const rs=c.rs||[],ws=c.ws||[];if(rs.includes(id)||ws.includes(id))return c;return c.res<c.cap?{...c,res:c.res+1,rs:[...rs,id]}:{...c,wl:c.wl+1,ws:[...ws,id]}});set({cl})},
cancel:(i,id)=>{const cl=get().cl.map((c,j)=>{if(j!==i)return c;let rs=c.rs||[],ws=c.ws||[],res=c.res,wl=c.wl;if(ws.includes(id))return{...c,ws:ws.filter(x=>x!==id),wl:Math.max(0,wl-1)};if(!rs.includes(id))return c;rs=rs.filter(x=>x!==id);res--;if(ws.length){rs=[...rs,ws[0]];ws=ws.slice(1);res++;wl=Math.max(0,wl-1)}return{...c,rs,ws,res,wl}});set({cl})}}),
{name:'corex-arena',storage:createJSONStorage(()=>cloudStorage),partialize:s=>({lang:s.lang,cur:s.cur,ci:s.ci,att:s.att,feed:s.feed,cl:s.cl})}));

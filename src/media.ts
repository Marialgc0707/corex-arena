import {create} from 'zustand';import {persist,createJSONStorage} from 'zustand/middleware';import {cloudStorage} from './cloud';
/** Reduce una imagen a máx. 480 px (JPEG) para guardarla ligera. */
export const resize=(f:File,max=480)=>new Promise<string>((ok,no)=>{const r=new FileReader();r.onerror=no;r.onload=()=>{const i=new Image();i.onerror=no;i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d')!.drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',0.8))};i.src=r.result as string};r.readAsDataURL(f)});
interface P{photos:Record<string,string>;setPhoto:(id:string,u:string|null)=>void}
export const usePhotos=create<P>()(persist((set,get)=>({photos:{},setPhoto:(id,u)=>{const p={...get().photos};if(u)p[id]=u;else delete p[id];set({photos:p})}}),{name:'corex-photos',storage:createJSONStorage(()=>cloudStorage)}));
export interface Promo{id:string;title:string;desc:string;badge:string;from:string;until:string;on:boolean}
const iso=(d:Date)=>d.toLocaleDateString('en-CA');
export const monthRange=(off:number)=>{const n=new Date();return{from:iso(new Date(n.getFullYear(),n.getMonth()+off,1)),until:iso(new Date(n.getFullYear(),n.getMonth()+off+1,0))}};
export const activePromos=(l:Promo[])=>{const t=iso(new Date());return l.filter(p=>p.on&&(!p.from||p.from<=t)&&(!p.until||p.until>=t))};
interface Q{items:Promo[];save:(p:Promo)=>void;del:(id:string)=>void}
export const usePromo=create<Q>()(persist((set,get)=>({items:[{id:'p1',title:'Promo del mes',desc:'Inscríbete con un amigo y ambos pagan 2x1 en el primer mes.',badge:'2x1',...monthRange(0),on:true}],
save:p=>{const a=get().items;set({items:a.some(x=>x.id===p.id)?a.map(x=>x.id===p.id?p:x):[...a,p]})},del:id=>set({items:get().items.filter(x=>x.id!==id)})}),{name:'corex-promo',storage:createJSONStorage(()=>cloudStorage)}));

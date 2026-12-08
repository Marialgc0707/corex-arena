import {create} from 'zustand';import {persist,createJSONStorage} from 'zustand/middleware';import {cloudStorage} from './cloud';
export interface RateEntry{d:string;r:number;by:string}
interface S{rate:number;history:RateEntry[];setRate:(r:number,by:string)=>void}
/** Tasa de ejemplo (Bs. por 1 USD). El coach o el propietario la actualiza cada día en "Tasa del día". */
const seed=():RateEntry[]=>[47.2,47.5,47.9,48,48.3,48.5,48].map((r,i,a)=>({d:new Date(Date.now()-(a.length-1-i)*864e5).toISOString(),r,by:'Coach'})).reverse();
export const useRate=create<S>()(persist((set,get)=>({rate:48,history:seed(),setRate:(r,by)=>set({rate:r,history:[{d:new Date().toISOString(),r,by},...get().history].slice(0,365)})}),{name:'corex-rate',storage:createJSONStorage(()=>cloudStorage)}));

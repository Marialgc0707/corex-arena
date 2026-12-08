import {useRate} from './rate';import {T} from './i18n';import type {Socio} from './types';import {useApp} from './store';

export const st=(d:number)=>d<0?'exp':d<=7?'w7':d<=15?'w15':'ok';
export const money=(u:number,c:string)=>c==='USD'?'$'+u:'Bs. '+(u*useRate.getState().rate).toLocaleString('es-VE',{maximumFractionDigits:2});
export const useT=()=>{const l=useApp(s=>s.lang);return (k:string)=>T[l][k]??k};
export const wa=(m:Socio,lang:string)=>{const es=lang==='es',s=m.d<0?(es?`tu plan ${m.plan} venció. ¿Te esperamos de vuelta en el Arena?`:`your ${m.plan} plan expired. Ready to come back?`):(es?`tu plan ${m.plan} vence en ${m.d} días. ¿Renovamos?`:`your ${m.plan} plan expires in ${m.d} days. Renew?`);
return `https://wa.me/${m.ph}?text=`+encodeURIComponent((es?'Hola ':'Hi ')+m.n.split(' ')[0]+', '+s)};

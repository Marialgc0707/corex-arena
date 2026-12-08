import {create} from 'zustand';import {useLedger} from './ledger';import {useRate} from './rate';import {persist,createJSONStorage} from 'zustand/middleware';import {cloudStorage} from './cloud';
export interface Prod{id:string;n:string;cat:string;cost?:number;price:number;stock:number}
export interface Item{id:string;n:string;price:number;q:number}
export interface Sale{rate?:number;until?:string;sid?:string;id:number;t:string;items:Item[];total:number;pay:string;cust:string}
export interface Mv{k:'in'|'out';a:number;d:string}
export interface Cash{open:boolean;float:number;moves:Mv[];last:null|{exp:number;cnt:number;diff:number}}
export const PAY:Record<string,string>={cash:'Efectivo',movil:'Pago móvil',zelle:'Zelle',card:'Tarjeta'};
interface S{prods:Prod[];sales:Sale[];cash:Cash;cfg:{gym:string;warn:number;inact:number};tpl:{id:string;n:string;body:string}[];log:{t:string;to:string;n:string}[];
up:(p:Partial<S>)=>void;sell:(i:Item[],pay:string,cust:string,sid?:string,until?:string)=>Sale|null}
export const useShop=create<S>()(persist((set,get)=>({
prods:[{id:'p1',n:'Proteína whey 1kg',cat:'Suplementos',cost:20,price:28,stock:12},{id:'p2',n:'Creatina 300g',cat:'Suplementos',cost:15,price:22,stock:8},{id:'p3',n:'Agua 600ml',cat:'Bebidas',cost:0.5,price:1,stock:60},{id:'p4',n:'Bebida isotónica',cat:'Bebidas',cost:1.2,price:2,stock:30},{id:'p5',n:'Franela Corex',cat:'Indumentaria',cost:8,price:15,stock:14},{id:'p6',n:'Straps de levantamiento',cat:'Accesorios',cost:5,price:9,stock:3},{id:'p7',n:'Cuerda de saltar',cat:'Accesorios',cost:4,price:8,stock:10}],
sales:[],cash:{open:false,float:0,moves:[],last:null},cfg:{gym:'Corex Arena',warn:7,inact:7},
tpl:[{id:'r',n:'Renovación',body:'Hola {nombre}, tu plan {plan} está por vencer. ¿Renovamos y seguimos entrenando en el Arena?'},{id:'v',n:'Reactivación',body:'Hola {nombre}, te extrañamos en el Arena. Vuelve esta semana: ¡tu primera clase de regreso va por nosotros!'},{id:'i',n:'Inactividad',body:'Hola {nombre}, hace días no te vemos por el box. ¿Todo bien? Despierta al espartano que llevas dentro.'}],log:[],
up:p=>set(p),
sell:(items,pay,cust,sid,until)=>{const s=get();if(items.some(i=>{const p=s.prods.find(x=>x.id===i.id);return p&&p.stock<i.q}))return null;const total=items.reduce((a,i)=>a+i.price*i.q,0);const sale={id:s.sales.length+1001,t:new Date().toLocaleString('es-VE'),items,total,pay,cust:cust||'Mostrador',sid,rate:useRate.getState().rate,until};
set({sales:[sale,...s.sales],prods:s.prods.map(p=>{const i=items.find(x=>x.id===p.id);return i?{...p,stock:p.stock-i.q}:p}),cash:pay==='cash'&&s.cash.open?{...s.cash,moves:[{k:'in',a:total,d:'Venta #'+sale.id},...s.cash.moves]}:s.cash});useLedger.getState().add({kind:'in',cat:items.every(i=>s.prods.some(p=>p.id===i.id))?'Ventas':'Membresías',desc:items.map(i=>`${i.q}× ${i.n}`).join(', '),amt:total,items:items.map(i=>({n:i.n,q:i.q,a:i.price*i.q}))});return sale}}),{name:'corex-shop',storage:createJSONStorage(()=>cloudStorage)}));

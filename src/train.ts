import {create} from 'zustand';import {persist,createJSONStorage} from 'zustand/middleware';import {cloudStorage} from './cloud';
export interface Ev{id:string;date:string;time:string;title:string;type:'wod'|'special'|'activity';who:string;notes:string}
export const iso=(d:Date)=>d.toLocaleDateString('en-CA');
export const addD=(d:Date,n:number)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
export const mon=(d:Date)=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
const seed=():Ev[]=>{const m=mon(new Date());const a:[number,string,string,Ev['type'],string][]=[
[0,'07:00','Fuerza + Metcon','wod','Calentamiento: 5 min remo + movilidad\nFuerza: Sentadilla trasera 5×5\nWOD: 15 min AMRAP · 10 wall balls · 8 burpees · 6 dominadas'],
[1,'07:00','Gimnásticos','wod','Calentamiento: activación de hombros\nSkill: progresiones de muscle-up 15 min\nWOD: For time 21-15-9 thrusters y pull-ups'],
[2,'07:00','Resistencia','wod','Calentamiento: 400 m trote\nWOD: 5 rondas · 200 m carrera, 15 kettlebell swings, 10 box jumps'],
[3,'07:00','Fuerza tren superior','wod','Press militar 5×5\nRemo con barra 4×8\nFinisher: 3 min plancha'],
[4,'07:00','Espartano (equipos)','wod','WOD por parejas: 30 min para completar 300 reps de movimientos mixtos'],
[4,'18:30','Reunión de coaches','activity','Organizar la programación de la próxima semana'],
[5,'09:00','Clase especial: Espartano Open','special','Clase abierta de 1 h para socios e invitados. Cupo 25.']];
return a.map((x,i)=>({id:'e'+i,date:iso(addD(m,x[0])),time:x[1],title:x[2],type:x[3],who:'Coach',notes:x[4]}))};
interface S{ev:Ev[];addMany:(l:Ev[])=>void;add:(e:Ev)=>void;upd:(e:Ev)=>void;del:(id:string)=>void}
export const useTrain=create<S>()(persist((set,get)=>({ev:seed(),addMany:l=>set({ev:[...get().ev,...l.map((e,i)=>({...e,id:'e'+Date.now()+'_'+i}))]}),add:e=>set({ev:[...get().ev,{...e,id:'e'+Date.now()}]}),upd:e=>set({ev:get().ev.map(x=>x.id===e.id?e:x)}),del:id=>set({ev:get().ev.filter(x=>x.id!==id)})}),{name:'corex-train',storage:createJSONStorage(()=>cloudStorage)}));

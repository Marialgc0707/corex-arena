import {useState} from 'react';import {useApp} from '../store';import {useSocios} from '../members';import {useT} from '../lib';import {useL} from '../L';
export default function Clases(){const t=useT(),L=useL();const M=useSocios();const {cl,book,cancel}=useApp();const [sel,setSel]=useState<number|null>(null);const [q,setQ]=useState('');
const nm=(id:string)=>M.find(x=>x.id===id)?.n||id;const c=sel!==null?cl[sel]:null;
const opts=c?M.filter(m=>m.d>=0&&!(c.rs||[]).includes(m.id)&&!(c.ws||[]).includes(m.id)&&m.n.toLowerCase().includes(q.toLowerCase())).slice(0,6):[];
const full=c&&c.res>=c.cap;
return <><h1>{t('clt')}</h1><div className="grid sec" style={{gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))'}}>{cl.map((x,i)=>{const p=x.res/x.cap,f=p>=1;return <div className="card" key={i}><div className="k" style={{fontSize:30}}>{x.h}</div><div className="mu" style={{marginBottom:10}}>{x.coach}</div>
<div style={{display:'flex',justifyContent:'space-between'}}><span>{t('cup')}</span><b>{x.res}/{x.cap}</b></div><div className="bar" style={{margin:'6px 0 12px'}}><i style={{width:Math.min(p,1)*100+'%',background:f?'var(--r)':p>.8?'var(--a)':'var(--g)'}}/></div>
{x.wl>0&&<div className="lbl" style={{marginBottom:8}}>{x.wl} {t('wl')}</div>}<button className={f?'btn o':'btn'} onClick={()=>{setSel(i);setQ('')}}>{f?t('espera'):t('reservar')}</button></div>})}</div>
{c&&<div className="ov" onClick={e=>e.target===e.currentTarget&&setSel(null)}><div className="md"><h2>{c.h} · {c.coach}</h2><div className="lbl">{c.res}/{c.cap}</div>
<div className="feed">{(c.rs||[]).map(id=><div key={id}><span>✓ {nm(id)}</span><button className="chip" onClick={()=>cancel(sel!,id)}>✕</button></div>)}{(c.ws||[]).map(id=><div key={id}><span className="mu">⏳ {nm(id)} · {t('wl')}</span><button className="chip" onClick={()=>cancel(sel!,id)}>✕</button></div>)}</div>
<input placeholder={t('search')} value={q} onChange={e=>setQ(e.target.value)} style={{width:'100%',margin:'12px 0 8px'}} autoFocus/>
<div className="fl">{opts.map(m=><button key={m.id} className="chip" onClick={()=>{book(sel!,m.id);setQ('')}}>{full?'⏳ ':'＋ '}{m.n}</button>)}</div><p className="lbl">{L('Solo socios con membresía activa. Si se cancela una reserva, el primero en espera sube automáticamente.','Active members only. If a booking is cancelled, the first in line moves up.')}</p>
<button className="btn o" onClick={()=>setSel(null)}>{t('close')}</button></div></div>}</>}

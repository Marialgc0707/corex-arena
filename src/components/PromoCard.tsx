import {useNavigate} from 'react-router-dom';import {usePromo,usePhotos,activePromos} from '../media';import {useAuth} from '../auth';import {useL} from '../L';
export default function PromoCard(){const L=useL(),nav=useNavigate();const dev=useAuth(s=>s.role)==='desarrollador';const items=usePromo(s=>s.items);const photos=usePhotos(s=>s.photos);const act=activePromos(items);
if(!act.length&&!dev)return null;
return <div className="sec">{act.map(p=><div className="card" key={p.id} style={{display:'flex',gap:16,alignItems:'center',flexWrap:'wrap',borderColor:'var(--g)',marginBottom:10}}>{photos['promo-'+p.id]&&<img src={photos['promo-'+p.id]} alt="" style={{width:110,height:110,objectFit:'cover',borderRadius:12}}/>}
<div style={{flex:1,minWidth:200}}><div className="lbl">{L('Promoción del mes','Promotion of the month')}</div><h2 style={{margin:'4px 0'}}>{p.title} {p.badge&&<span className="tag">{p.badge}</span>}</h2><div className="mu">{p.desc}</div><div className="lbl" style={{marginTop:6}}>{L('Válida hasta','Valid until')} {p.until}</div></div></div>)}
{!act.length&&<div className="card mu">{L('No hay promociones activas hoy.','No active promotions today.')}</div>}
{dev&&<div className="fl" style={{marginTop:8}}><button className="btn o" onClick={()=>nav('/promos')}>★ {L('Gestionar promociones','Manage promotions')}</button></div>}</div>}

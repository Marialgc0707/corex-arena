import {useShop} from '../shop';import {useL} from '../L';import {useT} from '../lib';
export default function Ajustes(){const L=useL(),t=useT();const {cfg,up}=useShop();const s=(k:string,v:any)=>up({cfg:{...cfg,[k]:v}});
return <><h1>{t('aj')}</h1><div className="grid g2 sec" style={{gridTemplateColumns:'1fr 1fr'}}><div className="card"><h2>{L('Datos del gimnasio','Gym details')}</h2>
<label className="lbl">{L('Nombre','Name')}<input value={cfg.gym} onChange={e=>s('gym',e.target.value)} style={{width:'100%',margin:'4px 0 10px'}}/></label>
<label className="lbl">{L('Alertar vencimiento (días antes)','Expiry alert (days before)')}<input type="number" value={cfg.warn} onChange={e=>s('warn',+e.target.value)} style={{width:'100%',margin:'4px 0 10px'}}/></label>
<label className="lbl">{L('Inactividad (días sin asistir)','Inactivity (days without visits)')}<input type="number" value={cfg.inact} onChange={e=>s('inact',+e.target.value)} style={{width:'100%',margin:'4px 0'}}/></label></div>
<div className="card"><h2>{L('Roles y usuarios','Roles & users')}</h2>{[['Miguel Ángel','Admin'],['Recepción','Check-in y ventas'],['Coach','Clases y WOD']].map(r=><div key={r[0]} className="feed"><div><span>{r[0]}</span><span className="badge ok">{r[1]}</span></div></div>)}</div></div></>}

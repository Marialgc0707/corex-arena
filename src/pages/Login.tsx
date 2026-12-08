import {useState} from 'react';import {sb} from '../cloud';import {useAuth} from '../auth';
export default function Login(){const {login,err}=useAuth();const [e,setE]=useState('');const [p,setP]=useState('');
return <div className="ov" style={{position:'static',minHeight:'100vh'}}><form className="md" onSubmit={x=>{x.preventDefault();login(e,p)}}><div className="brand" style={{alignItems:'center',textAlign:'center'}}><img src="/logo.png" alt="Corex Arena" style={{width:220,maxWidth:'70%'}}/><small>Despierta al espartano que llevas dentro</small></div>
<input type="text" placeholder="Usuario" value={e} onChange={x=>setE(x.target.value)} style={{width:'100%',margin:'14px 0 8px'}} autoComplete="username"/>
<input type="password" placeholder="Clave" value={p} onChange={x=>setP(x.target.value)} style={{width:'100%',marginBottom:12}} autoComplete="current-password"/>
<button className="btn" style={{width:'100%'}}>Entrar</button>{err&&<div className="res exp">{err}</div>}
{!sb&&<div style={{marginTop:14}}><div className="lbl">Modo demostración (sin base de datos conectada)</div><div className="fl" style={{marginTop:6}}>{[['coach','coach2026'],['propietario','propietario2026'],['desarrollador','desarrollador2026']].map(([u,c])=><button type="button" key={u} className="chip" onClick={()=>{setE(u);setP(c)}}>{u}</button>)}</div></div>}</form></div>}

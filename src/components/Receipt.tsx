import {useMembers} from '../members';import {useShop,Sale,PAY} from '../shop';import {useRate} from '../rate';
const nf=(n:number)=>n.toLocaleString('es-VE',{maximumFractionDigits:2});
export const receiptText=(s:Sale,gym:string,name:string,id:string,rate:number)=>{const r=s.rate||rate;return [`*${gym}* · Comprobante de pago`,`N.º ${s.id} · ${s.t}`,`Socio: ${name} (${id})`,`Concepto: ${s.items.map(i=>i.n.split(' · ')[0]).join(', ')}`,`Monto: $${s.total} (Bs. ${nf(s.total*r)} · tasa ${nf(r)})`,`Método: ${PAY[s.pay]}`,s.until?`Vence: ${s.until.split('-').reverse().join('/')}`:'','¡Gracias por entrenar con nosotros! Despierta al espartano que llevas dentro 💪'].filter(Boolean).join('\n')};
/** Botón para enviar el comprobante de pago al WhatsApp del socio (wa.me). */
export default function WaReceipt({s,big}:{s:Sale;big?:boolean}){const m=useMembers(x=>x.socios.find(y=>y.id===s.sid));const gym=useShop(x=>x.cfg.gym);const rate=useRate(x=>x.rate);if(!m)return null;
const tx=receiptText(s,gym,m.n,m.id,rate);
const btn=m.ph?<a className={big?'btn':'btn o'} style={{padding:big?undefined:'5px 10px',textDecoration:'none',display:'inline-block'}} target="_blank" rel="noopener" href={`https://wa.me/${m.ph}?text=${encodeURIComponent(tx)}`}>📲 {big?'Enviar comprobante por WhatsApp':'Comprobante'}</a>:<button className="chip" title="Este socio no tiene WhatsApp registrado" onClick={()=>navigator.clipboard?.writeText(tx)}>Copiar comprobante</button>;
return big?<><pre style={{whiteSpace:'pre-wrap',background:'var(--s2)',padding:10,borderRadius:8,font:'inherit'}}>{tx}</pre>{btn}</>:btn}

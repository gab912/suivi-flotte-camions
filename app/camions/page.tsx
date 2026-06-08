'use client';
import {useEffect,useState} from 'react';
import {supabase} from '@/lib/supabase';

const empty:any={plate:'',brand:'',model:'',year:'',current_km:'',last_service_date:'',last_service_km:'',next_oil_date:'',next_oil_km:'',ct_expiry:'',insurance_expiry:'',status:'Actif',comment:''};

export default function Camions(){
 const [rows,setRows]=useState<any[]>([]); const [f,setF]=useState<any>(empty); const [edit,setEdit]=useState(false);
 async function load(){const {data}=await supabase.from('vehicles').select('*').order('plate');setRows(data||[])}
 useEffect(()=>{load()},[]);
 async function save(e:any){e.preventDefault(); const payload={...f,year:Number(f.year||0),current_km:Number(f.current_km||0),last_service_km:Number(f.last_service_km||0),next_oil_km:Number(f.next_oil_km||0)};
 await supabase.from('vehicles').upsert(payload,{onConflict:'plate'}); setF(empty); setEdit(false); load();}
 return <><h2>Parc camions</h2><form className="card grid" onSubmit={save}>
  {['plate','brand','model','year','current_km','last_service_km','next_oil_km'].map(k=><input key={k} placeholder={k} value={f[k]||''} disabled={edit&&k==='plate'} onChange={e=>setF({...f,[k]:e.target.value})}/>)}
  <input type="date" title="Dernier entretien" value={f.last_service_date||''} onChange={e=>setF({...f,last_service_date:e.target.value})}/>
  <input type="date" title="Prochaine vidange" value={f.next_oil_date||''} onChange={e=>setF({...f,next_oil_date:e.target.value})}/>
  <input type="date" title="CT" value={f.ct_expiry||''} onChange={e=>setF({...f,ct_expiry:e.target.value})}/>
  <input type="date" title="Assurance" value={f.insurance_expiry||''} onChange={e=>setF({...f,insurance_expiry:e.target.value})}/>
  <select value={f.status} onChange={e=>setF({...f,status:e.target.value})}><option>Actif</option><option>Immobilisé</option><option>HS</option></select>
  <textarea placeholder="Commentaire" value={f.comment||''} onChange={e=>setF({...f,comment:e.target.value})}/>
  <button>{edit?'Modifier':'Ajouter'}</button>{edit&&<button type="button" className="secondary" onClick={()=>{setEdit(false);setF(empty)}}>Annuler</button>}
 </form><div className="tablewrap"><table><thead><tr><th>Plaque</th><th>Marque</th><th>Modèle</th><th>Km</th><th>Prochaine vidange</th><th>Commentaire</th><th>Action</th></tr></thead><tbody>
 {rows.map(r=><tr key={r.id}><td>{r.plate}</td><td>{r.brand}</td><td>{r.model}</td><td>{r.current_km}</td><td>{r.next_oil_km}</td><td>{r.comment}</td><td><button onClick={()=>{setF(r);setEdit(true);scrollTo(0,0)}}>Modifier</button></td></tr>)}
 </tbody></table></div></>
}

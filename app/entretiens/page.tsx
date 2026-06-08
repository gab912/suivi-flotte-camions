'use client';
import {useEffect,useState} from 'react';
import {supabase} from '@/lib/supabase';

const empty:any={id:'',date:'',vehicle_id:'',km:'',type:'Vidange',description:'',cost_ht:'',cost_ttc:'',invoice_number:'',next_oil_date:'',next_oil_km:'',comment:''};

export default function Entretiens(){
 const [vehicles,setVehicles]=useState<any[]>([]),[parts,setParts]=useState<any[]>([]),[rows,setRows]=useState<any[]>([]);
 const [f,setF]=useState<any>(empty),[used,setUsed]=useState<any[]>([{part_id:'',qty:''}]),[edit,setEdit]=useState(false);
 async function load(){const [v,p,m]=await Promise.all([supabase.from('vehicles').select('*').order('plate'),supabase.from('parts').select('*').order('name'),supabase.from('maintenance').select('*,vehicles(plate),maintenance_parts(*,parts(name))').order('date',{ascending:false})]);setVehicles(v.data||[]);setParts(p.data||[]);setRows(m.data||[])}
 useEffect(()=>{load()},[]);
 function ch(i:number,k:string,val:any){const a=[...used];a[i][k]=val;setUsed(a)}
 async function save(e:any){e.preventDefault(); let id=f.id;
  if(edit&&id){const old=rows.find(x=>x.id===id); for(const p of old?.maintenance_parts||[]) await supabase.rpc('add_part_stock',{p_part_id:p.part_id,p_qty:Number(p.qty)}); await supabase.from('maintenance_parts').delete().eq('maintenance_id',id); await supabase.from('maintenance').update({...f,km:Number(f.km||0),cost_ht:Number(f.cost_ht||0),cost_ttc:Number(f.cost_ttc||0),next_oil_km:Number(f.next_oil_km||0)}).eq('id',id)}
  else {const {data}=await supabase.from('maintenance').insert({...f,km:Number(f.km||0),cost_ht:Number(f.cost_ht||0),cost_ttc:Number(f.cost_ttc||0),next_oil_km:Number(f.next_oil_km||0)}).select().single(); id=data.id}
  for(const p of used.filter(x=>x.part_id&&Number(x.qty)>0)){await supabase.from('maintenance_parts').insert({maintenance_id:id,part_id:p.part_id,qty:Number(p.qty)}); await supabase.rpc('add_part_stock',{p_part_id:p.part_id,p_qty:-Number(p.qty)})}
  if(f.type==='Vidange') await supabase.from('vehicles').update({last_service_date:f.date,last_service_km:Number(f.km||0),next_oil_date:f.next_oil_date||null,next_oil_km:Number(f.next_oil_km||0)}).eq('id',f.vehicle_id);
  setF(empty);setUsed([{part_id:'',qty:''}]);setEdit(false);load();}
 async function del(m:any){if(confirm('Supprimer cet entretien ?')){for(const p of m.maintenance_parts||[]) await supabase.rpc('add_part_stock',{p_part_id:p.part_id,p_qty:Number(p.qty)}); await supabase.from('maintenance').delete().eq('id',m.id);load()}}
 return <><h2>Entretiens</h2><form className="card grid" onSubmit={save}>
  <input type="date" value={f.date||''} onChange={e=>setF({...f,date:e.target.value})}/><select value={f.vehicle_id||''} onChange={e=>setF({...f,vehicle_id:e.target.value})}><option value="">Camion</option>{vehicles.map(v=><option key={v.id} value={v.id}>{v.plate}</option>)}</select>
  <input type="number" placeholder="Km" value={f.km||''} onChange={e=>setF({...f,km:e.target.value})}/><select value={f.type} onChange={e=>setF({...f,type:e.target.value})}><option>Vidange</option><option>Plaquettes AV</option><option>Plaquettes AR</option><option>Disques</option><option>Filtres</option><option>Contrôle technique</option><option>Réparation</option><option>Autre</option></select>
  <input placeholder="Description" value={f.description||''} onChange={e=>setF({...f,description:e.target.value})}/><input type="number" placeholder="Coût HT" value={f.cost_ht||''} onChange={e=>setF({...f,cost_ht:e.target.value})}/><input type="number" placeholder="Coût TTC" value={f.cost_ttc||''} onChange={e=>setF({...f,cost_ttc:e.target.value})}/><input placeholder="Facture" value={f.invoice_number||''} onChange={e=>setF({...f,invoice_number:e.target.value})}/><input type="date" title="Prochaine vidange" value={f.next_oil_date||''} onChange={e=>setF({...f,next_oil_date:e.target.value})}/><input type="number" placeholder="Km prochaine vidange" value={f.next_oil_km||''} onChange={e=>setF({...f,next_oil_km:e.target.value})}/><textarea placeholder="Commentaire" value={f.comment||''} onChange={e=>setF({...f,comment:e.target.value})}/>
  <div className="card" style={{gridColumn:'1/-1'}}><b>Pièces utilisées</b>{used.map((u,i)=><div className="grid" key={i}><select value={u.part_id} onChange={e=>ch(i,'part_id',e.target.value)}><option value="">Pièce</option>{parts.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select><input type="number" step="0.01" placeholder="Qté" value={u.qty} onChange={e=>ch(i,'qty',e.target.value)}/><button type="button" className="danger" onClick={()=>setUsed(used.filter((_,j)=>j!==i))}>Supprimer ligne</button></div>)}<button type="button" onClick={()=>setUsed([...used,{part_id:'',qty:''}])}>+ Ajouter pièce</button></div>
  <button>{edit?'Modifier':'Ajouter'}</button></form>
 <div className="tablewrap"><table><thead><tr><th>Date</th><th>Plaque</th><th>Type</th><th>Pièces</th><th>Action</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.date}</td><td>{r.vehicles?.plate}</td><td>{r.type}</td><td>{(r.maintenance_parts||[]).map((p:any)=><div key={p.id}>{p.parts?.name} x {p.qty}</div>)}</td><td><button onClick={()=>{setF({...r});setUsed((r.maintenance_parts||[]).map((p:any)=>({part_id:p.part_id,qty:p.qty})));setEdit(true)}}>Modifier</button> <button className="danger" onClick={()=>del(r)}>Supprimer</button></td></tr>)}</tbody></table></div></>
}

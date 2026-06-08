'use client';
import {useEffect,useState} from 'react';
import {supabase} from '@/lib/supabase';

const empty:any={id:'',name:'',qty:'',min_qty:'',unit:''};

export default function Stock(){
 const [rows,setRows]=useState<any[]>([]); const [f,setF]=useState<any>(empty); const [rec,setRec]=useState<any>({part_id:'',qty:''}); const [edit,setEdit]=useState(false);
 async function load(){const {data}=await supabase.from('parts').select('*').order('name');setRows(data||[])}
 useEffect(()=>{load()},[]);
 async function save(e:any){e.preventDefault(); const payload={name:f.name,qty:Number(f.qty||0),min_qty:Number(f.min_qty||0),unit:f.unit}; if(edit) await supabase.from('parts').update(payload).eq('id',f.id); else await supabase.from('parts').insert(payload); setF(empty);setEdit(false);load();}
 async function receive(e:any){e.preventDefault(); await supabase.rpc('add_part_stock',{p_part_id:rec.part_id,p_qty:Number(rec.qty||0)}); setRec({part_id:'',qty:''}); load();}
 async function del(r:any){if(confirm('Supprimer cette pièce ?')){await supabase.from('parts').delete().eq('id',r.id);load();}}
 return <><h2>Stock pièces</h2>
 <form className="card grid" onSubmit={receive}><select value={rec.part_id} onChange={e=>setRec({...rec,part_id:e.target.value})}><option value="">Pièce reçue</option>{rows.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select><input type="number" step="0.01" placeholder="Quantité reçue" value={rec.qty} onChange={e=>setRec({...rec,qty:e.target.value})}/><button>Ajouter au stock</button></form>
 <form className="card grid" onSubmit={save}><input placeholder="Pièce" value={f.name||''} onChange={e=>setF({...f,name:e.target.value})}/><input type="number" step="0.01" placeholder="Stock" value={f.qty||''} onChange={e=>setF({...f,qty:e.target.value})}/><input type="number" step="0.01" placeholder="Stock minimum" value={f.min_qty||''} onChange={e=>setF({...f,min_qty:e.target.value})}/><input placeholder="Unité" value={f.unit||''} onChange={e=>setF({...f,unit:e.target.value})}/><button>{edit?'Modifier':'Créer'}</button></form>
 <div className="tablewrap"><table><thead><tr><th>Pièce</th><th>Stock</th><th>Mini</th><th>Unité</th><th>Actions</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.name}</td><td>{r.qty}</td><td>{r.min_qty}</td><td>{r.unit}</td><td><button onClick={()=>{setF(r);setEdit(true)}}>Modifier</button> <button className="danger" onClick={()=>del(r)}>Supprimer</button></td></tr>)}</tbody></table></div></>
}

'use client';
import {useEffect,useState} from 'react';
import {supabase} from '@/lib/supabase';

export default function Home(){
  const [data,setData]=useState<any>({});
  async function load(){
    const [v,p,f,a]=await Promise.all([
      supabase.from('vehicles').select('*'),
      supabase.from('parts').select('*'),
      supabase.from('fuel_tickets').select('*'),
      supabase.from('alerts_view').select('*')
    ]);
    setData({vehicles:v.data||[],parts:p.data||[],fuel:f.data||[],alerts:a.data||[]});
  }
  useEffect(()=>{load()},[]);
  return <>
    <h2>Tableau de bord</h2>
    <div className="grid">
      <div className="card">Camions actifs<br/><b>{(data.vehicles||[]).filter((x:any)=>x.status!=='HS').length}</b></div>
      <div className="card">Véhicules HS<br/><b>{(data.vehicles||[]).filter((x:any)=>x.status==='HS').length}</b></div>
      <div className="card">Pièces à commander<br/><b>{(data.parts||[]).filter((x:any)=>Number(x.qty)<=Number(x.min_qty)).length}</b></div>
      <div className="card">Alertes<br/><b>{(data.alerts||[]).length}</b></div>
    </div>
    <div className="card"><h3>Alertes importantes</h3>{(data.alerts||[]).map((a:any,i:number)=><p key={i}><span className={'badge '+(a.status==='Urgent'?'bad':'warn')}>{a.status}</span> {a.message}</p>)}</div>
  </>
}

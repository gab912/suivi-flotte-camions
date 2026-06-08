'use client';
import {useEffect,useState} from 'react';
import {supabase} from '@/lib/supabase';
export default function Alertes(){const [rows,setRows]=useState<any[]>([]);useEffect(()=>{supabase.from('alerts_view').select('*').then(r=>setRows(r.data||[]))},[]);return <><h2>Alertes</h2><div className="card">Les alertes vidange se déclenchent uniquement 2 000 km avant l’échéance.</div>{rows.map((a,i)=><div className="card" key={i}><span className={'badge '+(a.status==='Urgent'?'bad':'warn')}>{a.status}</span> {a.message}</div>)}</>}

'use client'
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/supabaseBrowser'

type Doctor = { id:number; name:string; specialty:string; city:string; modalities:string[]; price_pyg:number; rating:number; tags:string[]; info:string|null }
function formatPYG(n:number){ return new Intl.NumberFormat('es-PY',{style:'currency',currency:'PYG',maximumFractionDigits:0}).format(n) }

export default function Page(){
  const [q, setQ] = useState(''); const [esp, setEsp] = useState(''); const [ciudad, setCiudad] = useState(''); const [modalidad, setModalidad] = useState('')
  const [doctors, setDoctors] = useState<Doctor[]>([]); const [loading, setLoading] = useState(false)

  const query = useMemo(()=>{ const p=new URLSearchParams(); if(q)p.set('q',q); if(esp)p.set('esp',esp); if(ciudad)p.set('ciudad',ciudad); if(modalidad)p.set('modalidad',modalidad); return p.toString() }, [q,esp,ciudad,modalidad])
  async function load(){ setLoading(true); const res=await fetch('/api/doctors?'+query,{cache:'no-store'}); const data=await res.json(); setDoctors(data.items||[]); setLoading(false) }
  useEffect(()=>{ load() }, [query])

  return (<section className='grid md:grid-cols-[1.2fr_.8fr] gap-4'>
    <div className='card'>
      <h2 className='text-xl font-bold mb-2'>Encuentra tu médico</h2>
      <div className='grid md:grid-cols-5 gap-2'>
        <input className='input md:col-span-2' placeholder='Nombre, clínica o palabra clave' value={q} onChange={e=>setQ(e.target.value)} />
        <select className='input' value={esp} onChange={e=>setEsp(e.target.value)}><option value=''>Especialidad</option><option>Neumología</option><option>Cardiología</option><option>Medicina Interna</option><option>Pediatría</option><option>Dermatología</option></select>
        <select className='input' value={ciudad} onChange={e=>setCiudad(e.target.value)}><option value=''>Ciudad</option><option>Asunción</option><option>San Lorenzo</option><option>Lambaré</option><option>Ciudad del Este</option></select>
        <select className='input' value={modalidad} onChange={e=>setModalidad(e.target.value)}><option value=''>Modalidad</option><option>Presencial</option><option>Telemedicina</option></select>
      </div>
      <p className='mt-2 muted'>Debes tener el email verificado para reservar.</p>
      <div className='grid-auto mt-3'>{loading && <div className='muted'>Cargando…</div>}{!loading && doctors.map(d=>(<DoctorCard key={d.id} d={d}/>))}{!loading && doctors.length===0 && <div className='muted'>Sin resultados.</div>}</div>
    </div>
    <div className='card'><h2 className='text-xl font-bold mb-2'>Próximas disponibilidades</h2><Upcoming/></div>
  </section>)
}

function DoctorCard({ d }:{ d:Doctor }){
  const [open, setOpen] = useState(false)
  return (<div className='flex gap-3 border border-white/10 rounded-2xl p-3 bg-white/5'>
    <div className='avatar'>{d.name.split(' ').slice(0,2).map(x=>x[0]).join('')}</div>
    <div className='flex-1'>
      <div className='flex items-start justify-between gap-3'><div><div className='font-extrabold'>{d.name}</div><div className='muted'>{d.specialty} • {d.city} • ⭐ {d.rating}</div></div><div className='font-extrabold'>{formatPYG(d.price_pyg)}</div></div>
      <div className='flex flex-wrap gap-2 mt-2'>{d.tags.map(t=> <span key={t} className='chip'>{t}</span>)}</div>
      <div className='flex justify-end gap-2 mt-3'><button className='btn btn-secondary' onClick={()=>setOpen(true)}>Ver perfil</button><button className='btn' onClick={()=>setOpen(true)}>Reservar</button></div>
      {open && <BookingModal d={d} onClose={()=>setOpen(false)} />}
    </div></div>)
}

function BookingModal({ d, onClose }:{ d:Doctor; onClose:()=>void }){
  const [modalidad, setModalidad] = useState<'Presencial'|'Telemedicina'>('Presencial')
  const [fecha, setFecha] = useState<string>(''); const [hora, setHora] = useState<string>('09:00'); const [motivo, setMotivo] = useState<string>('Consulta general')
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [busy, setBusy] = useState(false); const [ok, setOk] = useState<string| null>(null)

  async function reservar(){
    setBusy(true)
    const start=new Date(fecha+'T'+hora+':00'); const end=new Date(start.getTime()+30*60000)
    const { data: sess } = await supabase.auth.getSession(); const token = sess.session?.access_token; const confirmed = (sess.session?.user as any)?.email_confirmed_at
    if(!token){ setOk('Debes iniciar sesión.'); setBusy(false); return }
    if(!confirmed){ setOk('Debes verificar tu email (revisa tu bandeja).'); setBusy(false); return }
    const res = await fetch('/api/bookings',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({doctor_id:d.id,start_time:start.toISOString(),end_time:end.toISOString(),modality:modalidad,reason:motivo,patient_name:name,patient_email:email})})
    const data = await res.json(); setBusy(false); if(res.ok){ setOk('✅ Reserva creada: '+ new Date(data.item.start_time).toLocaleString()) } else { setOk('❌ '+(data.error||'Intenta nuevamente')) }
  }
  return (<div className='fixed inset-0 bg-black/60 grid place-items-center z-50 p-3'><div className='w-full max-w-2xl rounded-2xl border border-white/10 bg-[#0d1430] p-4'>
    <div className='flex items-center justify-between'><div><h3 className='text-lg font-extrabold'>{d.name}</h3><p className='muted'>{d.specialty} • {d.city} • ⭐ {d.rating}</p></div><button className='btn btn-secondary' onClick={onClose}>Cerrar</button></div>
    <div className='h-px bg-white/10 my-3'/><h4 className='font-bold mb-2'>Reservar cita</h4>
    <div className='grid md:grid-cols-3 gap-2'><select className='input' value={modalidad} onChange={e=>setModalidad(e.target.value as any)}><option>Presencial</option><option>Telemedicina</option></select>
    <input className='input' type='date' value={fecha} onChange={e=>setFecha(e.target.value)}/>
    <select className='input' value={hora} onChange={e=>setHora(e.target.value)}>{['08:30','09:00','09:30','10:00','11:00','14:00','15:00','16:30','17:30','19:00'].map(h=><option key={h}>{h}</option>)}</select></div>
    <div className='grid md:grid-cols-2 gap-2 mt-2'><input className='input' placeholder='Tu nombre' value={name} onChange={e=>setName(e.target.value)}/><input className='input' placeholder='Tu email' value={email} onChange={e=>setEmail(e.target.value)}/></div>
    <input className='input mt-2' placeholder='Motivo de consulta (opcional)' value={motivo} onChange={e=>setMotivo(e.target.value)}/>
    <div className='flex justify-end gap-2 mt-3'><button className='btn btn-secondary' onClick={onClose}>Cancelar</button><button className='btn' onClick={reservar} disabled={busy}>{busy?'Creando…':'Confirmar'}</button></div>
    {ok && <p className='mt-2'>{ok}</p>}
  </div></div>)
}

function Upcoming(){ const [items,setItems]=useState<any[]>([]); useEffect(()=>{ fetch('/api/doctors?limit=4').then(r=>r.json()).then(d=>setItems(d.items||[])) },[])
  return (<div className='grid-auto'>{items.map(d=>(<div key={d.id} className='flex gap-3 border border-white/10 rounded-2xl p-3 bg-white/5'><div className='avatar'>{d.name.split(' ').slice(0,2).map((x:string)=>x[0]).join('')}</div><div className='flex-1'><div className='font-extrabold'>{d.name}</div><div className='muted'>{d.specialty} • {d.city}</div><div className='flex gap-2 flex-wrap mt-1'><span className='chip'>Próximo: Hoy</span>{d.modalities.map((m:string)=><span key={m} className='chip'>{m}</span>)}</div></div><button className='btn'>Reservar</button></div>))}</div>)
}

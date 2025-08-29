'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabaseBrowser'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function SignIn(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const router = useRouter()
  async function onSubmit(){
    setBusy(true); setMsg(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if(error) setMsg('Error: ' + error.message)
    else { setMsg('¡Bienvenido!'); router.push('/') }
  }
  return (<div className='max-w-md mx-auto card'><h1 className='text-2xl font-extrabold mb-2'>Entrar</h1>
    <input className='input mb-2' placeholder='Email' value={email} onChange={e=>setEmail(e.target.value)} />
    <input className='input mb-2' type='password' placeholder='Contraseña' value={password} onChange={e=>setPassword(e.target.value)} />
    <div className='flex justify-end gap-2'><Link className='btn btn-secondary' href='/'>Cancelar</Link><button className='btn' onClick={onSubmit} disabled={busy}>{busy?'Entrando…':'Entrar'}</button></div>
    {msg && <p className='mt-2'>{msg}</p>}
    <p className='muted mt-2'>¿No tienes cuenta? <Link className='link' href='/auth/signup'>Crear cuenta</Link></p></div>)
}

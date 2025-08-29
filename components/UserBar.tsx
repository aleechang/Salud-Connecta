'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseBrowser'

export default function UserBar(){
  const [email, setEmail] = useState<string | null>(null)
  useEffect(()=>{
    supabase.auth.getUser().then(({ data })=> setEmail(data.user?.email ?? null))
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session)=> setEmail(session?.user?.email ?? null))
    return () => { sub.subscription.unsubscribe() }
  }, [])
  async function logout(){ await supabase.auth.signOut() }
  return (
    <div className="flex items-center gap-3">
      {email ? (<><span className="text-sm muted hidden sm:inline">Hola, {email}</span><button className="btn btn-secondary" onClick={logout}>Salir</button></>) : (
        <div className="flex gap-2"><Link href="/auth/signin" className="btn btn-secondary">Entrar</Link><Link href="/auth/signup" className="btn">Crear cuenta</Link></div>
      )}
    </div>
  )
}

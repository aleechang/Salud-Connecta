import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { supabaseAdmin, supabaseWithUser } from '@/lib/supabaseServer'

const BookingSchema = z.object({
  doctor_id: z.number(),
  start_time: z.string().datetime(),
  end_time: z.string().datetime(),
  modality: z.enum(['Presencial','Telemedicina']),
  reason: z.string().optional(),
  patient_name: z.string().min(1),
  patient_email: z.string().email()
})

export async function POST(req: NextRequest){
  const body = await req.json().catch(()=>null)
  const parsed = BookingSchema.safeParse(body)
  if(!parsed.success){
    return NextResponse.json({ error: parsed.error.issues.map(i=>i.message).join(', ') }, { status: 400 })
  }
  const auth = req.headers.get('authorization') || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null
  if(!token){
    return NextResponse.json({ error:'No autenticado' }, { status: 401 })
  }

  // Verify token
  const admin = supabaseAdmin()
  const { data: userRes, error: userErr } = await admin.auth.getUser(token)
  if(userErr || !userRes?.user){
    return NextResponse.json({ error:'Token inválido' }, { status: 401 })
  }
  const user = userRes.user as any

  // Enforce email confirmation
  const confirmed = user.email_confirmed_at || user.confirmed_at || user.user_metadata?.email_verified || false
  if(!confirmed){
    return NextResponse.json({ error:'Debes verificar tu email antes de reservar.' }, { status: 403 })
  }

  // Use RLS with user's token
  const sb = supabaseWithUser(token)

  // Optional overlap check via RPC
  const { data: exists, error: e2 } = await sb.rpc('booking_overlap', {
    p_doctor_id: parsed.data.doctor_id,
    p_start: parsed.data.start_time,
    p_end: parsed.data.end_time
  })
  if(!e2 && Array.isArray(exists) && exists.length>0){
    return NextResponse.json({ error:'Horario no disponible' }, { status: 409 })
  }

  const { data, error } = await sb.from('bookings').insert({
    doctor_id: parsed.data.doctor_id,
    modality: parsed.data.modality,
    reason: parsed.data.reason || null,
    patient_name: parsed.data.patient_name,
    patient_email: parsed.data.patient_email,
    start_time: parsed.data.start_time,
    end_time: parsed.data.end_time,
    status: 'confirmada',
    patient_id: user.id
  }).select('*').single()

  if(error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ item: data }, { status: 201 })
}

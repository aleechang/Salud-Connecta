import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseServer'
export async function GET(req:NextRequest,{params}:{params:{id:string}}){const sb=supabaseAdmin();const {data,error}=await sb.from('doctors').select('*').eq('id',Number(params.id)).single(); if(error) return NextResponse.json({error:error.message},{status:500}); return NextResponse.json({item:data}) }

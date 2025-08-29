import './globals.css'
import Link from 'next/link'
import UserBar from '@/components/UserBar'
export default function RootLayout({children}:{children:React.ReactNode}){
return(<html lang='es'><body><header className='sticky top-0 z-50 backdrop-blur border-b border-white/10 bg-black/30'><nav className='container py-3 flex items-center justify-between'><div className='flex items-center gap-2 font-extrabold tracking-tight'><div className='w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-400 via-blue-400 to-cyan-400'></div>SaludConecta</div><div className='flex gap-2 items-center'><div className='flex gap-2 bg-white/5 p-1 rounded-full border border-white/10'><Link href='/' className='px-3 py-1.5 rounded-full hover:bg-white/5'>Paciente</Link><Link href='/medico' className='px-3 py-1.5 rounded-full hover:bg-white/5'>Médico</Link></div><UserBar/></div></nav></header><main className='container py-5'>{children}</main></body></html>) }

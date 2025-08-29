# SaludConecta — Next.js + Supabase (Auth + Vercel + Email verificado)

Proyecto listo para desplegar en **Vercel**, con **autenticación Supabase** y **verificación de email obligatoria** antes de reservar.

## 1) Variables de entorno
Configúralas en tu entorno local y en **Vercel → Project Settings → Environment Variables**:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` *(para verificar tokens en el backend)*

## 2) Supabase
- En **Authentication → Providers**, habilita **Email** (y, opcional, magic links).
- En **SQL Editor**, ejecuta `db/schema.sql` para crear tablas, RLS y datos de ejemplo.

## 3) Desarrollo local
```bash
npm install
npm run dev
# http://localhost:3000
```

## 4) Despliegue en Vercel
- Importa el repo en Vercel o sube el ZIP.
- Asegúrate de poner las variables de entorno anteriores en **Vercel** (Production/Preview).
- Build: `npm run build` (auto-configurado en `vercel.json`).

## Verificación de email
- **Cliente**: al reservar, se revisa `session.user.email_confirmed_at`. Si no está verificado, se avisa al usuario.
- **Servidor**: `POST /api/bookings` verifica el token y valida que el usuario tenga email verificado. Si no, responde **403**.

## Endpoints
- `GET /api/doctors?esp=&ciudad=&modalidad=&q=&limit=`
- `GET /api/doctors/:id`
- `GET /api/slots?doctor_id=&from=&limit=`
- `POST /api/bookings` (**Bearer** token + email verificado)

---

© 2025-08-29 — SaludConecta MVP Auth + Vercel + Email Verified

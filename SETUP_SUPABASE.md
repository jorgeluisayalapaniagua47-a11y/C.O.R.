Setup rápido para Supabase y Pinata
=================================

1) Crear `.env.local`

- Copia `.env.local.example` a `.env.local` y reemplaza los valores:

```
NEXT_PUBLIC_SUPABASE_URL=https://<tu-proyecto>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
PINATA_JWT=<tu-pinata-jwt>
NEXT_PUBLIC_GATEWAY_URL=https://gateway.pinata.cloud/ipfs/
# Opcional (solo si quieres usar el script de creación de usuarios):
# SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
```

2) Instalar dependencias de ayuda (solo si usarás el script `create-admin`):

```bash
npm install minimist node-fetch@2 --save-dev
```

3) Crear un usuario Admin (opcional) con el script:

```bash
# Exporta la key temporalmente en la terminal
export SUPABASE_SERVICE_ROLE_KEY="<service-role-key>"
export NEXT_PUBLIC_SUPABASE_URL="https://<tu-proyecto>.supabase.co"

# Ejecuta (ejemplo)
node scripts/create-admin.js --email=admin@example.com --password=AdminPass123
```

4) Reiniciar el servidor de desarrollo:

```bash
npm run dev
```

5) Probar login admin en `/admin` usando el email/contraseña creados.

Notas de seguridad:
- Nunca subas `SUPABASE_SERVICE_ROLE_KEY` o `PINATA_JWT` a un repositorio público.
- Usa `PINATA_JWT` solo en el servidor (Server Actions), no lo marques con `NEXT_PUBLIC_`.

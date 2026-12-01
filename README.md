# equilibrium

Interfaz para captar inscripciones a la convención. Next.js (App Router) con Airtable como backend y Cloudinary para subir el comprobante de pago.

## Correr en local

```bash
npm install
cp .env.example .env.local   # y llena los valores reales
npm run dev                  # http://localhost:3000
```

## Variables de entorno

| Variable | Dónde se usa | Secreta |
|---|---|---|
| `AIRTABLE_TOKEN` | Servidor (`lib/airtable.ts`) | Sí |
| `AIRTABLE_BASE_ID`, `AIRTABLE_TABLE_ID` | Servidor | No |
| `AIRTABLE_CONFIG_RECORD_ID` | Servidor: registro con el contador `RegisterAutoincrement` | No |
| `NEXT_PUBLIC_CLOUDINARY_*` | Navegador (widget de subida) | No, son públicas por diseño |

`.env.local` está en `.gitignore`. En producción (Vercel u otro hosting) se configuran en el panel del proyecto.

## Estructura

```
app/
  page.tsx                          página única del registro
  api/medicos/buscar                POST: busca al médico por nombre y apellido
  api/medicos/[id]/contacto         PATCH: guarda datos personales (paso 2)
  api/medicos/[id]/registro         POST: comprobante + factura opcional, asigna idNumber y marca Registrado
components/                         un componente por paso del flujo
lib/airtable.ts                     único lugar que habla con Airtable (solo servidor)
styles/                             CSS original
public/asets, public/fonts          imágenes y fuentes
```

El navegador nunca habla directo con Airtable: todo pasa por `/api`, así que el token no se expone.

Documentación completa (flujo, API, modelo de datos, despliegue, seguridad): [`docs/DOCUMENTACION.md`](docs/DOCUMENTACION.md).

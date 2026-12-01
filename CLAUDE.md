# CLAUDE.md

Registro para la convención Equilibrium (Borgatta). Next.js 16 App Router + React 19 + TypeScript, con Airtable como base de datos y Cloudinary para el comprobante de pago. Documentación completa en `docs/DOCUMENTACION.md`: léela antes de cambios grandes.

## Comandos
- `npm run dev`: desarrollo en http://localhost:3000
- `npm run build`: build de producción (también revisa tipos). Córrelo antes de dar algo por terminado.
- `npm run typecheck`: solo TypeScript
- No hay tests ni linter configurados. Verifica en el navegador o con `curl` a `/api/*`.

## Arquitectura en una línea
`components/RegistrationFlow.tsx` guarda el estado de los 4 pasos → `lib/api.ts` (navegador) → `app/api/medicos/*` (servidor) → `lib/airtable.ts` → Airtable.

## Reglas
- **Airtable solo desde el servidor.** Nunca importes `lib/airtable.ts` ni `lib/env.ts` en componentes cliente (tienen `server-only`). Nada de `fetch` a `api.airtable.com` desde el navegador.
- **Secretos solo en variables de entorno.** Nunca escribas tokens, ids de base ni API keys en el código. Una variable nueva va en `.env.example` (sin valor) y en la tabla de la sección 6 de `docs/DOCUMENTACION.md`. Nunca le pongas `NEXT_PUBLIC_` a un secreto.
- **No hay ambiente de pruebas.** `.env.local` apunta a la base de producción. Buscar es seguro (solo lee); `PATCH /contacto` y `POST /registro` escriben datos reales y avanzan el folio `RegisterAutoincrement`. No los ejecutes sin permiso explícito.
- **Valores de catálogo = datos en Airtable.** No corrijas la ortografía de los valores en `lib/catalogos.ts` (p. ej. `"Fisíca"`, estados en snake_case) sin migrar los datos. Los textos visibles sí se pueden corregir.
- **El CSS depende de clases e ids con typos** (`warpper-step`, `wapperformUpdate`, `succes-mesage`, `inactive`, `hidden`). No los renombres sin actualizar `styles/`.
- La visibilidad se controla con las clases `inactive` / `hidden`, no con renderizado condicional. Mantén ese patrón para no romper las transiciones y estilos.
- Los mensajes de validación y su orden replican el sitio original. Si cambias uno, actualiza la tabla del paso correspondiente en la documentación.
- Al agregar o cambiar una ruta API: valida el id con `isMedicoRecordId` (impide tocar el registro de configuración) y devuelve errores como `{ error }`.
- Assets en `public/asets/` (sí, "asets"). Se referencian con ruta absoluta: `/asets/...`.

## Idioma
Código, comentarios, UI y commits en español.

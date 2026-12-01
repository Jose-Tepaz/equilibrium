# Equilibrium — Documentación del proyecto

Sitio de registro para la convención **Equilibrium**, un evento exclusivo de Borgatta. Un médico que ya existe en la base de Borgatta confirma su identidad, actualiza sus datos, sube su comprobante de pago y, opcionalmente, deja sus datos de facturación.

- **Repositorio:** https://github.com/Jose-Tepaz/equilibrium
- **Sitio público enlazado desde el logo:** https://equilibrium.borgatta.com.mx

---

## 1. Stack

| Pieza | Tecnología | Notas |
|---|---|---|
| Framework | Next.js 16 (App Router) | Una sola página (`/`) + 3 rutas API |
| UI | React 19 + TypeScript | Componentes cliente, estado con `useState` |
| Estilos | CSS plano (`styles/app.css`, `styles/appmobile.css`) | El mismo CSS del sitio original; móvil en `@media (max-width: 992px)` |
| Alertas | SweetAlert2 | Helper único `showError()` en `lib/alerts.ts` |
| Base de datos | Airtable (API REST) | Solo se usa desde el servidor |
| Archivos | Cloudinary Upload Widget | Corre en el navegador, sube el comprobante y devuelve una URL |

No hay base de datos propia, ni autenticación de usuarios, ni tests automatizados.

---

## 2. Estructura de carpetas

```
app/
  layout.tsx                         <html>, CSS global, favicon y script del widget de Cloudinary
  page.tsx                           Renderiza <RegistrationFlow />
  api/medicos/
    buscar/route.ts                  POST  búsqueda por nombre
    [id]/contacto/route.ts           PATCH datos personales (paso 2)
    [id]/registro/route.ts           POST  cierre del registro (pasos 3 y 4)
components/
  RegistrationFlow.tsx               Orquesta el flujo y guarda todo el estado
  Steps.tsx                          Indicador de pasos (versión desktop y móvil)
  SearchSection.tsx                  Paso 1
  ContactForm.tsx                    Paso 2
  UploadSection.tsx                  Paso 3
  InvoiceForm.tsx                    Paso 4
  icons.tsx                          Íconos SVG y el enlace "Atrás"
lib/
  airtable.ts                        Cliente de Airtable (server-only)
  env.ts                             Lectura de variables de entorno del servidor (server-only)
  api.ts                             Funciones del navegador que llaman a /api
  types.ts                           Contratos navegador ↔ API
  catalogos.ts                       Opciones de los selects (países, estados, edades, etc.)
  normalize.ts                       Normalización del nombre para la búsqueda
  alerts.ts                          Alerta de error con el estilo del sitio
styles/                              CSS original
public/asets/, public/fonts/         Imágenes y fuentes (la carpeta se llama "asets" a propósito: así venía y así la referencian el CSS y los componentes)
```

---

## 3. Flujo del usuario

```mermaid
flowchart TD
    A[Paso 1: nombre + apellidos] -->|POST /api/medicos/buscar| B{Resultado}
    B -->|no-existe o error| C[Mensaje: no estás registrado en Borgatta]
    B -->|registrado| D[Mensaje: ya estás registrado]
    B -->|existe| E[Bienvenido → Siguiente]
    E --> F[Paso 2: datos personales]
    F -->|PATCH /contacto en segundo plano| G[Paso 3: subir comprobante a Cloudinary]
    G --> H[Paso 4: ¿necesitas factura?]
    H -->|No| I[POST /registro sin factura]
    H -->|Sí + datos fiscales| J[POST /registro con factura]
    I --> K[Pantalla de gracias]
    J --> K
```

### Paso 1: ¿Estás registrado? (`SearchSection`)
- Pide **Nombre(s)** y **Apellidos**. Si alguno está vacío muestra "Campo Nombre vacío" o "Campo Apellido vacío".
- Mientras consulta, el botón muestra "Validando datos..." y queda desactivado.
- Hay tres resultados posibles, y en los tres se oculta el formulario:
  - **no-existe:** "Lo sentimos, aún no estás registrado en Borgatta…" con el correo de contacto `e_continua@borgatta.com.mx`. **Cualquier error de red o de Airtable también cae aquí**, igual que en el sitio original.
  - **registrado:** "Ya estás registrado".
  - **existe:** "Eres parte de Borgatta, bienvenido" y un botón **Siguiente**.
- El enlace "Atrás" de estas pantallas recarga la página (`<a href="">`), como en el original.

### Paso 2: Datos personales (`ContactForm`)
- El correo llega prellenado con el `Correo` que ya tenía el registro en Airtable.
- Las validaciones se ejecutan en este orden y se detienen en el primer error:

| Campo | Regla | Mensaje |
|---|---|---|
| Correo | `/^([\da-z_.-]+)@([\da-z.-]+)\.([a-z.]{2,6})$/` (solo minúsculas) | Introduce un correo válido |
| Celular | Solo dígitos, de 7 a 15 | Introduce un número de teléfono válido |
| Hobbie | No vacío | Introduce un hobbie |
| País | México, Guatemala o Panamá | Elije un país |
| Estado | Solo si el país es México | Elije un estado |
| Especialidad | No vacía | Elije una especialidad |
| Rango de edad | Una opción seleccionada | Selecciona una edad |

- Al dar **Siguiente**, los datos se guardan **en segundo plano** y el usuario avanza de inmediato. Si el guardado falla aparece "Error al actualizar los datos", pero el usuario ya está en el paso 3. Es el comportamiento original.

### Paso 3: Comprobante de pago (`UploadSection`)
- Muestra la cuota (**$4,500.00 MXN**) y los datos bancarios. Esos datos están escritos en el componente; si cambian, se editan ahí.
- **Subir comprobante** abre el widget de Cloudinary: un solo archivo jpg, jpeg, png o pdf de máximo 5 MB.
- Al subir, se muestra la vista previa y aparecen **Cambiar imagen** y **Siguiente**.
- "Atrás" regresa al paso 2 sin perder lo capturado.

### Paso 4: Facturación (`InvoiceForm`)
- Pregunta **¿Necesitas factura?**. Por defecto está marcado "No es necesario".
- **Sin factura:** el botón Siguiente cierra el registro de inmediato.
- **Con factura:** pide razón social, tipo de persona, régimen fiscal, RFC, uso de CFDI y código postal, todos obligatorios.
- Mientras se envía, los botones quedan desactivados. Si falla, se muestra el error y el usuario puede reintentar.
- Si sale bien, aparece la pantalla "¡Gracias por registrarte en Equilibrium!".

---

## 4. API interna

Las tres rutas viven en `app/api/medicos/` y son las **únicas** que hablan con Airtable. Las respuestas de error siempre tienen la forma `{ "error": "mensaje" }`.

### `POST /api/medicos/buscar`
```json
// Request
{ "nombre": "Ana María", "apellido": "Pérez López" }

// Respuestas 200
{ "status": "no-existe" }
{ "status": "registrado" }
{ "status": "existe", "medico": { "id": "recXXXXXXXXXXXXXX", "correo": "ana@ejemplo.com" } }
```
- Normaliza `"nombre apellido"`: minúsculas, sin tildes y `ñ` → `n` (`lib/normalize.ts`).
- Busca con la fórmula `Find("<texto>", Name)`, escapando comillas y barras invertidas.
- Si hay varias coincidencias usa **la primera**.
- Errores: `400` si falta el nombre o el apellido; `502` si Airtable falla.

### `PATCH /api/medicos/[id]/contacto`
```json
{ "correo": "", "telefono": "", "hobbie": "", "pais": "", "estado": "", "especialidad": "", "edad": "" }
```
- Todos los campos deben ser string.
- Escribe `Correo`, `Telefono`, `Hobbie`, `Pais`, `Especialidad` y `Edad`. `Estado` solo se escribe si `pais === "México"`.
- Errores: `400` si el id es inválido o faltan datos; `502` si Airtable falla.

### `POST /api/medicos/[id]/registro`
```json
{
  "comprobanteUrl": "https://res.cloudinary.com/<cloud>/...",
  "factura": null
}
// o con factura:
{
  "comprobanteUrl": "https://res.cloudinary.com/<cloud>/...",
  "factura": {
    "razonSocial": "", "tipoPersona": "", "regimenFiscal": "",
    "rfc": "", "cfdi": "", "codigoPostal": ""
  }
}
```
Pasos internos:
1. Valida el id y que `comprobanteUrl` empiece con `https://res.cloudinary.com/<NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME>/`.
2. Lee el registro del médico. Si `Registrado === true`, responde `409`.
3. Lee `RegisterAutoincrement` del registro de configuración.
4. Hace un PATCH al médico con `Comprobante`, `idNumber` (el contador con relleno a 3 dígitos: `7` → `"007"`), `Registrado: true` y los campos de factura, si vienen.
5. Hace un PATCH al registro de configuración con `RegisterAutoincrement + 1`.

Errores: `400` (id, comprobante o factura inválidos), `409` (ya registrado), `502` (Airtable).

**Validación de ids** (`isMedicoRecordId`): debe tener el formato `rec` + 14 caracteres alfanuméricos y **no puede ser** el registro de configuración.

---

## 5. Modelo de datos en Airtable

Una sola tabla (`AIRTABLE_TABLE_ID`) guarda a los médicos **y además** un registro especial de configuración (`AIRTABLE_CONFIG_RECORD_ID`).

| Campo | Tipo | Quién lo escribe | Uso |
|---|---|---|---|
| `Name` | Texto | Borgatta (precargado) | Se busca con `FIND`. **`FIND` distingue mayúsculas**: la búsqueda envía el nombre en minúsculas y sin tildes, así que este campo debe estar guardado igual |
| `Correo` | Texto | Precargado / paso 2 | Prellena el paso 2 |
| `Registrado` | Checkbox | Paso 4 | Marca el registro como terminado |
| `Telefono`, `Hobbie`, `Pais`, `Estado`, `Especialidad`, `Edad` | Texto | Paso 2 | Datos personales |
| `Comprobante` | Adjunto | Paso 4 | Airtable descarga el archivo desde la URL de Cloudinary |
| `idNumber` | Texto | Paso 4 | Folio consecutivo con relleno a 3 dígitos |
| `Razon`, `Tipo-de-persona`, `Regimen-fiscal`, `RFC-con-homoclave`, `Categoria-CFDI`, `Codigo-postal` | Texto | Paso 4 (si pide factura) | Facturación |
| `RegisterAutoincrement` | Número | Paso 4 | **Solo en el registro de configuración.** Siguiente folio |

Los valores de los selects se guardan tal cual en Airtable, así que **no hay que corregir su ortografía sin migrar los datos existentes**. Por ejemplo `"Fisíca"`, y los estados en formato `snake_case` (`nuevo_leon`). Todos los catálogos están en `lib/catalogos.ts`.

---

## 6. Variables de entorno

Están definidas en `.env.example`. Los valores reales van en `.env.local` en local y en el panel del hosting en producción. `.env*.local` y `.env` están en `.gitignore`.

| Variable | Alcance | Secreta | Descripción |
|---|---|---|---|
| `AIRTABLE_TOKEN` | Servidor | **Sí** | Personal Access Token con lectura y escritura sobre la base |
| `AIRTABLE_BASE_ID` | Servidor | No | Id de la base (`app…`) |
| `AIRTABLE_TABLE_ID` | Servidor | No | Id de la tabla (`tbl…`) |
| `AIRTABLE_CONFIG_RECORD_ID` | Servidor | No | Registro con `RegisterAutoincrement` (`rec…`) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Navegador + servidor | No | También se usa para validar la URL del comprobante |
| `NEXT_PUBLIC_CLOUDINARY_API_KEY` | Navegador | No | API key pública del widget |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Navegador | No | Preset *unsigned* de Cloudinary |

Reglas:
- Lo que lleva `NEXT_PUBLIC_` **se copia dentro del JS del navegador al compilar**. Nunca le pongas ese prefijo a un secreto.
- `lib/env.ts` y `lib/airtable.ts` importan `server-only`: si un componente cliente los importa, el build falla. Eso es a propósito.
- Las `NEXT_PUBLIC_*` se leen al compilar: si cambian, hay que volver a compilar y desplegar.
- Si falta una variable del servidor, la API responde `502` y el log muestra `Falta la variable de entorno X`.

---

## 7. Desarrollo local

```bash
npm install
cp .env.example .env.local     # llenar valores reales
npm run dev                    # http://localhost:3000 con recarga en caliente
```

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compila para producción y revisa los tipos |
| `npm run start` | Sirve el build (requiere `npm run build` antes) |
| `npm run typecheck` | Solo TypeScript (`tsc --noEmit`) |

> ⚠️ **No hay ambiente de pruebas.** Local apunta a la misma base de Airtable que producción. Buscar es seguro porque solo lee, pero completar los pasos 2 y 4 escribe datos reales y avanza el folio `RegisterAutoincrement`. Usa un registro de prueba y bórralo después, o crea una base de Airtable de prueba y apunta `.env.local` a ella.

---

## 8. Despliegue

Es un proyecto Next.js estándar: sirve cualquier hosting con runtime de Node (Vercel, Netlify, Render, un VPS con `npm run build && npm run start`, etc.).

Checklist:
1. Cargar las 7 variables de la sección 6 en el hosting.
2. Hacer el build (`npm run build`) **después** de cargar las variables, por las `NEXT_PUBLIC_*`.
3. Probar en producción: buscar un nombre inexistente debe mostrar "no estás registrado" y **no** un error en la consola.

La raíz `/` se sirve con `Cache-Control: no-cache, no-store, must-revalidate`, configurado en `next.config.ts`, igual que pedía el `index.html` original.

---

## 9. Seguridad

**Qué cambió respecto al sitio original:** antes el token de Airtable estaba en `src/app.js` y lo descargaba cualquier visitante. Ahora solo vive en el servidor.

**Pendiente crítico:** el token anterior **sigue en el historial de git** (commits anteriores a la migración) y el repositorio está en GitHub. Hay que **rotarlo**: crear un token nuevo en Airtable, ponerlo en `.env.local` y en el hosting, y revocar el anterior.

**Límites que se mantienen (riesgos aceptados por ahora):**
- **No hay autenticación.** Cualquiera que conozca el nombre completo de un médico no registrado obtiene su `id` y su correo, y puede completar el registro a su nombre.
- **El folio no es atómico.** Se lee `RegisterAutoincrement` y se escribe `+1` en dos llamadas separadas. Dos registros casi simultáneos pueden recibir el mismo `idNumber`. Para evitarlo haría falta un candado o un contador fuera de Airtable.
- **Búsqueda por subcadena.** `FIND` encuentra el texto dentro de `Name`, así que un nombre corto puede coincidir con otro médico. Siempre se usa la primera coincidencia.
- **Sin límite de peticiones** en las rutas `/api`. Airtable limita a 5 peticiones por segundo por base.

---

## 10. Particularidades heredadas (no son bugs nuevos)

Se conservaron a propósito para no cambiar el comportamiento ni los datos:

- Los rangos de edad se traslapan (`"45-60"` y `"46 a 55"`).
- Errores ortográficos en textos y valores: `"Fisíca"`, `"Selecciona un tipo de personan"`, `"Elije un país"`, `"Razon social"`, etc. Los **valores** se guardan en Airtable, así que antes de cambiarlos hay que migrar los datos existentes. Los **textos** visibles se pueden corregir sin riesgo.
- Nombres de clases e ids con typos (`warpper-step`, `wapperformUpdate`, `succes-mesage`, `serch-input`). El CSS depende de ellos.
- Carpeta `public/asets/` (sin la segunda "s").
- Hay ~29 imágenes en `public/asets/` que ya no se usan (loaders, imágenes de CIAM, `paso-*.svg`, etc.). Se pueden borrar tras confirmar que nada externo las enlaza.

---

## 11. Problemas comunes

| Síntoma | Causa probable | Solución |
|---|---|---|
| Todos ven "no estás registrado" | La API responde 502: token inválido, revocado o variable faltante | Revisar los logs del servidor y las variables de entorno |
| Un médico existente no aparece | Su `Name` en Airtable tiene mayúsculas o tildes, o el nombre no coincide exactamente | Normalizar `Name` en Airtable (minúsculas, sin tildes) |
| "Subir comprobante" no hace nada | El script de Cloudinary no cargó (bloqueador o red) | Revisar la consola; el log dice "El widget de Cloudinary aún no carga" |
| "Comprobante inválido" al finalizar | `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` no coincide con la cuenta del widget | Corregir la variable y volver a compilar |
| Dos médicos con el mismo `idNumber` | Registros simultáneos (ver sección 9) | Corregir a mano en Airtable |
| El build falla con "server-only" | Un componente cliente importó `lib/airtable.ts` o `lib/env.ts` | Llamar a la API desde `lib/api.ts` en su lugar |

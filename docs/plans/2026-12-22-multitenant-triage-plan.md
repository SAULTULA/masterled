# Plataforma Multi-Tenant de Pre-Filtro y Gestión de Consultas — Plan de Implementación

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or superpowers:subagent-driven-development to implement this plan task-by-task.

**Goal:** Construir una aplicación web multi-tenant en React + Vite con Supabase (y modo demo local precargado para Master Led Service TV) que resuelva el problema de mensajes colgados mediante un embudo público de pre-filtro (`/t/:slug`) y un panel de gestión con aviso a WhatsApp en 1 clic (`/admin`).

**Architecture:** Frontend SPA en React + Vite + React Router estilizado exclusivamente con CSS Modules (`.module.css`) bajo metodología BEM y variables nativas en `src/styles/variables.css`. La capa de datos (`dataService.ts`) abstrae Supabase (Postgres con RLS + Auth + Storage) y cae automáticamente a un repositorio en `localStorage` con datos reales de Master Led Service TV cuando no hay credenciales de Supabase configuradas.

**Tech Stack:** React 18+, Vite, TypeScript, React Router DOM, `@supabase/supabase-js`, Vitest + `@testing-library/react`, CSS Modules (BEM).

---

### Task 1: Inicializar proyecto React + Vite + TypeScript + Vitest

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`

**Step 1: Crear estructura base con Vite**

Run: `npm create vite@latest . -- --template react-ts` (o inicializar en directorio limpio preservando `info.md` y `docs/`)
Expected: Proyecto Vite TypeScript creado sin sobrescribir `info.md` ni `docs/`.

**Step 2: Instalar dependencias de routing, Supabase y testing**

Run: `npm install react-router-dom @supabase/supabase-js lucide-react && npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom`
Expected: `package.json` actualizado con todas las dependencias.

**Step 3: Configurar script de test en `package.json` y `vite.config.ts`**

Agregar `"test": "vitest run"` en `package.json` y configurar `test: { environment: 'jsdom', globals: true }` en `vite.config.ts`.

**Step 4: Verificar que Vitest y Vite build funcionan**

Run: `npm run build`
Expected: Build exitoso sin errores.

---

### Task 2: Sistema de Diseño y Estilos Base (BEM + CSS Variables)

**Files:**
- Create: `src/styles/variables.css`
- Create: `src/styles/global.css`
- Modify: `src/main.tsx` (importar `variables.css` y `global.css`)

**Step 1: Crear `src/styles/variables.css`**

Definir variables nativas para:
- Paleta oscura moderna de alto contraste (`--color-bg`, `--color-surface`, `--color-surface-elevated`, `--color-border`, `--color-text`, `--color-text-muted`)
- Color de acento sobreescribible por tenant (`--tenant-accent: #25d366; --tenant-accent-hover: #1ebe5d;`)
- Estados semánticos (`--status-pending`, `--status-quoted`, `--status-progress`, `--status-ready`, `--status-closed`)
- Tipografía fluida con `clamp()` (`--font-size-xs` a `--font-size-2xl`)
- Espaciados (`--space-1` a `--space-8`), radios (`--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-full`) y sombras.

**Step 2: Crear `src/styles/global.css`**

Reset mínimo, tipografía base (`Inter` / system-ui), estilos base de botones/inputs accesibles y foco visible. Sin clases de utilidad.

---

### Task 3: Esquema SQL Multi-Tenant y Políticas RLS para Supabase

**Files:**
- Create: `supabase/schema.sql`
- Create: `.env.example`

**Step 1: Escribir `supabase/schema.sql`**

Incluir:
- Tablas `tenants`, `tenant_members`, `tickets` con `uuid_generate_v4()` / `gen_random_uuid()`.
- Índices en `tenants(slug)` y `tickets(tenant_id, status, created_at desc)`.
- Habilitar RLS en las 3 tablas.
- Políticas RLS:
  - `tenants`: `SELECT` público donde `is_active = true`; `UPDATE` para miembros en `tenant_members`.
  - `tickets`: `INSERT` público validando que `tenant_id` pertenezca a un tenant activo; `SELECT`, `UPDATE`, `DELETE` solo para usuarios autenticados presentes en `tenant_members` para ese `tenant_id`.
- Seed SQL opcional para `masterled`.

**Step 2: Crear `.env.example`**

Variables `VITE_SUPABASE_URL=` y `VITE_SUPABASE_ANON_KEY=`.

---

### Task 4: Tipos de Dominio, Presets por Rubro y Seed de Master Led

**Files:**
- Create: `src/types/domain.ts`
- Create: `src/data/presets.ts`
- Create: `src/data/masterLedSeed.ts`
- Test: `src/data/__tests__/presets.test.ts`

**Step 1: Escribir test fallido para presets y seed**

Verificar que cada preset (`tv_electronics`, `ac_hvac`, `mobile_pc`, `general_service`) tenga pasos válidos y que `MASTER_LED_TENANT` tenga slug `masterled`, dirección en San Francisco Solano, y tickets iniciales basados en `info.md`.

**Step 2: Ejecutar test para confirmar fallo**

Run: `npm test`
Expected: FAIL (módulos no existen).

**Step 3: Implementar `domain.ts`, `presets.ts` y `masterLedSeed.ts`**

Definir interfaces `Tenant`, `FormStep`, `FormField`, `Ticket`, `TicketStatus`, `MessageTemplates`.

**Step 4: Ejecutar test para confirmar pase**

Run: `npm test`
Expected: PASS.

---

### Task 5: Utilidad de Mensajes y Enlaces de WhatsApp (TDD)

**Files:**
- Create: `src/utils/whatsapp.ts`
- Test: `src/utils/__tests__/whatsapp.test.ts`

**Step 1: Escribir test fallido**

Probar:
- Limpieza de número telefónico argentino/internacional (`formatPhoneForWhatsApp`).
- Generación de mensaje estructurado desde el formulario público (`buildInquiryWhatsAppMessage`).
- Generación de mensaje desde el panel del técnico según estado (`buildStatusReplyWhatsAppMessage` para `pending`, `quoted`, `ready`).
- Construcción de URL `https://wa.me/<phone>?text=<encoded>`.

**Step 2: Ejecutar test para confirmar fallo**

Run: `npm test`
Expected: FAIL.

**Step 3: Implementar `src/utils/whatsapp.ts`**

**Step 4: Ejecutar test para confirmar pase**

Run: `npm test`
Expected: PASS.

---

### Task 6: Servicio de Datos Multi-Tenant (Supabase + Fallback Demo Local)

**Files:**
- Create: `src/services/supabaseClient.ts`
- Create: `src/services/dataService.ts`
- Test: `src/services/__tests__/dataService.test.ts`

**Step 1: Escribir test fallido**

Probar en modo local (`localStorage`):
- `getTenantBySlug('masterled')` devuelve el tenant seed.
- `createTicket(tenantId, payload)` genera código correlativo (ej. `ML-105`), estado `pending` y persiste en `localStorage`.
- `listTickets(tenantId, filter)` filtra por estado y ordena por más reciente.
- `updateTicket(ticketId, patch)` actualiza estado, precio estimado, notas y `last_contacted_at`.
- `createTenant(...)` permite dar de alta un nuevo negocio multi-tenant desde el modo demo.

**Step 2: Ejecutar test para confirmar fallo**

Run: `npm test`
Expected: FAIL.

**Step 3: Implementar `supabaseClient.ts` y `dataService.ts`**

**Step 4: Ejecutar test para confirmar pase**

Run: `npm test`
Expected: PASS.

---

### Task 7: Flujo Público del Cliente (`/t/:slug`)

**Files:**
- Create: `src/components/TriageWizard.tsx`
- Create: `src/components/TriageWizard.module.css`
- Create: `src/pages/PublicTriagePage.tsx`
- Create: `src/pages/PublicTriagePage.module.css`

**Step 1: Construir `TriageWizard`**

Wizard de 3 pasos controlado por `tenant.form_schema`:
- Barra de progreso visual.
- Paso 1 y 2: inputs y botones de selección rápida (`chip`/`card` táctiles) para evitar que el cliente escriba de más.
- Paso 3: detalle libre, carga de foto (en modo local convierte a DataURL comprimida o nombre de archivo; en Supabase sube a Storage) + nombre y WhatsApp.
- Al enviar: llama a `dataService.createTicket(...)`, muestra pantalla de confirmación con código `#ML-XXX` y botón primario **"Enviar por WhatsApp ahora"** (`wa.me`).

**Step 2: Construir `PublicTriagePage`**

Carga el tenant por `:slug`, aplica `--tenant-accent` dinámicamente, muestra cabecera con ubicación (San Francisco Solano), botón directo a Google Maps, horarios de atención y el `TriageWizard`.

---

### Task 8: Panel del Técnico (`/admin`) y Gestión de Mensajes Colgados

**Files:**
- Create: `src/components/TicketCard.tsx`
- Create: `src/components/TicketCard.module.css`
- Create: `src/components/TicketDetailModal.tsx`
- Create: `src/components/TicketDetailModal.module.css`
- Create: `src/pages/AdminDashboardPage.tsx`
- Create: `src/pages/AdminDashboardPage.module.css`

**Step 1: Construir `TicketCard` y `TicketDetailModal`**

- `TicketCard`: Muestra código, tiempo transcurrido ("Hace 2h · Sin responder"), resumen del equipo/falla, estado con badge semántico, y botón rápido de **"WhatsApp 1 clic"**.
- `TicketDetailModal`: Muestra todas las respuestas del formulario, foto adjunta, selector de estado, campo de presupuesto estimado, notas internas y botones de respuesta rápida por WhatsApp según estado (actualiza `last_contacted_at` al hacer clic).

**Step 2: Construir `AdminDashboardPage`**

- Selector de tenant activo (para probar multi-tenant fácilmente en demo o cambiar entre talleres).
- KPIs rápidos: *Sin responder*, *En taller*, *Listos para retirar*.
- Tabs por estado + buscador en tiempo real.
- Botón para copiar link público (`/t/:slug`) y botón a `/admin/settings`.

---

### Task 9: Configuración Multi-Tenant (`/admin/settings`), Home Demo (`/`) y Routing

**Files:**
- Create: `src/pages/AdminSettingsPage.tsx`
- Create: `src/pages/AdminSettingsPage.module.css`
- Create: `src/pages/HomePage.tsx`
- Create: `src/pages/HomePage.module.css`
- Modify: `src/App.tsx`

**Step 1: Construir `AdminSettingsPage`**

- Editar datos del taller (nombre, slug, WhatsApp, dirección, Google Maps, horarios, color de acento).
- Elegir preset de rubro (`TV/Electrónica`, `Aires`, `Celulares/PC`, `General`) o editar opciones de fallas rápidas.
- Sección **"Crear nuevo negocio (Multi-Tenant)"** para demostrar cómo sumás otro cliente en segundos.

**Step 2: Construir `HomePage` y conectar `App.tsx`**

- Landing limpia de presentación/acceso rápido con tarjetas para:
  1. Ver demo pública de **Master Led Service TV** (`/t/masterled`)
  2. Abrir **Panel de Consultas del Técnico** (`/admin`)
  3. Configurar / Crear otro rubro (`/admin/settings`)

---

### Task 10: Verificación Final (Tests, Build y Prueba End-to-End en Navegador)

**Files:**
- Verify all files

**Step 1: Ejecutar suite de tests unitarios**

Run: `npm test`
Expected: Todos los tests pasan sin errores.

**Step 2: Ejecutar build de producción**

Run: `npm run build`
Expected: Compilación TypeScript y bundle Vite sin errores ni warnings críticos.

**Step 3: Verificar flujo completo en navegador**

Iniciar servidor de desarrollo, abrir `/`, navegar a `/t/masterled`, enviar una consulta de prueba, verificar que aparezca en `/admin` bajo "Pendiente", abrir la ficha, generar respuesta de WhatsApp y verificar persistencia.

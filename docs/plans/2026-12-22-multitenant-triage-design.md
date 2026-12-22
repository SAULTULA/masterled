# Diseño: Plataforma Multi-Tenant de Pre-Filtro y Gestión de Consultas ("Sin Mensajes Colgados")

**Fecha:** 2026-12-22
**Cliente piloto / Demo:** Master Led Service TV (San Francisco Solano, Zona Sur)
**Stack:** React + Vite + React Router + CSS Modules (BEM) + `variables.css` + Supabase (Postgres + RLS + Auth + Storage) con fallback de modo demo local (`localStorage`).

---

## 1. Problema y Objetivo

Los técnicos y comercios de servicios que reciben alto volumen de consultas por redes sociales (Facebook/Instagram/TikTok) y WhatsApp sufren dos cuellos de botella:
1. **Mensajes repetitivos sin datos:** Preguntas constantes por ubicación, horarios o consultas incompletas (*"tengo un TV que no anda"* sin marca, modelo ni foto).
2. **Mensajes colgados:** Los clientes sienten que no les responden, comentan negativamente en redes y se pierden ventas.

**Objetivo:** Crear una plataforma **multi-tenant** donde cada negocio/técnico tenga:
- Un **enlace público de pre-filtro rápido** (`/t/:slug`) que muestra dirección/horarios al instante y guía al cliente en 3 pasos antes de derivar a WhatsApp.
- Un **panel privado (`/admin`)** que registra **todas** las consultas enviadas desde el formulario (incluso si el cliente no llega a mandar el WhatsApp), permite gestionarlas por estado y responder/avisar por WhatsApp en 1 clic.

---

## 2. Arquitectura Multi-Tenant

- **Estrategia de tenancy:** Ruta por slug (`/t/:slug` para el flujo público del cliente, `/admin` para el panel del técnico autenticado).
- **Configurabilidad por rubro (`form_schema` en JSONB):** Cada tenant define sus pasos y preguntas sin cambios de código ni migraciones. Incluye presets iniciales:
  - `tv_electronics` (Master Led Service TV: Marca, Pulgadas, Falla rápida, Modelo/Etiqueta, Foto).
  - `ac_hvac` (Aires acondicionados: Tipo de equipo, Frigorías, Servicio/Falla, Barrio).
  - `mobile_pc` (Celulares/PC: Dispositivo, Modelo, Falla, Urgencia).
  - `general_service` (Servicio técnico general).

---

## 3. Flujos Principales

### A. Flujo Público (`/t/:slug`)
1. **Header de Respuesta Inmediata:** Nombre del taller, estado/horarios, dirección exacta con botón directo a Google Maps.
2. **Wizard de 3 pasos:**
   - Paso 1: Datos principales del equipo/servicio (según `form_schema`).
   - Paso 2: Selección rápida de falla / motivo de consulta (botones grandes táctiles).
   - Paso 3: Detalle adicional, foto opcional (ej. etiqueta trasera con modelo) y datos de contacto (Nombre y WhatsApp).
3. **Confirmación y Doble Acción:**
   - Inserta el ticket en la base de datos (`tickets`) con estado `pending` y código legible (ej. `ML-104`).
   - Muestra pantalla de éxito con el código de seguimiento y un botón principal **"Enviar por WhatsApp ahora"** (`https://wa.me/...` con el mensaje ya formateado).

### B. Panel del Técnico (`/admin`)
1. **Cola de Consultas ("Mensajes Colgados"):**
   - Tabs/filtros por estado: `Pendiente` (con indicador de antigüedad), `Presupuestado`, `En taller`, `Listo para retirar`, `Cerrado`.
   - Buscador por nombre, código o detalle del equipo.
2. **Ficha de Consulta:**
   - Muestra todas las respuestas del formulario, foto adjunta, notas internas y presupuesto estimado.
   - **Acciones en 1 clic:** Cambiar estado y botón **"Avisar por WhatsApp"** con plantilla dinámica según el estado actual (ej. respuesta de presupuesto, aviso de equipo listo para retirar con dirección).
3. **Configuración del Tenant (`/admin/settings`):**
   - Editar nombre, WhatsApp, dirección, link de Maps, horarios, color de acento y campos del formulario (`form_schema`) o cargar un preset de rubro.

---

## 4. Modelo de Datos (Supabase / Postgres)

- **`tenants`**: `id` (uuid), `slug` (text unique), `name`, `tagline`, `category`, `whatsapp_phone`, `address`, `maps_url`, `schedule_text`, `accent_color`, `form_schema` (jsonb), `message_templates` (jsonb), `is_active` (bool), `created_at`.
- **`tenant_members`**: `id`, `tenant_id` (fk), `user_id` (fk auth.users), `role` (`owner` | `staff`).
- **`tickets`**: `id`, `tenant_id` (fk), `code` (text), `customer_name`, `customer_phone`, `answers` (jsonb), `photo_url` (text nullable), `status` (`pending` | `quoted` | `in_progress` | `ready` | `closed`), `estimated_price` (text nullable), `internal_notes` (text nullable), `last_contacted_at` (timestamptz nullable), `created_at`.

### Políticas RLS
- `tenants`: lectura pública (`SELECT`) para `is_active = true`; edición (`UPDATE`) solo para miembros en `tenant_members`.
- `tickets`: `INSERT` público permitido hacia tenants activos; `SELECT`/`UPDATE`/`DELETE` restringido estrictamente a miembros autenticados del `tenant_id` correspondiente.

---

## 5. Arquitectura Frontend y Reglas de Estilo

- **Cero Tailwind / Cero utilidades:** Estilos escritos exclusivamente en **CSS Modules (`.module.css`)** siguiendo metodología **BEM** (`Block__Element--Modifier`).
- **`src/styles/variables.css`:** Variables nativas para paleta, tipografía (`clamp()`), espaciados, radios y sombras, con soporte de variable `--tenant-accent` sobreescribible por tenant.
- **Modo Demo Local:** Capa de repositorio (`src/services/dataService.ts`) que opera contra Supabase cuando existen variables de entorno `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`, o contra `localStorage` precargado con datos reales de **Master Led Service TV** (basados en `info.md`) para demostración inmediata sin configuración previa.

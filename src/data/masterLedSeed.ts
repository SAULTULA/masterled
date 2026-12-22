import { Tenant, Ticket } from '../types/domain';
import { CATEGORY_PRESETS, DEFAULT_MESSAGE_TEMPLATES } from './presets';

const now = Date.now();
const minutesAgo = (mins: number) => new Date(now - mins * 60_000).toISOString();

export const MASTER_LED_TENANT: Tenant = {
  id: 'tenant-masterled-001',
  slug: 'masterled',
  codePrefix: 'ML',
  name: 'Master Led Service TV',
  tagline: 'Reparación especializada de Smart TV, LED y 4K',
  category: 'tv_electronics',
  whatsappPhone: '5491100000000',
  address: 'San Francisco Solano, Zona Sur (Buenos Aires)',
  mapsUrl: 'https://maps.google.com/?q=San+Francisco+Solano+Buenos+Aires',
  scheduleText: 'Lun a Vie 9:00 a 18:00 hs · Sáb 9:30 a 13:00 hs',
  accentColor: '#22c55e',
  formSchema: CATEGORY_PRESETS.tv_electronics.formSchema,
  messageTemplates: DEFAULT_MESSAGE_TEMPLATES,
  isActive: true,
  createdAt: minutesAgo(60 * 24 * 15),
};

export const DEMO_SECOND_TENANT: Tenant = {
  id: 'tenant-friotech-002',
  slug: 'friotech-sur',
  codePrefix: 'FT',
  name: 'FríoTech Climatización',
  tagline: 'Instalación y reparación de aires acondicionados',
  category: 'ac_hvac',
  whatsappPhone: '5491122223333',
  address: 'Florencio Varela y Quilmes (A domicilio)',
  mapsUrl: 'https://maps.google.com/?q=Florencio+Varela+Buenos+Aires',
  scheduleText: 'Lun a Sáb 8:30 a 19:00 hs',
  accentColor: '#38bdf8',
  formSchema: CATEGORY_PRESETS.ac_hvac.formSchema,
  messageTemplates: DEFAULT_MESSAGE_TEMPLATES,
  isActive: true,
  createdAt: minutesAgo(60 * 24 * 5),
};

export const MASTER_LED_INITIAL_TICKETS: Ticket[] = [
  {
    id: 'ticket-ml-101',
    tenantId: MASTER_LED_TENANT.id,
    code: 'ML-101',
    customerName: 'Silvana E. Rode',
    customerPhone: '5491144556677',
    answers: {
      brand: 'Philips',
      size: '32 pulgadas LED',
      issue: 'Manchas redondas / Se ve oscuro (LEDs)',
      details: 'Tiene manchas redondas blancas en la pantalla.',
    },
    status: 'pending',
    createdAt: minutesAgo(42),
  },
  {
    id: 'ticket-ml-102',
    tenantId: MASTER_LED_TENANT.id,
    code: 'ML-102',
    customerName: 'Cesar Diaz',
    customerPhone: '5491155667788',
    answers: {
      brand: 'Samsung',
      size: '75 pulgadas Curvo',
      issue: 'Manchas redondas / Se ve oscuro (LEDs)',
      details: 'Se ve muy oscura la imagen, ¿tiene arreglo?',
    },
    status: 'pending',
    createdAt: minutesAgo(135),
  },
  {
    id: 'ticket-ml-103',
    tenantId: MASTER_LED_TENANT.id,
    code: 'ML-103',
    customerName: 'Deyvi Vizarreta',
    customerPhone: '5491166778899',
    answers: {
      brand: 'Hyundai',
      size: '70 pulgadas 4K',
      issue: 'Pantalla rota o golpeada',
      details: 'Consulto por cambio de pantalla de 70".',
    },
    status: 'quoted',
    estimatedPrice: '$240.000 (según disponibilidad de panel)',
    internalNotes: 'Pendiente que mande foto de la etiqueta trasera con el código de panel.',
    lastContactedAt: minutesAgo(60),
    createdAt: minutesAgo(320),
  },
  {
    id: 'ticket-ml-104',
    tenantId: MASTER_LED_TENANT.id,
    code: 'ML-104',
    customerName: 'Gustavo Gimenez',
    customerPhone: '5491177889900',
    answers: {
      brand: 'Otra',
      size: 'Daewoo 43 pulgadas LED',
      issue: 'Tiene sonido pero no da imagen',
      details: 'Soy de Florencio Varela Zeballos, ya lo acerco al taller.',
    },
    status: 'ready',
    estimatedPrice: '$85.000',
    internalNotes: 'Cambio completo de tiras LED + reducción de corriente en fuente.',
    lastContactedAt: minutesAgo(15),
    createdAt: minutesAgo(60 * 26),
  },
];

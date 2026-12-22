import { FormStep, MessageTemplates, TenantCategory } from '../types/domain';

export interface CategoryPreset {
  category: TenantCategory;
  label: string;
  description: string;
  defaultTagline: string;
  formSchema: FormStep[];
}

export const DEFAULT_MESSAGE_TEMPLATES: MessageTemplates = {
  pending:
    'Hola {customerName}, recibimos tu consulta #{code} en {tenantName}. Ya la estamos revisando y te respondemos a la brevedad.',
  quoted:
    'Hola {customerName}, sobre tu consulta #{code} ({summary}): el presupuesto estimado es {price}. Avisanos si querés coordinar para traerlo a {address}.',
  in_progress:
    'Hola {customerName}, te contamos que tu equipo de la orden #{code} ({summary}) ya está en mesa de trabajo siendo reparado.',
  ready:
    '¡Hola {customerName}! Tu equipo de la orden #{code} ({summary}) ya está LISTO para retirar por {address}. Horarios: {schedule}. {priceText}',
  closed:
    'Hola {customerName}, gracias por confiar en {tenantName}. Damos por finalizada la orden #{code}. ¡Cualquier cosa escribinos!',
};

export const CATEGORY_PRESETS: Record<TenantCategory, CategoryPreset> = {
  tv_electronics: {
    category: 'tv_electronics',
    label: 'Reparación de TV / Electrónica',
    description: 'Ideal para talleres de Smart TV, LED, audio y placas.',
    defaultTagline: 'Reparación especializada de Smart TV y LED',
    formSchema: [
      {
        id: 'step-device',
        title: '¿Qué televisor o equipo tenés?',
        subtitle: 'Con marca y pulgadas ya podemos calcular el presupuesto.',
        fields: [
          {
            id: 'brand',
            label: 'Marca del TV',
            type: 'chips',
            required: true,
            options: ['Samsung', 'LG', 'Philips', 'TCL', 'Noblex', 'Hyundai', 'Otra'],
          },
          {
            id: 'size',
            label: 'Pulgadas y modelo aproximado',
            type: 'text',
            placeholder: 'Ej: 43" Smart, 75" curvo, 32" LED...',
            required: true,
          },
        ],
      },
      {
        id: 'step-issue',
        title: '¿Qué falla presenta?',
        subtitle: 'Tocá la opción que más se parezca al problema.',
        fields: [
          {
            id: 'issue',
            label: 'Falla principal',
            type: 'chips',
            required: true,
            options: [
              'Manchas redondas / Se ve oscuro (LEDs)',
              'Tiene sonido pero no da imagen',
              'No enciende / Luz de standby',
              'Se reinicia solo / Queda en el logo',
              'Pantalla rota o golpeada',
              'Otra falla',
            ],
          },
          {
            id: 'details',
            label: 'Contanos un poco más (opcional)',
            type: 'textarea',
            placeholder: 'Ej: Empezó ayer de golpe, o tiene rayas verticales...',
            required: false,
          },
        ],
      },
    ],
  },
  ac_hvac: {
    category: 'ac_hvac',
    label: 'Aires Acondicionados / Refrigeración',
    description: 'Instalación, carga de gas, limpieza y reparación a domicilio.',
    defaultTagline: 'Instalación y service de climatización',
    formSchema: [
      {
        id: 'step-device',
        title: 'Datos del equipo',
        subtitle: 'Indicanos tipo de equipo y capacidad.',
        fields: [
          {
            id: 'equipment',
            label: 'Tipo de equipo',
            type: 'chips',
            required: true,
            options: ['Split Inverter', 'Split On/Off', 'Heladera', 'Lavarropas', 'Otro'],
          },
          {
            id: 'capacity',
            label: 'Frigorías / Marca / Zona',
            type: 'text',
            placeholder: 'Ej: 3000 frigorías Surrey - Zona Sur',
            required: true,
          },
        ],
      },
      {
        id: 'step-issue',
        title: '¿Qué servicio necesitás?',
        subtitle: 'Elegí el motivo de tu consulta.',
        fields: [
          {
            id: 'issue',
            label: 'Motivo',
            type: 'chips',
            required: true,
            options: [
              'Instalación nueva',
              'No enfría / Posible pérdida de gas',
              'Limpieza y mantenimiento',
              'Gotea agua adentro',
              'No enciende / Tira error',
            ],
          },
          {
            id: 'details',
            label: 'Detalle o disponibilidad horaria',
            type: 'textarea',
            placeholder: 'Ej: Estoy disponible por la tarde...',
            required: false,
          },
        ],
      },
    ],
  },
  mobile_pc: {
    category: 'mobile_pc',
    label: 'Celulares y Computadoras',
    description: 'Cambio de módulo, pin de carga, notebooks y software.',
    defaultTagline: 'Servicio técnico de celulares, tablets y notebooks',
    formSchema: [
      {
        id: 'step-device',
        title: '¿Qué dispositivo es?',
        subtitle: 'Modelo exacto para verificar stock de repuesto.',
        fields: [
          {
            id: 'brand',
            label: 'Marca',
            type: 'chips',
            required: true,
            options: ['iPhone', 'Samsung', 'Motorola', 'Xiaomi', 'Notebook', 'Otro'],
          },
          {
            id: 'model',
            label: 'Modelo exacto',
            type: 'text',
            placeholder: 'Ej: Moto G54, iPhone 13, Lenovo Ideapad...',
            required: true,
          },
        ],
      },
      {
        id: 'step-issue',
        title: '¿Qué problema tiene?',
        subtitle: 'Seleccioná la falla principal.',
        fields: [
          {
            id: 'issue',
            label: 'Falla',
            type: 'chips',
            required: true,
            options: [
              'Pantalla rota / Módulo',
              'No carga / Pin de carga',
              'Batería dura poco',
              'Se mojó',
              'Lento / Limpieza / Formateo',
            ],
          },
          {
            id: 'details',
            label: 'Detalles adicionales',
            type: 'textarea',
            placeholder: 'Ej: El táctil funciona pero tiene vidrio astillado...',
            required: false,
          },
        ],
      },
    ],
  },
  general_service: {
    category: 'general_service',
    label: 'Profesional / Servicio General',
    description: 'Plomería, electricidad, mecánica, estética o turnos.',
    defaultTagline: 'Consultas rápidas y turnos sin espera',
    formSchema: [
      {
        id: 'step-service',
        title: '¿En qué te podemos ayudar?',
        subtitle: 'Contanos brevemente tu necesidad.',
        fields: [
          {
            id: 'issue',
            label: 'Tipo de consulta',
            type: 'chips',
            required: true,
            options: ['Presupuesto', 'Turno / Visita', 'Urgencia', 'Consulta general'],
          },
          {
            id: 'details',
            label: 'Descripción del pedido',
            type: 'textarea',
            placeholder: 'Escribí acá los datos clave de tu consulta...',
            required: true,
          },
        ],
      },
    ],
  },
};

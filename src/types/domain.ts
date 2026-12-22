export type TenantCategory =
  | 'tv_electronics'
  | 'ac_hvac'
  | 'mobile_pc'
  | 'general_service';

export type TicketStatus =
  | 'pending'
  | 'quoted'
  | 'in_progress'
  | 'ready'
  | 'closed';

export type FormFieldType = 'text' | 'select' | 'chips' | 'textarea';

export interface FormField {
  id: string;
  label: string;
  type: FormFieldType;
  placeholder?: string;
  required?: boolean;
  options?: string[];
}

export interface FormStep {
  id: string;
  title: string;
  subtitle?: string;
  fields: FormField[];
}

export interface MessageTemplates {
  pending: string;
  quoted: string;
  in_progress: string;
  ready: string;
  closed: string;
}

export interface Tenant {
  id: string;
  slug: string;
  codePrefix: string;
  name: string;
  tagline: string;
  category: TenantCategory;
  whatsappPhone: string;
  address: string;
  mapsUrl: string;
  scheduleText: string;
  accentColor: string;
  adminPassword?: string;
  formSchema: FormStep[];
  messageTemplates: MessageTemplates;
  isActive: boolean;
  createdAt: string;
}

export interface Ticket {
  id: string;
  tenantId: string;
  code: string;
  customerName: string;
  customerPhone: string;
  answers: Record<string, string>;
  photoUrl?: string;
  photoName?: string;
  status: TicketStatus;
  estimatedPrice?: string;
  internalNotes?: string;
  lastContactedAt?: string;
  createdAt: string;
}

export interface CreateTicketInput {
  customerName: string;
  customerPhone: string;
  answers: Record<string, string>;
  photoUrl?: string;
  photoName?: string;
}

export interface UpdateTicketInput {
  status?: TicketStatus;
  estimatedPrice?: string;
  internalNotes?: string;
  lastContactedAt?: string;
}

export type ProspectStatus = 'new' | 'contacted' | 'converted';

export interface ProspectLead {
  id: string;
  name: string;
  business: string;
  category: string;
  phone: string;
  note: string;
  status: ProspectStatus;
  createdAt: string;
}


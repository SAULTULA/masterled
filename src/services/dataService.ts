import {
  DEMO_SECOND_TENANT,
  MASTER_LED_INITIAL_TICKETS,
  MASTER_LED_TENANT,
} from '../data/masterLedSeed';
import { CATEGORY_PRESETS, DEFAULT_MESSAGE_TEMPLATES } from '../data/presets';
import {
  CreateTicketInput,
  ProspectLead,
  ProspectStatus,
  Tenant,
  TenantCategory,
  Ticket,
  TicketStatus,
  UpdateTicketInput,
} from '../types/domain';
import { isSupabaseConfigured, supabase } from './supabaseClient';

const TENANTS_STORAGE_KEY = 'zerocaos_tenants_v1';
const TICKETS_STORAGE_KEY = 'zerocaos_tickets_v1';
const PROSPECTS_STORAGE_KEY = 'zerocaos_prospects_v1';

function readLocalTenants(): Tenant[] {
  const raw = localStorage.getItem(TENANTS_STORAGE_KEY);
  if (!raw) {
    const seed = [MASTER_LED_TENANT, DEMO_SECOND_TENANT];
    localStorage.setItem(TENANTS_STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
  try {
    return JSON.parse(raw) as Tenant[];
  } catch {
    return [MASTER_LED_TENANT, DEMO_SECOND_TENANT];
  }
}

function writeLocalTenants(tenants: Tenant[]): void {
  localStorage.setItem(TENANTS_STORAGE_KEY, JSON.stringify(tenants));
}

function readLocalTickets(): Ticket[] {
  const raw = localStorage.getItem(TICKETS_STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(MASTER_LED_INITIAL_TICKETS));
    return MASTER_LED_INITIAL_TICKETS;
  }
  try {
    return JSON.parse(raw) as Ticket[];
  } catch {
    return MASTER_LED_INITIAL_TICKETS;
  }
}

function writeLocalTickets(tickets: Ticket[]): void {
  localStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(tickets));
}

function generateTicketCode(prefix: string, existingTickets: Ticket[]): string {
  const maxNum = existingTickets.reduce((max, t) => {
    const match = t.code.match(/(\d+)$/);
    const num = match ? Number.parseInt(match[1], 10) : 100;
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 100);
  return `${prefix}-${maxNum + 1}`;
}

export interface CreateTenantInput {
  name: string;
  slug: string;
  category: TenantCategory;
  whatsappPhone: string;
  address: string;
  mapsUrl?: string;
  scheduleText: string;
  accentColor?: string;
  adminPassword?: string;
  tagline?: string;
}

export const dataService = {
  isRemoteEnabled(): boolean {
    return isSupabaseConfigured;
  },

  async listTenants(): Promise<Tenant[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('tenants')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: true });
      if (!error && data && data.length > 0) {
        return data.map(mapDbTenant);
      }
    }
    return readLocalTenants().filter((t) => t.isActive);
  },

  async getTenantBySlug(slug: string): Promise<Tenant | null> {
    const normalized = slug.trim().toLowerCase();
    if (supabase) {
      const { data, error } = await supabase
        .from('tenants')
        .select('*')
        .eq('slug', normalized)
        .eq('is_active', true)
        .maybeSingle();
      if (!error && data) {
        return mapDbTenant(data);
      }
    }
    const local = readLocalTenants();
    return local.find((t) => t.slug.toLowerCase() === normalized && t.isActive) ?? null;
  },

  async createTenant(input: CreateTenantInput): Promise<Tenant> {
    const preset = CATEGORY_PRESETS[input.category];
    const cleanSlug = input.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-');
    const prefix = cleanSlug.slice(0, 2).toUpperCase() || 'ZC';

    const newTenant: Tenant = {
      id: `tenant-${crypto.randomUUID()}`,
      slug: cleanSlug,
      codePrefix: prefix,
      name: input.name.trim(),
      tagline: input.tagline?.trim() || preset.defaultTagline,
      category: input.category,
      whatsappPhone: input.whatsappPhone.trim(),
      address: input.address.trim(),
      mapsUrl:
        input.mapsUrl?.trim() ||
        `https://maps.google.com/?q=${encodeURIComponent(input.address.trim())}`,
      scheduleText: input.scheduleText.trim(),
      accentColor: input.accentColor || '#22c55e',
      adminPassword: input.adminPassword?.trim() || '',
      formSchema: preset.formSchema,
      messageTemplates: DEFAULT_MESSAGE_TEMPLATES,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    const tenants = readLocalTenants();
    if (tenants.some((t) => t.slug === cleanSlug)) {
      throw new Error(`Ya existe un negocio con el enlace "${cleanSlug}".`);
    }
    writeLocalTenants([...tenants, newTenant]);
    return newTenant;
  },

  async updateTenant(tenantId: string, patch: Partial<Tenant>): Promise<Tenant> {
    if (supabase) {
      const { data, error } = await supabase
        .from('tenants')
        .update({
          name: patch.name,
          tagline: patch.tagline,
          category: patch.category,
          whatsapp_phone: patch.whatsappPhone,
          address: patch.address,
          maps_url: patch.mapsUrl,
          schedule_text: patch.scheduleText,
          accent_color: patch.accentColor,
          admin_password: patch.adminPassword,
          form_schema: patch.formSchema,
          message_templates: patch.messageTemplates,
        })
        .eq('id', tenantId)
        .select('*')
        .maybeSingle();
      if (!error && data) {
        return mapDbTenant(data);
      }
    }

    const tenants = readLocalTenants();
    const index = tenants.findIndex((t) => t.id === tenantId);
    if (index === -1) {
      throw new Error('Tenant no encontrado.');
    }
    const updated: Tenant = { ...tenants[index], ...patch };
    tenants[index] = updated;
    writeLocalTenants(tenants);
    return updated;
  },

  async listTickets(tenantId: string, status?: TicketStatus | 'all'): Promise<Ticket[]> {
    if (supabase) {
      let query = supabase
        .from('tickets')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false });
      if (status && status !== 'all') {
        query = query.eq('status', status);
      }
      const { data, error } = await query;
      if (!error && data) {
        return data.map(mapDbTicket);
      }
    }

    const tickets = readLocalTickets()
      .filter((t) => t.tenantId === tenantId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    if (status && status !== 'all') {
      return tickets.filter((t) => t.status === status);
    }
    return tickets;
  },

  async createTicket(tenant: Tenant, input: CreateTicketInput): Promise<Ticket> {
    const existing = await this.listTickets(tenant.id);
    const code = generateTicketCode(tenant.codePrefix || 'ZC', existing);

    if (supabase) {
      const { data, error } = await supabase
        .from('tickets')
        .insert({
          tenant_id: tenant.id,
          code,
          customer_name: input.customerName.trim(),
          customer_phone: input.customerPhone.trim(),
          answers: input.answers,
          photo_url: input.photoUrl ?? null,
          status: 'pending',
        })
        .select('*')
        .maybeSingle();
      if (!error && data) {
        return mapDbTicket(data);
      }
    }

    const newTicket: Ticket = {
      id: `ticket-${crypto.randomUUID()}`,
      tenantId: tenant.id,
      code,
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      answers: input.answers,
      photoUrl: input.photoUrl,
      photoName: input.photoName,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    const all = readLocalTickets();
    writeLocalTickets([newTicket, ...all]);
    return newTicket;
  },

  async updateTicket(ticketId: string, patch: UpdateTicketInput): Promise<Ticket> {
    if (supabase) {
      const { data, error } = await supabase
        .from('tickets')
        .update({
          status: patch.status,
          estimated_price: patch.estimatedPrice,
          internal_notes: patch.internalNotes,
          last_contacted_at: patch.lastContactedAt,
        })
        .eq('id', ticketId)
        .select('*')
        .maybeSingle();
      if (!error && data) {
        return mapDbTicket(data);
      }
    }

    const all = readLocalTickets();
    const index = all.findIndex((t) => t.id === ticketId);
    if (index === -1) {
      throw new Error('Consulta no encontrada.');
    }
    const updated: Ticket = { ...all[index], ...patch };
    all[index] = updated;
    writeLocalTickets(all);
    return updated;
  },

  async listAllTenants(): Promise<Tenant[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('tenants')
        .select('*')
        .order('created_at', { ascending: true });
      if (!error && data && data.length > 0) {
        return data.map(mapDbTenant);
      }
    }
    return readLocalTenants();
  },

  async toggleTenantActive(tenantId: string, isActive: boolean): Promise<Tenant> {
    if (supabase) {
      await supabase.from('tenants').update({ is_active: isActive }).eq('id', tenantId);
    }
    const tenants = readLocalTenants();
    const index = tenants.findIndex((t) => t.id === tenantId);
    if (index === -1) throw new Error('Negocio no encontrado.');
    const updated: Tenant = { ...tenants[index], isActive };
    tenants[index] = updated;
    writeLocalTenants(tenants);
    return updated;
  },

  async deleteTenant(tenantId: string): Promise<void> {
    if (supabase) {
      await supabase.from('tenants').delete().eq('id', tenantId);
    }
    const tenants = readLocalTenants().filter((t) => t.id !== tenantId);
    writeLocalTenants(tenants);
    const tickets = readLocalTickets().filter((t) => t.tenantId !== tenantId);
    writeLocalTickets(tickets);
  },

  async listProspects(): Promise<ProspectLead[]> {
    const raw = localStorage.getItem(PROSPECTS_STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw) as ProspectLead[];
      return parsed.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    } catch {
      return [];
    }
  },

  async createProspect(
    input: Omit<ProspectLead, 'id' | 'status' | 'createdAt'>,
  ): Promise<ProspectLead> {
    const lead: ProspectLead = {
      id: `lead-${crypto.randomUUID()}`,
      ...input,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    const existing = await this.listProspects();
    localStorage.setItem(PROSPECTS_STORAGE_KEY, JSON.stringify([lead, ...existing]));
    return lead;
  },

  async updateProspectStatus(leadId: string, status: ProspectStatus): Promise<ProspectLead> {
    const existing = await this.listProspects();
    const index = existing.findIndex((p) => p.id === leadId);
    if (index === -1) throw new Error('Prospecto no encontrado.');
    const updated = { ...existing[index], status };
    existing[index] = updated;
    localStorage.setItem(PROSPECTS_STORAGE_KEY, JSON.stringify(existing));
    return updated;
  },

  resetDemoData(): void {
    localStorage.setItem(
      TENANTS_STORAGE_KEY,
      JSON.stringify([MASTER_LED_TENANT, DEMO_SECOND_TENANT]),
    );
    localStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(MASTER_LED_INITIAL_TICKETS));
    localStorage.removeItem(PROSPECTS_STORAGE_KEY);
  },
};

function mapDbTenant(row: Record<string, unknown>): Tenant {
  const slug = String(row.slug ?? 'negocio');
  return {
    id: String(row.id),
    slug,
    codePrefix: slug.slice(0, 2).toUpperCase(),
    name: String(row.name ?? ''),
    tagline: String(row.tagline ?? ''),
    category: (row.category as TenantCategory) ?? 'general_service',
    whatsappPhone: String(row.whatsapp_phone ?? ''),
    address: String(row.address ?? ''),
    mapsUrl: String(row.maps_url ?? ''),
    scheduleText: String(row.schedule_text ?? ''),
    accentColor: String(row.accent_color ?? '#22c55e'),
    adminPassword: row.admin_password ? String(row.admin_password) : '',
    formSchema: (row.form_schema as Tenant['formSchema']) ?? [],
    messageTemplates:
      (row.message_templates as Tenant['messageTemplates']) ?? DEFAULT_MESSAGE_TEMPLATES,
    isActive: Boolean(row.is_active ?? true),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

function mapDbTicket(row: Record<string, unknown>): Ticket {
  return {
    id: String(row.id),
    tenantId: String(row.tenant_id),
    code: String(row.code),
    customerName: String(row.customer_name),
    customerPhone: String(row.customer_phone),
    answers: (row.answers as Record<string, string>) ?? {},
    photoUrl: row.photo_url ? String(row.photo_url) : undefined,
    status: (row.status as TicketStatus) ?? 'pending',
    estimatedPrice: row.estimated_price ? String(row.estimated_price) : undefined,
    internalNotes: row.internal_notes ? String(row.internal_notes) : undefined,
    lastContactedAt: row.last_contacted_at ? String(row.last_contacted_at) : undefined,
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

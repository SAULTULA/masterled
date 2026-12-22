import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MASTER_LED_TENANT } from '../../data/masterLedSeed';

vi.mock('../supabaseClient', () => ({
  isSupabaseConfigured: false,
  supabase: null,
}));

import { dataService } from '../dataService';

describe('dataService (multi-tenant local mode)', () => {
  beforeEach(() => {
    localStorage.clear();
    dataService.resetDemoData();
  });

  it('retrieves Master Led tenant by slug', async () => {
    const tenant = await dataService.getTenantBySlug('masterled');
    expect(tenant).not.toBeNull();
    expect(tenant?.name).toBe('Master Led Service TV');
  });

  it('creates a new ticket with sequential code and pending status', async () => {
    const created = await dataService.createTicket(MASTER_LED_TENANT, {
      customerName: 'Natalia Gonzalez',
      customerPhone: '1122334455',
      answers: {
        brand: 'LG',
        size: '43" Smart',
        issue: 'No enciende / Luz de standby',
      },
    });

    expect(created.code).toBe('ML-105');
    expect(created.status).toBe('pending');

    const pending = await dataService.listTickets(MASTER_LED_TENANT.id, 'pending');
    expect(pending[0].customerName).toBe('Natalia Gonzalez');
  });

  it('updates ticket status and price', async () => {
    const tickets = await dataService.listTickets(MASTER_LED_TENANT.id, 'pending');
    const target = tickets[0];
    const updated = await dataService.updateTicket(target.id, {
      status: 'quoted',
      estimatedPrice: '$70.000',
    });

    expect(updated.status).toBe('quoted');
    expect(updated.estimatedPrice).toBe('$70.000');
  });

  it('creates an additional tenant for another profession', async () => {
    const tenant = await dataService.createTenant({
      name: 'ElectroSoluciones Sur',
      slug: 'electro-sur',
      category: 'general_service',
      whatsappPhone: '5491199887766',
      address: 'Quilmes Centro',
      scheduleText: 'Lun a Vie 9 a 18 hs',
    });

    expect(tenant.slug).toBe('electro-sur');
    const found = await dataService.getTenantBySlug('electro-sur');
    expect(found?.name).toBe('ElectroSoluciones Sur');
  });
});
